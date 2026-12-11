import { CodegenSchema } from '@openapi-generator-plus/types'
import { ts, md, when, maybe, docComment } from '@openapi-generator-plus/template-utils'

export function schemaDocumentation(schema: CodegenSchema): string {
	if (!schema.description && !schema.externalDocs && !schema.deprecated) {
		return ''
	}
	return docComment(ts`
${maybe(schema.description, d => md(d))}
${maybe(schema.externalDocs, ed => `<p>External documentation: ${ed.url}</p>`)}
${maybe(schema.externalDocs?.description, d => md(d))}
${when(schema.deprecated, '@deprecated')}`)
}
