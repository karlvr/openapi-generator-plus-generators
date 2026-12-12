import { CodegenEncodingStyle, CodegenGenerator, CodegenHeader, CodegenNativeType, CodegenParameter, CodegenParameterEncoding, CodegenProperty, CodegenSchemaType } from '@openapi-generator-plus/types'
import { capitalize, docComment, inlineDocComment } from '@openapi-generator-plus/template-utils'

/**
 * A property, parameter or response header — the three kinds of named, schema-typed
 * value whose accessor method names {@link getter}/{@link setter} compute.
 */
export type CodegenPropertyLike = CodegenProperty | CodegenParameter | CodegenHeader

/**
 * Whether `property` is a required, non-nullable boolean, and so should use
 * Java's primitive `boolean` rather than the boxed `Boolean` type. Lombok
 * gives such properties a getter prefixed with `is` rather than `get`, and
 * drops a leading `is` from the property's own field name to avoid a doubled
 * prefix (see {@link lombokPropertyName}).
 */
export function isPrimitiveBool(property: CodegenPropertyLike): boolean {
	return property.schema.schemaType === CodegenSchemaType.BOOLEAN && property.required && !property.nullable
}

/**
 * The Java primitive that this generator writes in place of each boxed type, for a value that
 * is always present.
 *
 * A boxed type carries null, and a value that is required and not nullable never is. So the
 * primitive says more about the value, and costs less.
 */
export const JAVA_PRIMITIVE_TYPES: Readonly<Record<string, string>> = {
	'java.lang.Integer': 'int',
	'java.lang.Boolean': 'boolean',
	'java.lang.Long': 'long',
	'java.lang.Float': 'float',
	'java.lang.Double': 'double',
	'java.lang.Byte': 'byte',
}

/**
 * Whether this generator writes `property` as a Java primitive.
 *
 * A primitive always holds a value, so a comparison with null does not compile. Use this before
 * writing code that tests whether a value is present.
 */
export function isPrimitive(property: CodegenProperty | CodegenParameter): boolean {
	return Object.values(JAVA_PRIMITIVE_TYPES).includes(property.nativeType.nativeType)
}

/**
 * Lombok has special treatment for boolean properties that have a prefix of "is".
 * e.g. isAdmin would have `@Getter isAdmin()`, `@Setter setAdmin()`
 * instead of `@Getter isIsAdmin()`, `@Setter setIsAdmin()`
 * See https://projectlombok.org/features/GetterSetter
 */
export function lombokPropertyName(property: CodegenPropertyLike, propertyName: string): string {
	if (isPrimitiveBool(property)) {
		return propertyName.replace(/^is(?=[A-Z])/, '')
	} else {
		return propertyName
	}
}

/**
 * The name of the getter method for `property`, honouring Lombok's `is`
 * prefix for primitive booleans and its field-name adjustment when Lombok is
 * in use.
 */
export function getter(property: CodegenPropertyLike, generator: CodegenGenerator, useLombok: boolean): string {
	let propertyName = generator.toIdentifier(property.name)
	if (useLombok) {
		propertyName = lombokPropertyName(property, propertyName)
	}
	if (isPrimitiveBool(property)) {
		return `is${capitalize(propertyName)}`
	} else {
		return `get${capitalize(propertyName)}`
	}
}

/**
 * The name of the setter method for `property`, honouring Lombok's
 * field-name adjustment when Lombok is in use.
 */
export function setter(property: CodegenPropertyLike, generator: CodegenGenerator, useLombok: boolean): string {
	let propertyName = generator.toIdentifier(property.name)
	if (useLombok) {
		propertyName = lombokPropertyName(property, propertyName)
	}
	return `set${capitalize(propertyName)}`
}

/** Whether `nativeType` is a Java array type, e.g. `byte[]`. */
export function isNativeArray(nativeType: CodegenNativeType): boolean {
	return nativeType.nativeType.endsWith('[]')
}

/** `jakarta` or `javax`, according to the generator's `useJakarta` option. */
export function javax(useJakarta: boolean): string {
	return useJakarta ? 'jakarta' : 'javax'
}

/**
 * Returns a Javadoc comment that contains `text`, in the format of {@link docComment}.
 *
 * Java translates each Unicode escape, a `\` followed by a `u`, before it finds the comments. So an
 * escape can stand for the characters that close the comment, and a `\u` without four hexadecimal
 * digits after it is a compile error, also in a comment. This function writes the `\` of each `\u`
 * in `text` as `&#92;`. Javadoc renders HTML, so a reader sees the original characters.
 *
 * Use this, and not `docComment`, for each Java comment that contains text from the API
 * description.
 *
 * @param text the text of the comment, without delimiters or line prefixes
 */
export function javadoc(text: string): string {
	return docComment(escapeUnicodeEscapes(text))
}

/**
 * Returns a Javadoc comment on one line that contains `text`, in the format of
 * {@link inlineDocComment}. The Unicode escapes in `text` are escaped as {@link javadoc} does.
 *
 * Use this, and not `inlineDocComment`, for each short Java comment that contains text from the
 * API description.
 *
 * @param text the text of the comment, without delimiters
 */
export function inlineJavadoc(text: string): string {
	return inlineDocComment(escapeUnicodeEscapes(text))
}

/** Returns `text` with the `\` of each Unicode escape written as the HTML character reference `&#92;`. */
function escapeUnicodeEscapes(text: string): string {
	return text.split('\\u').join('&#92;u')
}

/** Escape `value` for use inside a Java string literal's quotes (backslash, double-quote, CR and LF). */
export function escapeString(value: string | number | boolean): string {
	if (typeof value !== 'string' && typeof value !== 'number' && typeof value !== 'boolean') {
		throw new Error(`escapeString called with unsupported type: ${typeof value} (${value})`)
	}

	let result = String(value)
	result = result.replace(/\\/g, '\\\\')
	result = result.replace(/"/g, '\\"')
	result = result.replace(/\r/g, '\\r')
	result = result.replace(/\n/g, '\\n')
	return result
}

/**
 * Returns true when an array parameter with `encoding` has all its items in one value, with a
 * delimiter between them. Such a parameter has a `NoExplodeList` or a `NoExplodeSet` type.
 */
export function isJoinedEncoding(encoding: CodegenParameterEncoding | undefined): boolean {
	if (!encoding || encoding.explode) {
		return false
	}
	switch (encoding.style) {
		case CodegenEncodingStyle.FORM:
		case CodegenEncodingStyle.SIMPLE:
		case CodegenEncodingStyle.PIPE_DELIMITED:
		case CodegenEncodingStyle.SPACE_DELIMITED:
			return true
		default:
			return false
	}
}

/**
 * The text between the items of a parameter with a joined encoding, when it is not a comma.
 * Returns undefined for a comma, which needs no `Delimiter` annotation.
 */
export function encodingDelimiter(encoding: CodegenParameterEncoding): string | undefined {
	switch (encoding.style) {
		case CodegenEncodingStyle.PIPE_DELIMITED:
			return '|'
		case CodegenEncodingStyle.SPACE_DELIMITED:
			return ' '
		default:
			return undefined
	}
}
