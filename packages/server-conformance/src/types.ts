/**
 * One HTTP request that a case sends to the generated server.
 *
 * The suite sends the request exactly as the case gives it, so a case can send
 * text that a generated client would never write.
 */
export interface ServerRequest {
	/** The request method, in upper case. */
	method: string
	/**
	 * The operation path, without the server's base path. The suite sends it as it
	 * is, so it must already be percent encoded.
	 */
	path: string
	/** The query string, without the leading `?`. The suite sends it as it is. */
	query?: string
	/** The request headers. */
	headers?: Record<string, string>
	/**
	 * The request body. A `FormData` body sends a multipart body, and its boundary
	 * goes into the `Content-Type` header.
	 */
	body?: string | Uint8Array | FormData
}

/** One response that the generated server sent, exactly as it arrived. */
export interface ServerResponse {
	/** The status code. */
	status: number
	/** The response headers. A name is lower case. */
	headers: Record<string, string>
	/** The response body, decoded as UTF-8. An empty string means the response had no body. */
	body: string
	/** The response body, as base64. Use this for a binary body. */
	bodyBase64: string
}

/**
 * One call that the generated server made to the implementation.
 *
 * A generated server passes its arguments differently in each language, and even
 * between two generators for one language. A driver maps the arguments onto the
 * form that the case describes, so one expectation can cover every server.
 */
export interface ImplementationCall {
	/** The `operationId` of the operation that the server called. */
	operation: string
	/**
	 * What the implementation received, as JSON, in the form that the README
	 * describes. A driver leaves out a value that the request did not give.
	 */
	received?: unknown
}

/** What a driver reported for one case. */
export interface DriverCaseResult {
	id: string
	calls: ImplementationCall[]
}

/** What a driver reports when the suite asks for its results. */
export interface DriverResults {
	cases: DriverCaseResult[]
}

/**
 * One server conformance case: the requests that the suite sends, and what the
 * suite expects the implementation to receive and the server to respond.
 *
 * The suite announces the case to the driver, sends the requests in order, then
 * asks the driver what the implementation received during the case.
 */
export interface ServerConformanceCase {
	/** The case id. A driver matches on this, so it must not change. */
	id: string
	/** What the case shows. This appears as the test name. */
	description: string
	/** The requests to send, in order. */
	requests: ServerRequest[]
	/**
	 * The status code that the suite expects for each request, in order. The suite
	 * checks these, so {@link ServerConformanceCase.expectResponses} only has to
	 * assert on what a response carries.
	 */
	statuses: number[]
	/**
	 * The operations that the implementation must receive, in order. The suite
	 * checks these, so {@link ServerConformanceCase.expectCalls} only has to assert
	 * on what each call received.
	 *
	 * A case where the server must reject the request declares an empty list.
	 */
	operations: string[]
	/** Assert on what the implementation received. */
	expectCalls?(calls: ImplementationCall[]): void
	/** Assert on what the server responded. */
	expectResponses?(responses: ServerResponse[]): void
	/**
	 * The drivers that cannot run this case, each with the reason. Use this only
	 * where a server cannot express the case at all, not to accept a defect.
	 */
	skipDrivers?: Record<string, string>
	/**
	 * The drivers that fail this case because of a known defect, each with the
	 * reason.
	 *
	 * The suite expects such a test to fail. So a known defect keeps the suite
	 * green, and the suite still reports when someone fixes the defect. Remove the
	 * entry with the fix.
	 */
	knownDefects?: Record<string, string>
}

/**
 * A family of server conformance cases, with the spec that they call.
 *
 * Each suite generates its own server project. A driver family provides one
 * implementation per suite, named after the suite id.
 */
export interface ServerConformanceSuite {
	/**
	 * The suite id. It names the implementation of each driver family and the
	 * output directory. So it must be a valid file name, and must not change once a
	 * driver knows it.
	 */
	id: string
	/** The path of the spec that the suite generates the server from. */
	spec: string
	/** Every case in the suite, in the order that the suite sends them. */
	cases: ServerConformanceCase[]
}
