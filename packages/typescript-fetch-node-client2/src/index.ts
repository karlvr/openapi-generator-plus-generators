import { CodegenGeneratorConstructor, CodegenGeneratorType } from '@openapi-generator-plus/types'
import typescriptGenerator, { FetchClient2Context } from '@openapi-generator-plus/typescript-fetch-client-generator2'
import { chainTypeScriptGeneratorContext } from '@openapi-generator-plus/typescript-generator-common'

/**
 * A generator for an API client that runs in Node.
 *
 * The client uses the global `fetch`, `FormData`, `Blob` and `File` of Node 20 and later, as a
 * browser client does. So it makes the same client as the fetch client 2 generator, without the
 * `fetch` polyfill.
 */
const createGenerator: CodegenGeneratorConstructor = (config, context) => {
	const myContext: FetchClient2Context = chainTypeScriptGeneratorContext(context, {
		defaultTypeScriptOptions: () => ({
			target: 'ES5',
			libs: ['$target', 'DOM', 'ES2021.String'],
		}),
	})

	/* Node provides `fetch`, so the polyfill is off by default here */
	const base = typescriptGenerator({ includePolyfills: false, ...config }, myContext)

	return {
		...base,
		templateRootContext: () => {
			return {
				...base.templateRootContext(),
				generatorClass: '@openapi-generator-plus/typescript-fetch-node-client-generator',
			}
		},
		generatorType: () => CodegenGeneratorType.CLIENT,
	}
}

export default createGenerator
