import { runMaven } from '@openapi-generator-plus/java-jaxrs-generator-common/dist/testing'
import { createCodegenResult, CodegenResult } from '@openapi-generator-plus/testing'
import createGenerator from '..'
import path from 'path'
import { CodegenConfig } from '@openapi-generator-plus/types'

export const DEFAULT_CONFIG: CodegenConfig = {
	maven: {
		
	},
}

export async function prepare(spec: string, config?: CodegenConfig): Promise<CodegenResult> {
	return createCodegenResult(path.resolve(__dirname, spec), config || DEFAULT_CONFIG, createGenerator)
}

export async function compile(basePath: string): Promise<void> {
	/* The Node compatibility tests generate the code, but do not compile it */
	if (process.env.SKIP_COMPILE) {
		return
	}
	await runMaven(basePath, 'test-compile')
}
