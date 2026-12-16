import { CodegenOneOfSchema, CodegenAnyOfSchema, CodegenGeneratorContext } from '@openapi-generator-plus/types'
import { ts, each, className, maybe } from '@openapi-generator-plus/template-utils'
import { schemaDocumentation } from './frag/schemaDocumentation'
import { modelNestedModels } from './modelNestedModels'

export function modelOneOf(generatorContext: CodegenGeneratorContext, schema: CodegenOneOfSchema | CodegenAnyOfSchema, path: string[]): string {
	const name = className(generatorContext.generator(), schema.name)
	return ts`
${maybe(schemaDocumentation(schema))}
export type ${name} = ${each(schema.composes, (s) => `${s.nativeType.parentType}`, ' | ')};
${modelNestedModels(generatorContext, schema, path)}`
}
