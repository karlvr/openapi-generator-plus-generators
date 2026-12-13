import { CONFORMANCE_SPEC } from '@openapi-generator-plus/client-conformance/dist/testing'
import { DAY, OBJECT, OTHER_OBJECT, OTHER_RESPONSE_OBJECT, PATH_SEGMENT, QUERY_VALUE, RESPONSE_OBJECT, TEXT_BODY, WHEN } from '@openapi-generator-plus/client-conformance/dist/suites/conformance'
import { ImplementationCall, ServerConformanceCase, ServerConformanceSuite, ServerResponse } from '../types'

export { DAY, OBJECT, OTHER_OBJECT, OTHER_RESPONSE_OBJECT, PATH_SEGMENT, QUERY_VALUE, RESPONSE_OBJECT, TEXT_BODY, WHEN }

/** The object that the object parameter cases send. It has no date-time, so a server that cannot convert one still shows how it reads the object. */
export const QUERY_OBJECT = { name: 'x', count: 1 }

/** The content that the binary cases send. Each case sends text bytes, which every driver can report. */
export const BINARY_CONTENT = 'binary content'

/**
 * The files that the multipart file cases send: the photo, and the thumbnails in order. Each
 * file has its own content, so a server that gives a file to the wrong part shows it.
 */
export const FILES = {
	photo: { content: 'photo content', filename: 'photo.jpg', contentType: 'image/jpeg' },
	thumbnails: [
		{ content: 'thumbnail one', filename: 'one.png', contentType: 'image/png' },
		{ content: 'thumbnail two', filename: 'two.png', contentType: 'image/png' },
	],
}

/**
 * The response that the error operation sends when a case asks for its failure: the body and
 * the value of its `X-Error-Code` header.
 */
export const ERROR_RESPONSE = { body: { message: 'too many' }, errorCode: 'E_LIMIT' }

/** The headers that the implementation of the response header operation gives. */
export const RESPONSE_HEADERS = { totalCount: 42, note: 'a note' }

/** The headers that the implementation of the response header types operation gives. */
export const RESPONSE_HEADER_TYPES = { ids: [1, 2], count: 3 }

/**
 * The model that the implementation of the nullable response operation gives. It has a null
 * property and an absent property, so a server that writes them the same shows it.
 */
export const NULLABLE_RESPONSE = { name: 'n', nullableName: null }

/**
 * The credentials that the security cases send.
 *
 * A driver configures its server to accept exactly these, so a server that reads the
 * credential of another scheme shows it.
 */
export const CREDENTIALS = {
	apiKeyHeader: 'header-key',
	apiKeyQuery: 'query-key',
	bearerToken: 'bearer-token',
	basicUsername: 'basic-user',
	basicPassword: 'basic-secret',
}

/** The reason that a JAX-RS server leaves out every security case. */
const NO_AUTHENTICATION = 'the generator leaves authentication to the application'

/** The reason that a JAX-RS server fails a form case. */
const RAW_FORM = 'the implementation receives the raw form fields, not the model'

/** The reason that a JAX-RS server fails a case that sends a content other than the first. */
const FIRST_CONTENT = 'the server accepts only the first content of a request body'

const BASIC_CREDENTIAL = Buffer.from(`${CREDENTIALS.basicUsername}:${CREDENTIALS.basicPassword}`).toString('base64')

/** The `received` value of the only call of a case. */
function received(calls: ImplementationCall[]): Record<string, unknown> {
	expect(calls).toHaveLength(1)
	return calls[0].received as Record<string, unknown>
}

/**
 * The properties of `value` that `names` lists. A case that checks one parameter of an
 * operation uses this, so a defect in another parameter of the operation does not hide
 * the result.
 */
function pick(value: Record<string, unknown>, names: string[]): Record<string, unknown> {
	const result: Record<string, unknown> = {}
	for (const name of names) {
		if (name in value) {
			result[name] = value[name]
		}
	}
	return result
}

