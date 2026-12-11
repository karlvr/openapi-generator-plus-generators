import { inlineJavadoc, javadoc } from '../templates/helpers'

describe('javadoc', () => {
	test('keeps a backslash that does not start a Unicode escape', () => {
		expect(javadoc('<p>Plain text with a \\ backslash</p>')).toBe('/**\n * <p>Plain text with a \\ backslash</p>\n */')
	})

	test('escapes a backslash that Java would read as the start of a Unicode escape', () => {
		expect(javadoc('C:\\users\\me')).toBe('/**\n * C:&#92;users\\me\n */')
	})

	test('escapes a Unicode escape that stands for a closing delimiter', () => {
		expect(javadoc('a \\u002a/ b *\\u002f c')).toBe('/**\n * a &#92;u002a/ b *&#92;u002f c\n */')
	})

	test('escapes a Unicode escape with more than one u', () => {
		expect(javadoc('\\uuu0041')).toBe('/**\n * &#92;uuu0041\n */')
	})

	test('escapes the second backslash of a double backslash before a u', () => {
		expect(javadoc('\\\\u0041')).toBe('/**\n * \\&#92;u0041\n */')
	})

	test('escapes a closing delimiter and a Unicode escape together', () => {
		expect(javadoc('src/**/*.ts \\u0041')).toBe('/**\n * src/**&#47;*.ts &#92;u0041\n */')
	})
})

describe('inlineJavadoc', () => {
	test('escapes a Unicode escape and a closing delimiter on one line', () => {
		expect(inlineJavadoc('The {@code */} header \\u0041.')).toBe('/** The {@code *&#47;} header &#92;u0041. */')
	})
})
