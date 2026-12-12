import { testGenerate } from '@openapi-generator-plus/generator-common/dist/testing'
import { createCodegenResult } from '@openapi-generator-plus/testing'
import { CodegenConfig, CodegenGeneratorConstructor } from '@openapi-generator-plus/types'
import * as net from 'net'
import { CONTROL_PATH, DRIVERS, RunningServer, SERVER_BASE_PATH, ServerConformanceDriver } from './drivers'
import { SUITES } from './suites'
import { DriverResults, ServerConformanceCase, ServerConformanceSuite, ServerRequest, ServerResponse } from './types'

/** Generating, building and starting a server takes a while. */
const TIMEOUT = 600000

/** How long the suite waits for a started server to respond. */
const READY_TIMEOUT = 120000

/** How to run the server conformance suite against one generator. */
export interface ServerConformanceOptions {
	/** The generator under test. */
	createGenerator: CodegenGeneratorConstructor
	/**
	 * The driver that implements this generator's servers: the name of one in
	 * `DRIVERS`, or a driver of the caller's own.
	 */
	driver: string | ServerConformanceDriver
	/** The config to generate with. The suite adds nothing to it. */
	config: CodegenConfig
	/** The suite to run. See `SUITES`. */
	suite: ServerConformanceSuite
	/**
	 * The name of the output directory. The default is `server-` and the suite id.
	 * Give one when a package runs a suite more than once.
	 */
	testName?: string
	/**
	 * The cases that fail with this driver because of a known defect, each with the
	 * reason, by case id. These add to the known defects that a case declares
	 * itself.
	 *
	 * Use this for a driver that the cases do not name, such as one from another
	 * repository. Each id must name a case in one of the `SUITES`, so an entry
	 * cannot outlive its case unnoticed.
	 */
	knownDefects?: Record<string, string>
	/**
	 * The cases that this driver cannot express at all, each with the reason, by
	 * case id. These add to the drivers that a case skips itself. The same rule
	 * applies as for {@link ServerConformanceOptions.knownDefects}.
	 */
	skipCases?: Record<string, string>
}

/** The driver that `driver` names, or `driver` itself. */
function resolveDriver(driver: string | ServerConformanceDriver): ServerConformanceDriver {
	if (typeof driver !== 'string') {
		return driver
	}
	const named = DRIVERS[driver]
	if (!named) {
		throw new Error(`Unknown server conformance driver "${driver}". Known drivers: ${Object.keys(DRIVERS).join(', ')}`)
	}
	return named
}

/** Fail when `entries` names a case that no suite declares. `option` names the option, for the message. */
function checkCaseIds(entries: Record<string, string> | undefined, option: string): void {
	const known = new Set(SUITES.flatMap(one => one.cases.map(serverCase => serverCase.id)))
	const unknown = Object.keys(entries ?? {}).filter(id => !known.has(id))
	if (unknown.length > 0) {
		throw new Error(`${option} names cases that no suite declares: ${unknown.join(', ')}`)
	}
}

/** Returns a port that no other process listens on, at the moment of the call. */
function freePort(): Promise<number> {
	return new Promise((resolve, reject) => {
		const server = net.createServer()
		server.on('error', reject)
		server.listen(0, '127.0.0.1', () => {
			const port = (server.address() as net.AddressInfo).port
			server.close(() => resolve(port))
		})
	})
}

/** Returns a promise that resolves after `millis`. */
function delay(millis: number): Promise<void> {
	return new Promise(resolve => setTimeout(resolve, millis))
}

/**
 * Wait until the control endpoints at `origin` respond. Fails with the server's
 * output when the server stops first, or when it does not respond in time.
 */
async function waitUntilReady(origin: string, server: RunningServer): Promise<void> {
	let exitOutput: string | undefined
	server.exited.then(output => exitOutput = output)

	const deadline = Date.now() + READY_TIMEOUT
	while (Date.now() < deadline) {
		if (exitOutput !== undefined) {
			throw new Error(`The server stopped before it was ready:\n${exitOutput}`)
		}
		try {
			const response = await fetch(`${origin}${CONTROL_PATH}/results`)
			if (response.ok) {
				return
			}
		} catch (error) {
			/* The server is not listening yet */
		}
		await delay(250)
	}
	throw new Error(`The server did not respond within ${READY_TIMEOUT / 1000} seconds`)
}

/** Send `request` to the API at `origin`, and record the response exactly as it arrived. */
async function send(origin: string, request: ServerRequest): Promise<ServerResponse> {
	const url = `${origin}${SERVER_BASE_PATH}${request.path}${request.query !== undefined ? `?${request.query}` : ''}`
	const response = await fetch(url, {
		method: request.method,
		headers: request.headers,
		body: request.body as BodyInit | undefined,
		redirect: 'manual',
	})
	const body = Buffer.from(await response.arrayBuffer())
	const headers: Record<string, string> = {}
	response.headers.forEach((value, name) => headers[name] = value)
	return {
		status: response.status,
		headers,
		body: body.toString('utf-8'),
		bodyBase64: body.toString('base64'),
	}
}