/** The date-time text `value` as the ISO text of its instant, so two forms of one instant compare equal. */
function instant(value: unknown): string {
	if (typeof value !== 'string') {
		throw new Error(`Expected a date-time text, got ${JSON.stringify(value)}`)
	}
	return new Date(value).toISOString()
}

/** `value`, with each date-time property that `names` lists replaced by the ISO text of its instant. */
function withInstants(value: Record<string, unknown>, names: string[]): Record<string, unknown> {
	const result = { ...value }
	for (const name of names) {
		if (result[name] !== undefined && result[name] !== null) {
			result[name] = instant(result[name])
		}
	}
	return result
}

/** The JSON body of `response`, after a check that the server declared it as JSON. */
function jsonBody(response: ServerResponse): unknown {
	expect(response.headers['content-type']).toMatch(/^application\/json\b/)
	return JSON.parse(response.body)
}

/** A multipart file part of `content`. */
function file(content: string, contentType: string): Blob {
	return new Blob([content], { type: contentType })
}

/** Text as base64. */
function base64(value: string): string {
	return Buffer.from(value).toString('base64')
}

/** The cases of the security scheme that `id` names. */
function securityCases(id: string, operation: string, path: string, credential: { headers?: Record<string, string>; query?: string }): ServerConformanceCase[] {
	return [
		{
			id: `security-${id}`,
			description: 'a request with the credential reaches the implementation',
			requests: [{ method: 'GET', path, ...credential }],
			statuses: [200],
			operations: [operation],
			skipDrivers: { 'jaxrs-server': NO_AUTHENTICATION },
		},
		{
			id: `security-${id}-missing`,
			description: 'a request without the credential fails with a 401, and does not reach the implementation',
			requests: [{ method: 'GET', path }],
			statuses: [401],
			operations: [],
			skipDrivers: { 'jaxrs-server': NO_AUTHENTICATION },
		},
	]
}

