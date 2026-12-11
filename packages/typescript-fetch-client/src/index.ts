import { CodegenGeneratorConstructor, CodegenGeneratorType, CodegenSchemaType, isCodegenAnyOfSchema, isCodegenEnumSchema, isCodegenInterfaceSchema, isCodegenObjectSchema, isCodegenOneOfSchema } from '@openapi-generator-plus/types'
import path from 'path'
import { emit } from '@openapi-generator-plus/template-utils'
import typescriptGenerator, { options as typescriptCommonOptions, TypeScriptGeneratorContext, chainTypeScriptGeneratorContext } from '@openapi-generator-plus/typescript-generator-common'
import { CodegenOptionsTypeScriptFetchClient } from './types'
import * as idx from '@openapi-generator-plus/indexed-type'
import {
	api,
	models,
	runtime,
	configuration,
	entry,
	readme,
	packageJson,
	tsconfig,
	FetchClientHooks,
	RootContext,
} from './templates'

/**
 * Extension to {@link TypeScriptGeneratorContext} for downstream generators
 * (e.g. typescript-fetch-node-client) that want to override fragments of
 * this generator's templates. Set the `fetchClientHooks` field on the
 * chained context.
 */
export interface FetchClientContext extends TypeScriptGeneratorContext {
	fetchClientHooks?: FetchClientHooks
}

const createGenerator: CodegenGeneratorConstructor = (config, context) => {
	const myContext: FetchClientContext = chainTypeScriptGeneratorContext(context, {
		defaultNpmOptions: () => ({
			name: 'typescript-fetch-api',
			version: '0.0.1',
			private: true,
			repository: null,
		}),
		defaultTypeScriptOptions: () => ({
			target: 'ES5',
			libs: ['$target', 'DOM', 'ES2021.String'],
		}),
	})

	const generatorOptions: CodegenOptionsTypeScriptFetchClient = {
		...typescriptCommonOptions(config, myContext),
		legacyUnnamespacedModelSupport: !!config.legacyUnnamespacedModelSupport,
		withInterfaces: !!config.withInterfaces,
		includePolyfills: config.includePolyfills !== undefined ? !!config.includePolyfills : true,
	}

	const hooks: FetchClientHooks = myContext.fetchClientHooks ?? {}

	myContext.templates = {
		package: (ctx) => packageJson(ctx, hooks),
		tsconfig,
	}

	myContext.exportFiles = async(outputPath, doc, rootContext) => {
		const root = rootContext as RootContext
		const relativeSourceOutputPath = generatorOptions.relativeSourceOutputPath

		const docCtx = { ...root, ...doc }
		await emit(api(myContext, docCtx, hooks), path.join(outputPath, relativeSourceOutputPath, 'api.ts'), true)

		const filteredDoc = {
			...doc,
			schemas: idx.filter(doc.schemas, schema => isCodegenObjectSchema(schema) || isCodegenEnumSchema(schema) || isCodegenOneOfSchema(schema) || isCodegenAnyOfSchema(schema) || isCodegenInterfaceSchema(schema)),
		}
		await emit(models(myContext, { ...root, ...filteredDoc }, hooks), path.join(outputPath, relativeSourceOutputPath, 'models.ts'), true)

		await emit(runtime(docCtx, hooks), path.join(outputPath, relativeSourceOutputPath, 'runtime.ts'), true)
		await emit(configuration(docCtx), path.join(outputPath, relativeSourceOutputPath, 'configuration.ts'), true)
		await emit(entry(docCtx), path.join(outputPath, relativeSourceOutputPath, 'index.ts'), true)
		await emit(readme(docCtx), path.join(outputPath, 'README.md'), false)
	}

	const base = typescriptGenerator(config, myContext)

	return {
		...base,
		templateRootContext: () => {
			return {
				...base.templateRootContext(),
				...generatorOptions,
				generatorClass: '@openapi-generator-plus/typescript-fetch-client-generator',
			}
		},
		generatorType: () => CodegenGeneratorType.CLIENT,
		toNativeType: function(options) {
			const { schemaType } = options
			if (schemaType === CodegenSchemaType.BINARY || schemaType === CodegenSchemaType.FILE) {
				/*
				 * A caller sends a binary value as a string, a `Blob` or a `Uint8Array`, such as a Node `Buffer`.
				 * A `File` is a `Blob` with a name, and its name becomes the filename of a multipart part.
				 * The client reads a binary response as a `Blob`.
				 */
				return new context.NativeType('string | Blob | Uint8Array')
			} else {
				return base.toNativeType(options)
			}
		},
		postProcessDocument: (doc) => {
			for (const group of doc.groups) {
				for (const op of group.operations) {
					if (op.parameters) {
						op.parameters = idx.filter(op.parameters, param => param.in !== 'header' || !isForbiddenHeaderName(param.name))
					}
					if (op.headerParams) {
						op.headerParams = idx.filter(op.headerParams, param => !isForbiddenHeaderName(param.name))
					}
				}
			}
		},
	}
}

/** See https://developer.mozilla.org/en-US/docs/Glossary/Forbidden_header_name */
function isForbiddenHeaderName(name: string): boolean {
	if (name.toLowerCase().startsWith('proxy-') || name.toLowerCase().startsWith('sec-')) {
		return true
	}
	return [
		'Accept-Charset', 'Accept-Encoding', 'Access-Control-Request-Headers', 'Access-Control-Request-Method',
		'Connection', 'Content-Length', 'Cookie', 'Cookie2', 'Date', 'DNT', 'Expect', 'Feature-Policy', 'Host',
		'Keep-Alive', 'Origin', 'Referer', 'TE', 'Trailer', 'Transfer-Encoding', 'Upgrade', 'Via',
	].map(h => h.toLowerCase()).includes(name.toLowerCase())
}

export { FetchClientHooks, MultipartTypedPartArgs, RootContext, DocumentContext, apiResponseContent, responseBodyType, defaultMultipartTypedPart, defaultPackageDependencies } from './templates'
export default createGenerator

