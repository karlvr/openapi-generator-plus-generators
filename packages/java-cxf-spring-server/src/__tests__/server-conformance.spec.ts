import { runServerConformanceTests } from '@openapi-generator-plus/server-conformance/dist/testing'
import { SUITES } from '@openapi-generator-plus/server-conformance/dist/suites'
import createGenerator from '..'
import { DEFAULT_CONFIG } from './common'

for (const suite of SUITES) {
	runServerConformanceTests({
		createGenerator,
		driver: 'jaxrs-server',
		config: DEFAULT_CONFIG,
		suite,
	})
}