/**
 * Declare the tests of one server conformance suite for one generator.
 *
 * Call this at the top level of a spec file in a generator package, once for each
 * suite. It generates the suite's server, builds it with the driver's
 * implementation, starts it, and sends every case's requests. One test then
 * reports each case.
 *
 * The suite needs a built `server-conformance` package, because it reads the
 * driver sources from the package directory.
 */
export function runServerConformanceTests(options: ServerConformanceOptions): void {
	const driver = resolveDriver(options.driver)
	checkCaseIds(options.knownDefects, 'knownDefects')
	checkCaseIds(options.skipCases, 'skipCases')

	const { suite } = options

	/** Why `serverCase` skips this driver, or undefined when it runs. */
	function skipReason(serverCase: ServerConformanceCase): string | undefined {
		return options.skipCases?.[serverCase.id] ?? serverCase.skipDrivers?.[driver.name]
	}

	/**
	 * The known defect that makes `serverCase` fail with this driver, or undefined.
	 *
	 * Set the environment variable `SERVER_CONFORMANCE_IGNORE_DEFECTS` to run every
	 * known defect as an ordinary test, so its failure shows why it fails.
	 */
	function defectReason(serverCase: ServerConformanceCase): string | undefined {
		if (process.env.SERVER_CONFORMANCE_IGNORE_DEFECTS) {
			return undefined
		}
		return options.knownDefects?.[serverCase.id] ?? serverCase.knownDefects?.[driver.name]
	}

	const runCases = suite.cases.filter(serverCase => !skipReason(serverCase))

	/* The suite needs a built server, so it does not run when the tests skip compiling */
	const declareSuite = process.env.SKIP_COMPILE ? describe.skip : describe

	declareSuite(`server conformance: ${suite.id} (${driver.name})`, () => {
		let server: RunningServer | undefined
		let results: DriverResults = { cases: [] }
		const responses: Record<string, ServerResponse[]> = {}
		const failures: Record<string, string> = {}

		beforeAll(async() => {
			const result = await createCodegenResult(suite.spec, options.config, options.createGenerator)
			const port = await freePort()
			const origin = `http://127.0.0.1:${port}`

			await testGenerate(result, {
				testName: options.testName || `server-${suite.id}`,
				postProcess: async(basePath) => {
					await driver.install(basePath, suite)
					server = await driver.start(basePath, suite, port)
				},
			})
			await waitUntilReady(origin, server!)

			for (const serverCase of runCases) {
				await fetch(`${origin}${CONTROL_PATH}/case`, { method: 'POST', body: serverCase.id })
				responses[serverCase.id] = []
				try {
					for (const request of serverCase.requests) {
						responses[serverCase.id].push(await send(origin, request))
					}
				} catch (error) {
					failures[serverCase.id] = String(error)
				}
			}

			const resultsResponse = await fetch(`${origin}${CONTROL_PATH}/results`)
			results = await resultsResponse.json() as DriverResults
		}, TIMEOUT)

		afterAll(async() => {
			if (server) {
				await server.stop()
			}
		})

		/*
		 * The suite matches the driver's results to a case by its id. So a call that
		 * the implementation records under no case, or under an id that no case
		 * declares, would otherwise go unnoticed.
		 */
		test('the implementation records calls only against the cases that the suite announces', () => {
			const announced = new Set(runCases.map(one => one.id))
			const unexpected = results.cases.filter(one => !announced.has(one.id) && one.calls.length > 0)
			expect(unexpected).toEqual([])
		})

		for (const serverCase of suite.cases) {
			const skipped = skipReason(serverCase)
			const defect = defectReason(serverCase)

			/*
			 * A known defect must still fail. So the suite stays green, and it reports
			 * as soon as someone fixes the generator and forgets to remove the entry.
			 */
			const declare = skipped ? test.skip : defect ? test.failing : test
			const name = defect
				? `${serverCase.id}: ${serverCase.description} [known defect: ${defect}]`
				: `${serverCase.id}: ${serverCase.description}`

			declare(name, () => {
				if (failures[serverCase.id]) {
					throw new Error(`A request failed: ${failures[serverCase.id]}`)
				}

				/* A status that differs says more with the body, which often holds the server's reason */
				const caseResponses = responses[serverCase.id]
				const statuses = caseResponses.map(response => response.status)
				if (JSON.stringify(statuses) !== JSON.stringify(serverCase.statuses)) {
					const details = caseResponses.map(response => `${response.status}: ${response.body.substring(0, 500)}`).join('\n')
					throw new Error(`Expected the statuses ${JSON.stringify(serverCase.statuses)}, got ${JSON.stringify(statuses)}:\n${details}`)
				}

				const calls = results.cases.find(one => one.id === serverCase.id)?.calls ?? []
				expect(calls.map(call => call.operation)).toEqual(serverCase.operations)

				if (serverCase.expectCalls) {
					serverCase.expectCalls(calls)
				}
				if (serverCase.expectResponses) {
					serverCase.expectResponses(caseResponses)
				}
			})
		}
	})
}
