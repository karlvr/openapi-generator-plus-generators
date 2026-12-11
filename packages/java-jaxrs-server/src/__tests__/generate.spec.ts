import { testGenerate } from '@openapi-generator-plus/generator-common/dist/testing'
import { NO_MULTIPART_MESSAGE } from '@openapi-generator-plus/java-jaxrs-generator-common'
import { prepare, DEFAULT_CONFIG } from './common'
import type { CodegenDocument } from '@openapi-generator-plus/types'
import path from 'path'
import { globSync } from 'glob'

const basePath = path.join(__dirname, '..', '..', '..', '..', '__tests__', 'specs')
const files = globSync('**/*.{yml,yaml}', { cwd: basePath })

const VARIANTS: { name: string; config: Record<string, unknown> }[] = [
	{ name: 'javax', config: {} },
	{ name: 'jakarta', config: { useJakarta: true } },
	{ name: 'javax-lombok', config: { useLombok: true } },
	{ name: 'javax-no-params', config: { apiParamsPackage: null } },
]

/**
 * Returns true when an operation in `doc` sends a multipart request body.
 *
 * JAX-RS 2.1 declares no multipart API, so this generator refuses such a document unless the
 * `useJakarta` option is set. Jakarta REST 3.1 declares `EntityPart`. An operation sends the first
 * content of its request body, so a multipart content that comes after it does not count.
 */
function sendsMultipart(doc: CodegenDocument): boolean {
	return doc.groups.some(group => group.operations.some(operation => operation.requestBody?.defaultContent.mediaType.mimeType === 'multipart/form-data'))
}

for (const variant of VARIANTS) {
	describe(`generate test cases (${variant.name})`, () => {
		for (const file of files) {
			test(file, async() => {
				const result = await prepare(path.join(basePath, file), {
					...DEFAULT_CONFIG,
					includeTests: true,
					...variant.config,
				})
				const generate = () => testGenerate(result, { testName: `${variant.name}/${file}` })

				if (sendsMultipart(result.doc) && !variant.config.useJakarta) {
					await expect(generate()).rejects.toThrow(NO_MULTIPART_MESSAGE)
				} else {
					await generate()
				}
			})
		}
	})
}
