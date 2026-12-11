/** The closing delimiter of a block comment. */
const CLOSE = '*/'

/**
 * The text that replaces a closing delimiter in the text of a comment: `*` followed by the HTML
 * character reference for `/`. JSDoc and Javadoc render HTML, so a reader sees `*` and `/`.
 */
const ESCAPED_CLOSE = '*&#47;'

/**
 * Returns a documentation comment, in the format of JSDoc and Javadoc, that contains `text`.
 *
 * The comment starts with a line `/**` and ends with a line ` *&#47;`. Each line of `text` becomes
 * a line of the comment that starts with ` * `. An empty line of `text` becomes the line ` *`. No
 * line of the comment ends with a space or a tab.
 *
 * Each closing delimiter in `text` is written as `*&#47;`, so the comment ends only at its own
 * closing delimiter. Use this for each comment that contains text from the API description.
 *
 * @param text the text of the comment, without delimiters or line prefixes. Indent a line with
 * spaces to align it under the text of the line before it.
 */
export function docComment(text: string): string {
	const lines = escapeCommentText(text).split(/\r?\n/).map(line => ` * ${line}`.replace(/[\t ]+$/, ''))
	return ['/**', ...lines, ' */'].join('\n')
}

/**
 * Returns a documentation comment on one line, in the format of JSDoc and Javadoc, that contains
 * `text`: `/** text *&#47;`.
 *
 * Each closing delimiter in `text` is written as `*&#47;`, so the comment ends only at its own
 * closing delimiter. Use this for a short comment of one line. A line break in `text` stays in the
 * comment, and the comment stays valid.
 *
 * @param text the text of the comment, without delimiters
 */
export function inlineDocComment(text: string): string {
	return `/** ${escapeCommentText(text)} */`
}

/** Returns `text` with each closing delimiter of a block comment written as `*&#47;`. */
function escapeCommentText(text: string): string {
	return text.split(CLOSE).join(ESCAPED_CLOSE)
}
