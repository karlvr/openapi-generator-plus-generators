import { run, shellArgument } from '@openapi-generator-plus/client-conformance/dist/drivers'
import { ChildProcess, spawn } from 'child_process'
import { promises as fs } from 'fs'
import * as path from 'path'
import { ServerConformanceSuite } from './types'

/**
 * A generated server that a driver started, with the driver's implementation
 * behind it.
 */
export interface RunningServer {
	/** Stop the server. */
	stop(): Promise<void>
	/**
	 * Resolves with the output of the server when it exits. The suite uses this to
	 * fail with the output when a server stops before it is ready.
	 */
	exited: Promise<string>
}

/**
 * How the suite runs one family of generated servers.
 *
 * A generated server expects a different implementation in each language, and
 * even between two generators for one language. A driver holds an implementation
 * of each suite's operations, and knows how to build and start the server with it.
 *
 * The implementation records what it receives against the current case. The
 * driver's harness serves the control endpoints at {@link CONTROL_PATH}, so the
 * suite can announce each case and read back the results.
 *
 * Register a driver in {@link DRIVERS}, then name it from a generator package. A
 * generator outside this repository passes its own driver to the suite instead.
 */
export interface ServerConformanceDriver {
	/**
	 * The name of the driver. A case names a driver by it, in its known defects and
	 * its skipped drivers, and the suite shows it in the name of each test.
	 */
	name: string

	/**
	 * Put the driver sources for `suite` into the generated project.
	 *
	 * The project compiles the driver with its own compiler, so the driver also
	 * proves that a developer can write this implementation against the generated
	 * types.
	 */
	install(basePath: string, suite: ServerConformanceSuite): Promise<void>

	/**
	 * Build the project, and start the server for `suite` on `port`.
	 *
	 * The server must serve the API under {@link SERVER_BASE_PATH} and the control
	 * endpoints under {@link CONTROL_PATH}. The method may resolve before the server
	 * is ready, because the suite waits for the control endpoints to respond.
	 */
	start(basePath: string, suite: ServerConformanceSuite, port: number): Promise<RunningServer>
}

/**
 * The path that a generated server serves its API under.
 *
 * A real server usually serves its API under a path. So the server serves under a
 * base path, and the case paths are relative to it.
 */
export const SERVER_BASE_PATH = '/api/v1'

/**
 * The path of the control endpoints that a driver's harness serves, outside the API.
 *
 * - `POST <CONTROL_PATH>/case` with the case id as the text body makes that case
 *   the current case. The implementation records each call against it.
 * - `GET <CONTROL_PATH>/results` responds with the JSON of `DriverResults`.
 */
export const CONTROL_PATH = '/__conformance'

/**
 * Start `command` in `cwd` as a server process.
 *
 * Use this from a driver's `start`. The process gets its own process group, so
 * `stop` also stops a process that the command starts.
 */
export function startServerProcess(command: string, cwd: string, env?: Record<string, string>): RunningServer {
	const child: ChildProcess = spawn(command, { cwd, shell: true, detached: true, env: { ...process.env, ...env } })
	let output = ''
	child.stdout?.on('data', (chunk: Buffer) => output += chunk.toString('utf-8'))
	child.stderr?.on('data', (chunk: Buffer) => output += chunk.toString('utf-8'))

	const exited = new Promise<string>(resolve => {
		child.on('exit', () => resolve(output))
		child.on('error', (error) => resolve(`${output}\n${error}`))
	})

	return {
		exited,
		async stop() {
			if (child.exitCode === null && child.pid !== undefined) {
				try {
					process.kill(-child.pid, 'SIGTERM')
				} catch (error) {
					/* The process may have stopped already */
				}
			}
			await exited
		},
	}
}

/** The directory that holds the driver sources of each family. */
const DRIVERS_PATH = path.join(__dirname, '..', 'drivers')

/** The class that holds the shared scaffold of a family's Maven drivers. */
const JAVA_HARNESS_CLASS = 'ServerConformanceHarness'

/**
 * The class that implements `suite` in a Maven project: the suite id in upper
 * camel case, then `Server`. So the `conformance` suite runs `ConformanceServer`.
 */
function javaServerClass(suite: ServerConformanceSuite): string {
	const upperCamel = suite.id.replace(/(^|-)([a-z])/g, (_match, _separator, letter: string) => letter.toUpperCase())
	return `${upperCamel}Server`
}

/** Where `dependency:build-classpath` leaves the project's runtime classpath. */
const CLASSPATH_FILE = 'server-conformance-classpath.txt'

/**
 * The dependencies that an application server would otherwise give the generated
 * project: an HTTP transport for CXF, and a Bean Validation provider. Each
 * generated pom declares the `cxf.version` property.
 */
const SERVER_DEPENDENCIES = `
		<dependency>
			<groupId>org.apache.cxf</groupId>
			<artifactId>cxf-rt-transports-http-jetty</artifactId>
			<version>\${cxf.version}</version>
		</dependency>
		<dependency>
			<groupId>org.hibernate.validator</groupId>
			<artifactId>hibernate-validator</artifactId>
			<version>6.2.5.Final</version>
		</dependency>
		<dependency>
			<groupId>org.glassfish</groupId>
			<artifactId>jakarta.el</artifactId>
			<version>3.0.4</version>
		</dependency>
`

/**
 * A driver for a generated Maven project with JAX-RS resources.
 *
 * The driver is a plain main class in the project's own sources, which extends the
 * family's harness, so `mvn compile` checks it against the generated API. The
 * driver adds the dependencies of an application server to the pom, then runs the
 * main class with the project's runtime classpath.
 */
function mavenServerDriver(name: string): ServerConformanceDriver {
	return {
		name,
		async install(basePath, suite) {
			const source = path.join(DRIVERS_PATH, name)
			const target = path.join(basePath, 'src', 'main', 'java', 'com', 'example', 'conformance')
			await fs.mkdir(target, { recursive: true })
			const serverClass = javaServerClass(suite)
			await fs.copyFile(path.join(source, `${JAVA_HARNESS_CLASS}.java`), path.join(target, `${JAVA_HARNESS_CLASS}.java`))
			await fs.copyFile(path.join(source, `${serverClass}.java`), path.join(target, `${serverClass}.java`))

			const pomPath = path.join(basePath, 'pom.xml')
			const pom = await fs.readFile(pomPath, 'utf-8')
			const end = pom.indexOf('\t</dependencies>')
			if (end === -1) {
				throw new Error(`Cannot find the dependencies of ${pomPath}`)
			}
			await fs.writeFile(pomPath, `${pom.substring(0, end)}${SERVER_DEPENDENCIES}${pom.substring(end)}`)
		},
		async start(basePath, suite, port) {
			await run(`mvn -B -q compile dependency:build-classpath -Dmdep.outputFile=${shellArgument(CLASSPATH_FILE)} -DincludeScope=runtime`, basePath)

			const dependencies = (await fs.readFile(path.join(basePath, CLASSPATH_FILE), 'utf-8')).trim()
			const classpath = `target/classes${path.delimiter}${dependencies}`
			return startServerProcess(`exec java -cp ${shellArgument(classpath)} com.example.conformance.${javaServerClass(suite)} ${port}`, basePath)
		},
	}
}

/** Every driver, by name. A generator package names one of these. */
export const DRIVERS: Record<string, ServerConformanceDriver> = {
	'jaxrs-server': mavenServerDriver('jaxrs-server'),
}