export const CASES: ServerConformanceCase[] = [

	/* Query parameters */

	{
		id: 'query-scalars',
		description: 'each scalar query parameter becomes the type of its schema',
		requests: [{
			method: 'GET',
			path: '/query/scalars',
			query: 'str=text&num=3&dbl=1.5&flag=true',
		}],
		statuses: [200],
		operations: ['queryScalars'],
		expectCalls: calls => {
			expect(received(calls)).toEqual({ str: 'text', num: 3, dbl: 1.5, flag: true })
		},
	},
	{
		id: 'query-date-time',
		description: 'a date-time and a date query parameter',
		requests: [{ method: 'GET', path: '/query/scalars', query: `when=${encodeURIComponent(WHEN)}&day=${DAY}` }],
		statuses: [200],
		operations: ['queryScalars'],
		expectCalls: calls => {
			expect(withInstants(received(calls), ['when'])).toEqual({ when: WHEN, day: DAY })
		},
	},
	{
		id: 'query-scalars-absent',
		description: 'a query parameter that the request leaves out stays absent',
		requests: [{ method: 'GET', path: '/query/scalars' }],
		statuses: [200],
		operations: ['queryScalars'],
		expectCalls: calls => {
			expect(received(calls)).toEqual({})
		},
	},
	{
		id: 'query-reserved-value',
		description: 'a query value with reserved characters arrives decoded',
		requests: [{ method: 'GET', path: '/query/scalars', query: `str=${encodeURIComponent(QUERY_VALUE)}` }],
		statuses: [200],
		operations: ['queryScalars'],
		expectCalls: calls => {
			expect(received(calls)).toEqual({ str: QUERY_VALUE })
		},
	},
	{
		id: 'query-invalid-integer',
		description: 'a query parameter that is not an integer fails with a 400',
		requests: [{ method: 'GET', path: '/query/scalars', query: 'num=three' }],
		statuses: [400],
		operations: [],
	},
	{
		id: 'query-array-explode',
		description: 'a form query parameter that explodes becomes an array',
		requests: [{ method: 'GET', path: '/query/arrays', query: 'formExplode=a&formExplode=b' }],
		statuses: [200],
		operations: ['queryArrays'],
		expectCalls: calls => {
			expect(pick(received(calls), ['formExplode'])).toEqual({ formExplode: ['a', 'b'] })
		},
	},
	{
		id: 'query-array-no-explode',
		description: 'a form query parameter that does not explode becomes an array',
		requests: [{ method: 'GET', path: '/query/arrays', query: 'formNoExplode=c,d' }],
		statuses: [200],
		operations: ['queryArrays'],
		expectCalls: calls => {
			expect(pick(received(calls), ['formNoExplode'])).toEqual({ formNoExplode: ['c', 'd'] })
		},
	},
	{
		id: 'query-array-absent',
		description: 'an array query parameter that the request leaves out stays absent',
		requests: [{ method: 'GET', path: '/query/arrays' }],
		statuses: [200],
		operations: ['queryArrays'],
		expectCalls: calls => {
			expect(received(calls)).toEqual({})
		},
		knownDefects: { 'jaxrs-server': 'an array parameter that the request leaves out becomes an empty list' },
	},
	{
		id: 'query-arrays-delimited',
		description: 'a pipe and a space delimited query parameter become arrays',
		requests: [{ method: 'GET', path: '/query/arrays', query: 'pipe=e%7Cf&space=g%20h' }],
		statuses: [200],
		operations: ['queryArrays'],
		expectCalls: calls => {
			expect(pick(received(calls), ['pipe', 'space'])).toEqual({ pipe: ['e', 'f'], space: ['g', 'h'] })
		},
	},
	{
		id: 'query-object-deep',
		description: 'a deep object query parameter becomes an object',
		requests: [{ method: 'GET', path: '/query/objects', query: 'deep%5Bname%5D=x&deep%5Bcount%5D=1' }],
		statuses: [200],
		operations: ['queryObjects'],
		expectCalls: calls => {
			expect(received(calls)).toEqual({ deep: QUERY_OBJECT })
		},
		knownDefects: { 'jaxrs-server': 'the server cannot read an object query parameter' },
	},
	{
		id: 'query-object-no-explode',
		description: 'a form object query parameter that does not explode becomes an object',
		requests: [{ method: 'GET', path: '/query/objects', query: 'noExplode=name,x,count,1' }],
		statuses: [200],
		operations: ['queryObjects'],
		expectCalls: calls => {
			expect(received(calls)).toEqual({ noExplode: QUERY_OBJECT })
		},
		knownDefects: { 'jaxrs-server': 'the server cannot read an object query parameter' },
	},
	{
		id: 'query-header',
		description: 'a header parameter arrives under the name that the spec gives it',
		requests: [{ method: 'GET', path: '/query/headers', headers: { 'X-Text': 'hello' } }],
		statuses: [200],
		operations: ['queryHeaders'],
		expectCalls: calls => {
			expect(pick(received(calls), ['X-Text'])).toEqual({ 'X-Text': 'hello' })
		},
	},
	{
		id: 'query-header-array',
		description: 'an array header parameter becomes an array of the type of its items',
		requests: [{ method: 'GET', path: '/query/headers', headers: { 'X-Numbers': '1,2' } }],
		statuses: [200],
		operations: ['queryHeaders'],
		expectCalls: calls => {
			expect(pick(received(calls), ['X-Numbers'])).toEqual({ 'X-Numbers': [1, 2] })
		},
	},
	{
		id: 'query-cookies',
		description: 'cookie parameters arrive from one Cookie header',
		requests: [{ method: 'GET', path: '/query/cookies', headers: { Cookie: 'sessionId=abc; theme=dark' } }],
		statuses: [200],
		operations: ['queryCookies'],
		expectCalls: calls => {
			expect(received(calls)).toEqual({ sessionId: 'abc', theme: 'dark' })
		},
	},
	{
		id: 'query-required',
		description: 'a request with every required parameter reaches the implementation',
		requests: [{ method: 'GET', path: '/query/required', query: 'needed=x&optional=y', headers: { 'X-Needed': 'z' } }],
		statuses: [200],
		operations: ['queryRequired'],
		expectCalls: calls => {
			expect(received(calls)).toEqual({ needed: 'x', optional: 'y', 'X-Needed': 'z' })
		},
	},
	{
		id: 'query-required-missing',
		description: 'a request without a required query parameter fails with a 400',
		requests: [{ method: 'GET', path: '/query/required', headers: { 'X-Needed': 'z' } }],
		statuses: [400],
		operations: [],
	},
	{
		id: 'query-required-header-missing',
		description: 'a request without a required header parameter fails with a 400',
		requests: [{ method: 'GET', path: '/query/required', query: 'needed=x' }],
		statuses: [400],
		operations: [],
	},
	{
		id: 'query-path-segment',
		description: 'a path parameter with reserved characters arrives decoded',
		requests: [{ method: 'GET', path: `/query/path/${encodeURIComponent(PATH_SEGMENT)}/end` }],
		statuses: [200],
		operations: ['queryPathSegment'],
		expectCalls: calls => {
			expect(received(calls)).toEqual({ value: PATH_SEGMENT })
		},
	},
	{
		id: 'query-delimited-numbers',
		description: 'integer arrays in a path parameter and in the pipe and space delimited styles become arrays of numbers',
		requests: [{ method: 'GET', path: '/query/delimited/1,2', query: 'pipeNumbers=3%7C4&spaceNumbers=5%206' }],
		statuses: [200],
		operations: ['queryDelimited'],
		expectCalls: calls => {
			expect(received(calls)).toEqual({ ids: [1, 2], pipeNumbers: [3, 4], spaceNumbers: [5, 6] })
		},
	},
	{
		id: 'root',
		description: 'the operation at the root of the base path',
		requests: [{ method: 'GET', path: '/' }],
		statuses: [204],
		operations: ['root'],
	},
	{
		id: 'unknown-path',
		description: 'a path that the spec does not declare fails with a 404',
		requests: [{ method: 'GET', path: '/no/such/path' }],
		statuses: [404],
		operations: [],
	},

	/* Form request bodies */

	{
		id: 'form-scalars',
		description: 'each scalar form property becomes the type of its schema',
		requests: [{
			method: 'POST',
			path: '/form/scalars',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			body: `str=text&num=3&flag=true&when=${encodeURIComponent(WHEN)}`,
		}],
		statuses: [200],
		operations: ['formScalars'],
		expectCalls: calls => {
			const value = received(calls)
			expect(withInstants(value.body as Record<string, unknown>, ['when'])).toEqual({ str: 'text', num: 3, flag: true, when: WHEN })
		},
		knownDefects: { 'jaxrs-server': RAW_FORM },
	},
	{
		id: 'form-nullable',
		description: 'an empty nullable form property becomes null',
		requests: [{
			method: 'POST',
			path: '/form/scalars',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			body: 'nullableNum=&nullableFlag=&nullableWhen=',
		}],
		statuses: [200],
		operations: ['formScalars'],
		expectCalls: calls => {
			const value = received(calls)
			expect(value.body).toEqual({ nullableNum: null, nullableFlag: null, nullableWhen: null })
		},
		knownDefects: { 'jaxrs-server': RAW_FORM },
	},
	{
		id: 'form-arrays',
		description: 'each style of a form array property becomes an array',
		requests: [{
			method: 'POST',
			path: '/form/arrays',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			body: 'strs=a&strs=b&pipeStrs=c%7Cd',
		}],
		statuses: [200],
		operations: ['formArrays'],
		expectCalls: calls => {
			const value = received(calls)
			expect(value.body).toEqual({ strs: ['a', 'b'], pipeStrs: ['c', 'd'] })
		},
		knownDefects: { 'jaxrs-server': RAW_FORM },
	},
	{
		id: 'form-objects',
		description: 'a deep object and a form object property become objects',
		requests: [{
			method: 'POST',
			path: '/form/objects',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			body: 'obj=name%2Cx%2Ccount%2C1&deepObj%5Bname%5D=y&deepObj%5Bcount%5D=2',
		}],
		statuses: [200],
		operations: ['formObjects'],
		expectCalls: calls => {
			const value = received(calls)
			expect(value.body).toEqual({ obj: { name: 'x', count: 1 }, deepObj: { name: 'y', count: 2 } })
		},
		knownDefects: { 'jaxrs-server': RAW_FORM },
	},
	{
		id: 'form-optional-absent',
		description: 'an optional form body that the request leaves out',
		requests: [{ method: 'POST', path: '/form/optional' }],
		statuses: [200],
		operations: ['formOptional'],
		knownDefects: { 'jaxrs-server': 'the server responds with a 415 to a request without its optional body' },
	},

	/* Multipart request bodies */

	{
		id: 'multipart-parts',
		description: 'a text part and a binary part become the types of their schemas',
		requests: [{
			method: 'POST',
			path: '/multipart/parts',
			body: (() => {
				const form = new FormData()
				form.append('text', 'some text')
				form.append('file', file(BINARY_CONTENT, 'application/octet-stream'), 'file.bin')
				return form
			})(),
		}],
		statuses: [200],
		operations: ['multipartParts'],
		expectCalls: calls => {
			const body = received(calls).body as Record<string, unknown>
			expect(body.text).toBe('some text')
			expect((body.file as Record<string, unknown>).content).toBe(base64(BINARY_CONTENT))
		},
	},
	{
		id: 'multipart-json-part',
		description: 'a JSON part becomes the type of its schema, when it comes as a Blob with a file name, as a browser and the generated TypeScript clients send it',
		requests: [{
			method: 'POST',
			path: '/multipart/parts',
			body: (() => {
				const form = new FormData()
				form.append('json', new Blob([JSON.stringify(OBJECT)], { type: 'application/json' }))
				return form
			})(),
		}],
		statuses: [200],
		operations: ['multipartParts'],
		expectCalls: calls => {
			const body = received(calls).body as Record<string, unknown>
			expect(withInstants(body.json as Record<string, unknown>, ['when'])).toEqual(OBJECT)
		},
	},
	{
		id: 'multipart-files',
		description: 'a single file part and an array of file parts arrive in order',
		requests: [{
			method: 'POST',
			path: '/multipart/files',
			body: (() => {
				const form = new FormData()
				form.append('photo', file(FILES.photo.content, FILES.photo.contentType), FILES.photo.filename)
				for (const thumbnail of FILES.thumbnails) {
					form.append('thumbnails', file(thumbnail.content, thumbnail.contentType), thumbnail.filename)
				}
				return form
			})(),
		}],
		statuses: [200],
		operations: ['multipartFiles'],
		expectCalls: calls => {
			const body = received(calls).body as Record<string, unknown>
			expect((body.photo as Record<string, unknown>).content).toBe(base64(FILES.photo.content))
			expect((body.thumbnails as Record<string, unknown>[]).map(part => part.content)).toEqual(FILES.thumbnails.map(thumbnail => base64(thumbnail.content)))
		},
	},
	{
		id: 'multipart-required-missing',
		description: 'a multipart body without a required part fails with a 400',
		requests: [{
			method: 'POST',
			path: '/multipart/files',
			body: (() => {
				const form = new FormData()
				form.append('thumbnails', file('thumbnail', 'image/png'), 'thumbnail.png')
				return form
			})(),
		}],
		statuses: [400],
		operations: [],
	},

	/* JSON request bodies */

	{
		id: 'json-body',
		description: 'a JSON body keeps a null property apart from an absent property',
		requests: [{
			method: 'POST',
			path: '/json/body',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ name: 'n', nullableName: null, nullableCount: 2, nullableChild: OBJECT, nullableList: ['a', 'b'] }),
		}],
		statuses: [200],
		operations: ['jsonBody'],
		expectCalls: calls => {
			const body = received(calls).body as Record<string, unknown>
			expect({ ...body, nullableChild: withInstants(body.nullableChild as Record<string, unknown>, ['when']) }).toEqual({
				name: 'n',
				nullableName: null,
				nullableCount: 2,
				nullableChild: OBJECT,
				nullableList: ['a', 'b'],
			})
		},
	},
	{
		id: 'json-body-required-missing',
		description: 'a JSON body without a required property fails with a 400',
		requests: [{ method: 'POST', path: '/json/body', headers: { 'Content-Type': 'application/json' }, body: '{}' }],
		statuses: [400],
		operations: [],
	},
	{
		id: 'json-body-invalid',
		description: 'a body that is not valid JSON fails with a 400',
		requests: [{ method: 'POST', path: '/json/body', headers: { 'Content-Type': 'application/json' }, body: '{' }],
		statuses: [400],
		operations: [],
	},
	{
		id: 'body-array',
		description: 'a JSON body that is an array keeps its order',
		requests: [{ method: 'POST', path: '/body/array', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify([OBJECT, OTHER_OBJECT]) }],
		statuses: [200],
		operations: ['bodyArray'],
		expectCalls: calls => {
			const body = received(calls).body as Record<string, unknown>[]
			expect(body.map(item => withInstants(item, ['when']))).toEqual([OBJECT, OTHER_OBJECT])
		},
	},
	{
		id: 'body-text',
		description: 'a plain text body arrives as its text',
		requests: [{ method: 'POST', path: '/body/text', headers: { 'Content-Type': 'text/plain' }, body: TEXT_BODY }],
		statuses: [200],
		operations: ['bodyText'],
		expectCalls: calls => {
			expect(received(calls)).toEqual({ body: TEXT_BODY })
		},
	},
	{
		id: 'body-binary',
		description: 'a binary body arrives as its bytes',
		requests: [{ method: 'POST', path: '/body/binary', headers: { 'Content-Type': 'application/octet-stream' }, body: new TextEncoder().encode(BINARY_CONTENT) }],
		statuses: [200],
		operations: ['bodyBinary'],
		expectCalls: calls => {
			expect(received(calls)).toEqual({ body: base64(BINARY_CONTENT) })
		},
	},
	{
		id: 'body-variant-json',
		description: 'the JSON content of a request body with several contents',
		requests: [{ method: 'PUT', path: '/body/variants', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'json name' }) }],
		statuses: [200],
		operations: ['bodyVariants'],
		expectCalls: calls => {
			expect(received(calls)).toEqual({ body: { name: 'json name' } })
		},
	},
	{
		id: 'body-variant-form',
		description: 'the form content of a request body with several contents',
		requests: [{ method: 'PUT', path: '/body/variants', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'title=form%20title' }],
		statuses: [200],
		operations: ['bodyVariants'],
		expectCalls: calls => {
			expect(received(calls)).toEqual({ body: { title: 'form title' } })
		},
		knownDefects: { 'jaxrs-server': FIRST_CONTENT },
	},
	{
		id: 'body-variant-text',
		description: 'the text content of a request body with several contents',
		requests: [{ method: 'PUT', path: '/body/variants', headers: { 'Content-Type': 'text/plain' }, body: 'variant text' }],
		statuses: [200],
		operations: ['bodyVariants'],
		expectCalls: calls => {
			expect(received(calls)).toEqual({ body: 'variant text' })
		},
		knownDefects: { 'jaxrs-server': FIRST_CONTENT },
	},
	{
		id: 'body-unsupported-media-type',
		description: 'a body with a content type that the operation does not declare fails with a 415',
		requests: [{ method: 'POST', path: '/json/body', headers: { 'Content-Type': 'application/xml' }, body: '<name>n</name>' }],
		statuses: [415],
		operations: [],
	},
	{
		id: 'body-shared-form',
		description: 'a form body whose model another operation takes as JSON',
		requests: [{ method: 'POST', path: '/body/shared/form', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'name=shared&tags=a%7Cb' }],
		statuses: [200],
		operations: ['bodySharedForm'],
		expectCalls: calls => {
			expect(received(calls)).toEqual({ body: { name: 'shared', tags: ['a', 'b'] } })
		},
		knownDefects: { 'jaxrs-server': RAW_FORM },
	},

	/* Responses */

	{
		id: 'response-json',
		description: 'a model response, with its date-time and date',
		requests: [{ method: 'GET', path: '/response/json' }],
		statuses: [200],
		operations: ['responseJson'],
		expectResponses: responses => {
			expect(withInstants(jsonBody(responses[0]) as Record<string, unknown>, ['when'])).toEqual(RESPONSE_OBJECT)
		},
	},
	{
		id: 'response-none',
		description: 'a response with no content',
		requests: [{ method: 'GET', path: '/response/none' }],
		statuses: [204],
		operations: ['responseNone'],
		expectResponses: responses => {
			expect(responses[0].body).toBe('')
		},
	},
	{
		id: 'response-nullable',
		description: 'a model response keeps a null property apart from an absent property',
		requests: [{ method: 'GET', path: '/response/nullable' }],
		statuses: [200],
		operations: ['responseNullable'],
		expectResponses: responses => {
			expect(jsonBody(responses[0])).toEqual(NULLABLE_RESPONSE)
		},
	},
	{
		id: 'response-array',
		description: 'an array response keeps its order',
		requests: [{ method: 'GET', path: '/response/array' }],
		statuses: [200],
		operations: ['responseArray'],
		expectResponses: responses => {
			const body = jsonBody(responses[0]) as Record<string, unknown>[]
			expect(body.map(item => withInstants(item, ['when']))).toEqual([RESPONSE_OBJECT, OTHER_RESPONSE_OBJECT])
		},
	},
	{
		id: 'response-headers',
		description: 'the headers that a response declares',
		requests: [{ method: 'GET', path: '/response/headers' }],
		statuses: [200],
		operations: ['responseHeaders'],
		expectResponses: responses => {
			expect(responses[0].headers['x-total-count']).toBe(String(RESPONSE_HEADERS.totalCount))
			expect(responses[0].headers['x-note']).toBe(RESPONSE_HEADERS.note)
			expect(withInstants(jsonBody(responses[0]) as Record<string, unknown>, ['when'])).toEqual(RESPONSE_OBJECT)
		},
	},
	{
		id: 'response-header-types',
		description: 'a list header and a required header',
		requests: [{ method: 'GET', path: '/response/header-types' }],
		statuses: [200],
		operations: ['responseHeaderTypes'],
		expectResponses: responses => {
			expect(responses[0].headers['x-ids'].split(/\s*,\s*/)).toEqual(RESPONSE_HEADER_TYPES.ids.map(String))
			expect(responses[0].headers['x-count']).toBe(String(RESPONSE_HEADER_TYPES.count))
		},
	},
	{
		id: 'response-error-success',
		description: 'the success response of an operation with an error response',
		requests: [{ method: 'GET', path: '/response/error' }],
		statuses: [200],
		operations: ['responseError'],
		expectResponses: responses => {
			expect(withInstants(jsonBody(responses[0]) as Record<string, unknown>, ['when'])).toEqual(RESPONSE_OBJECT)
		},
	},
	{
		id: 'response-error-failure',
		description: 'the error response of an operation, with its body and header',
		requests: [{ method: 'GET', path: '/response/error' }],
		statuses: [400],
		operations: ['responseError'],
		expectResponses: responses => {
			expect(jsonBody(responses[0])).toEqual(ERROR_RESPONSE.body)
			expect(responses[0].headers['x-error-code']).toBe(ERROR_RESPONSE.errorCode)
		},
	},

	/* Security */

	...securityCases('api-key-header', 'securityApiKeyHeader', '/security/api-key-header', { headers: { 'X-Api-Key': CREDENTIALS.apiKeyHeader } }),
	...securityCases('api-key-query', 'securityApiKeyQuery', '/security/api-key-query', { query: `api_key=${CREDENTIALS.apiKeyQuery}` }),
	...securityCases('bearer', 'securityBearer', '/security/bearer', { headers: { Authorization: `Bearer ${CREDENTIALS.bearerToken}` } }),
	...securityCases('basic', 'securityBasic', '/security/basic', { headers: { Authorization: `Basic ${BASIC_CREDENTIAL}` } }),
	{
		id: 'security-alternatives',
		description: 'a request with the credential of either alternative security requirement reaches the implementation',
		requests: [
			{ method: 'GET', path: '/security/alternatives', headers: { 'X-Api-Key': CREDENTIALS.apiKeyHeader } },
			{ method: 'GET', path: '/security/alternatives', headers: { Authorization: `Bearer ${CREDENTIALS.bearerToken}` } },
		],
		statuses: [200, 200],
		operations: ['securityAlternatives', 'securityAlternatives'],
		skipDrivers: { 'jaxrs-server': NO_AUTHENTICATION },
	},
	{
		id: 'security-alternatives-missing',
		description: 'a request without the credential of any alternative fails with a 401, and does not reach the implementation',
		requests: [{ method: 'GET', path: '/security/alternatives' }],
		statuses: [401],
		operations: [],
		skipDrivers: { 'jaxrs-server': NO_AUTHENTICATION },
	},
	{
		id: 'security-combined',
		description: 'a request with the credentials of every scheme of a security requirement reaches the implementation',
		requests: [{ method: 'GET', path: '/security/combined', headers: { 'X-Api-Key': CREDENTIALS.apiKeyHeader, Authorization: `Bearer ${CREDENTIALS.bearerToken}` } }],
		statuses: [200],
		operations: ['securityCombined'],
		skipDrivers: { 'jaxrs-server': NO_AUTHENTICATION },
	},
	{
		id: 'security-combined-partial',
		description: 'a request with the credential of only one scheme of a security requirement fails with a 401, and does not reach the implementation',
		requests: [
			{ method: 'GET', path: '/security/combined', headers: { 'X-Api-Key': CREDENTIALS.apiKeyHeader } },
			{ method: 'GET', path: '/security/combined', headers: { Authorization: `Bearer ${CREDENTIALS.bearerToken}` } },
		],
		statuses: [401, 401],
		operations: [],
		skipDrivers: { 'jaxrs-server': NO_AUTHENTICATION },
	},
	{
		id: 'security-optional',
		description: 'a request with or without the credential reaches an operation whose security is optional',
		requests: [
			{ method: 'GET', path: '/security/optional' },
			{ method: 'GET', path: '/security/optional', headers: { Authorization: `Bearer ${CREDENTIALS.bearerToken}` } },
		],
		statuses: [200, 200],
		operations: ['securityOptional', 'securityOptional'],
		skipDrivers: { 'jaxrs-server': NO_AUTHENTICATION },
	},
]

/**
 * The general server conformance suite.
 *
 * It uses the spec of the client conformance suite, so the two suites check the same
 * operations from both sides.
 */
export const CONFORMANCE: ServerConformanceSuite = {
	id: 'conformance',
	spec: CONFORMANCE_SPEC,
	cases: CASES,
}
