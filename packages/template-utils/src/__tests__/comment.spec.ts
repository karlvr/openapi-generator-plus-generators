import { docComment, inlineDocComment } from '../comment'

describe('docComment', () => {
	test('puts each line of the text on a line that starts with an asterisk', () => {
		expect(docComment('<p>First</p>\n<p>Second</p>')).toBe('/**\n * <p>First</p>\n * <p>Second</p>\n */')
	})

	test('writes an empty line as an asterisk without trailing whitespace', () => {
		expect(docComment('a\n\nb')).toBe('/**\n * a\n *\n * b\n */')
	})

	test('removes trailing whitespace from each line', () => {
		expect(docComment('a \t\n  \nb')).toBe('/**\n * a\n *\n * b\n */')
	})

	test('keeps the indentation of a line', () => {
		expect(docComment('@param a the\n  value')).toBe('/**\n * @param a the\n *   value\n */')
	})

	test('reads a Windows line break as a line break', () => {
		expect(docComment('a\r\nb')).toBe('/**\n * a\n * b\n */')
	})

	test('escapes a closing delimiter in the text', () => {
		expect(docComment('<p>Pattern <code>src/**/*.ts</code></p>')).toBe('/**\n * <p>Pattern <code>src/**&#47;*.ts</code></p>\n */')
	})

	test('escapes each closing delimiter, including adjacent ones', () => {
		expect(docComment('a */ b */*/')).toBe('/**\n * a *&#47; b *&#47;*&#47;\n */')
	})

	test('keeps a slash at the start of the text out of the opening delimiter', () => {
		expect(docComment('/files')).toBe('/**\n * /files\n */')
	})

	test('keeps an asterisk at the end of the text out of the closing delimiter', () => {
		expect(docComment('a*')).toBe('/**\n * a*\n */')
	})

	test('keeps an opening delimiter in the text', () => {
		expect(docComment('<pre>/* a block comment</pre>')).toBe('/**\n * <pre>/* a block comment</pre>\n */')
	})
})

describe('inlineDocComment', () => {
	test('puts the text between the delimiters on one line', () => {
		expect(inlineDocComment('The body of the response.')).toBe('/** The body of the response. */')
	})

	test('escapes a closing delimiter in the text', () => {
		expect(inlineDocComment('The {@code */} header.')).toBe('/** The {@code *&#47;} header. */')
	})

	test('keeps a slash at the start and an asterisk at the end of the text out of the delimiters', () => {
		expect(inlineDocComment('/a*')).toBe('/** /a* */')
	})
})
