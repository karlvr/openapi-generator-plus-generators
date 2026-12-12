import {
	CodegenArraySchema,
	CodegenContentPropertyEncoding,
	CodegenSchema,
	CodegenSchemaUsage,
	CodegenSchemaType,
	CodegenContent,
	CodegenParameter,
	CodegenProperty,
	isCodegenParameter,
	isCodegenProperty,
} from '@openapi-generator-plus/types'

/**
 * The argument shape accepted by the schema-type predicates. We accept either a
 * bare schema, or a schema usage (which has its `schemaType` on a nested `schema`),
 * or any object that already has a `schemaType` (CodegenContent, CodegenRequestBody,
 * CodegenParameter, etc.).
 */
type SchemaTypeContainer = { schemaType?: CodegenSchemaType; schema?: { schemaType?: CodegenSchemaType } }

function readSchemaType(target: SchemaTypeContainer): CodegenSchemaType {
	if (target.schemaType !== undefined) {
		return target.schemaType
	}
	if (target.schema && target.schema.schemaType !== undefined) {
		return target.schema.schemaType
	}
	throw new Error('Schema-type predicate called with a value that has no schemaType')
}

function makePredicate(...types: CodegenSchemaType[]): (target: SchemaTypeContainer) => boolean {
	if (types.length === 1) {
		const expected = types[0]
		return (target) => readSchemaType(target) === expected
	}
	return (target) => types.includes(readSchemaType(target))
}

export const isObject = makePredicate(CodegenSchemaType.OBJECT)
export const isAllOf = makePredicate(CodegenSchemaType.ALLOF)
export const isAnyOf = makePredicate(CodegenSchemaType.ANYOF)
export const isOneOf = makePredicate(CodegenSchemaType.ONEOF)
export const isHierarchy = makePredicate(CodegenSchemaType.HIERARCHY)
export const isInterface = makePredicate(CodegenSchemaType.INTERFACE)
export const isWrapper = makePredicate(CodegenSchemaType.WRAPPER)
export const isMap = makePredicate(CodegenSchemaType.MAP)
export const isArray = makePredicate(CodegenSchemaType.ARRAY)
export const isBoolean = makePredicate(CodegenSchemaType.BOOLEAN)
export const isNumeric = makePredicate(CodegenSchemaType.NUMBER, CodegenSchemaType.INTEGER)
export const isNumber = makePredicate(CodegenSchemaType.NUMBER)
export const isInteger = makePredicate(CodegenSchemaType.INTEGER)
export const isEnum = makePredicate(CodegenSchemaType.ENUM)
export const isString = makePredicate(CodegenSchemaType.STRING)
export const isDateTime = makePredicate(CodegenSchemaType.DATETIME)
export const isDate = makePredicate(CodegenSchemaType.DATE)
export const isTime = makePredicate(CodegenSchemaType.TIME)
export const isBinary = makePredicate(CodegenSchemaType.BINARY)
export const isFile = makePredicate(CodegenSchemaType.FILE)
export const isAny = makePredicate(CodegenSchemaType.ANY)

/** Whether the content's media type is a JSON variant. */
export function isContentJson(content: CodegenContent): boolean {
	return !!content && /\bjson$/.test(content.mediaType.mimeType)
}

/** Whether the content is a multipart media type. */
export function isContentMultipart(content: CodegenContent): boolean {
	return !!content && /^multipart\//.test(content.mediaType.mimeType)
}

/**
 * Whether the content is multipart form data, exactly. Use this when the distinction
 * from the other multipart media types matters, as it does when a `FormData` body
 * makes the runtime choose the `Content-Type` header.
 */
export function isContentMultipartFormData(content: CodegenContent): boolean {
	return !!content && content.mediaType.mimeType === 'multipart/form-data'
}

/** Whether the content is form-url-encoded. */
export function isContentFormUrlEncoded(content: CodegenContent): boolean {
	return !!content && content.mediaType.mimeType === 'application/x-www-form-urlencoded'
}

/**
 * Returns true when the value of a multipart part is binary, whatever the content type of the part.
 *
 * A binary part is a file. So a client sends its bytes, and declares the content type that the
 * encoding gives it. For an array of parts, this looks at the type of each item.
 */
export function isBinaryPart(encoding: CodegenContentPropertyEncoding): boolean {
	const value = encoding.valueProperty ?? encoding.property
	const schema = isArray(value) ? (value.schema as CodegenArraySchema).component.schema : value.schema
	return isBinary(schema) || isFile(schema)
}

/** Re-exported from @openapi-generator-plus/types so templates have one place to look. */
export const isProperty = isCodegenProperty
export const isParam = isCodegenParameter

export type { CodegenContent, CodegenParameter, CodegenProperty, CodegenSchema, CodegenSchemaUsage }
