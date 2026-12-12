import Maven from 'maven'
import { accessSync, constants } from 'fs'
import path from 'path'

/**
 * The settings for the Maven Daemon client.
 *
 * The client stops a build when the daemon does not send a keep-alive message for
 * `mvnd.keepAlive` (100 ms) times `mvnd.maxLostKeepAlive`. The default is 3 seconds, which a busy
 * machine can pass while many builds run at the same time, so this allows 60 seconds.
 */
const MAVEN_DAEMON_DEFINES = {
	'mvnd.maxLostKeepAlive': '600',
}

/**
 * Runs a Maven goal, such as `compile` or `test`, in a generated Maven project.
 *
 * Use this to check generated Java code in tests. When the Maven Daemon (`mvnd`) is on the
 * `PATH`, the goal runs in it, because the daemon keeps Maven and the Java compiler loaded
 * between builds. That makes many small builds several times faster. Otherwise the goal runs
 * with `mvn`.
 *
 * @param basePath the directory that contains the project's `pom.xml`
 * @param goal the Maven goal or phase to run
 */
export async function runMaven(basePath: string, goal: string): Promise<void> {
	const daemon = hasMavenDaemon()
	const mvn = Maven.create({
		cwd: basePath,
		cmd: daemon ? 'mvnd' : undefined,
		quiet: true,
	})
	await mvn.execute(goal, daemon ? MAVEN_DAEMON_DEFINES : undefined)
}

let mavenDaemonFound: boolean | undefined

/**
 * Returns true when an executable `mvnd` is in a directory on the `PATH`.
 */
function hasMavenDaemon(): boolean {
	if (mavenDaemonFound === undefined) {
		mavenDaemonFound = (process.env.PATH || '').split(path.delimiter).some(function(dir) {
			try {
				accessSync(path.join(dir, 'mvnd'), constants.X_OK)
				return true
			} catch {
				return false
			}
		})
	}
	return mavenDaemonFound
}
