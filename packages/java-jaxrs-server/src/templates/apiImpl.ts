import {
	CodegenArraySchema,
	CodegenContentPropertyEncoding,
	CodegenHeader,
	CodegenOperation,
	CodegenOperationGroup,
	CodegenParameter,
	CodegenResponse,
} from '@openapi-generator-plus/types'
import * as idx from '@openapi-generator-plus/indexed-type'
import { className, identifier, indent, isArray, isContentMultipart, singular, capitalize, stringLiteral, SKIP } from '@openapi-generator-plus/template-utils'
import {
	InjectParams, imports, generatedAnnotation, javax, getter, setter, fromString, isPrimitive,
	operationVars, operationDocumentation, beanValidationValidateParams,
} from '@openapi-generator-plus/java-jaxrs-generator-common'
import { ServerContext } from './types'
import { bodyParam } from './frag/bodyParam'
import { beanValidationValidateResponse } from './frag/beanValidationValidateResponse'
import { MyResponse } from '../internal-types'

/**
 * Parses the request body's multipart parts into the generated multipart container class,
 * when the operation's request body is multipart. Renders `''` (nothing) otherwise.
 */
function multipartParsing(operation: CodegenOperation, ctx: ServerContext): string {
	const requestBody = operation.requestBody
	if (!requestBody?.nativeType || !isContentMultipart(requestBody.defaultContent)) {
		return ''
	}
	return indent(ctx.templates.multipartBodyParsing(requestBody, ctx), '\t\t')
}

/**
 * The `final Response.ResponseBuilder __response = ...` declaration, seeded with the default response's status and cache-control header.
 * A catch-all default response documents no status code, so it is sent with 200.
 */
function responseBuilderDecl(defaultResponse: CodegenResponse, ctx: ServerContext): string {
	const jx = javax(ctx.root.useJakarta)
	const cacheControlExtension = defaultResponse.vendorExtensions?.['x-cache-control']
	const cacheControl = cacheControlExtension !== undefined ? String(cacheControlExtension) : 'no-cache, no-store, must-revalidate, private'
	const status = defaultResponse.isCatchAll ? '200' : String(defaultResponse.code)
	return `\t\tfinal ${jx}.ws.rs.core.Response.ResponseBuilder __response = ${jx}.ws.rs.core.Response.status(${status}).cacheControl(${jx}.ws.rs.ext.RuntimeDelegate.getInstance().createHeaderDelegate(${jx}.ws.rs.core.CacheControl.class).fromString("${cacheControl}"));\n`
}

/**
 * The statement that sets one response header from `source`, which is the expression of the
 * object that holds the header's value.
 *
 * The header is cleared first, so a null value leaves the header out. An array header has the
 * simple style, so its items are joined with commas.
 */
function headerStatement(header: CodegenHeader, source: string, ctx: ServerContext): string {
	const generator = ctx.generatorContext.generator()
	const name = stringLiteral(ctx.generatorContext, header.serializedName)
	const value = `${source}.${getter(header, generator, ctx.root.useLombok)}()`
	const text = isArray(header.schema)
		? `${value} != null ? ${value}.stream().map(java.lang.String::valueOf).collect(java.util.stream.Collectors.joining(",")) : null`
		: value
	return `__response.header(${name}, null).header(${name}, ${text});\n`
}

/** The `try` block's call to the delegate API service, and building the response entity from its result (or the response wrapper's headers). */
function tryDelegateCall(operation: CodegenOperation, args: string, ctx: ServerContext): string {
	const defaultResponse = operation.defaultResponse as MyResponse
	const generator = ctx.generatorContext.generator()
	const useLombok = ctx.root.useLombok
	const name = operation.name
	const wrapper = defaultResponse.__wrapper

	const delegateCall = wrapper
		? `${wrapper.nativeType} __wrapper = this.delegate.${name}(${args});\n`
			+ (wrapper.bodyNativeType ? `${wrapper.bodyNativeType} __entity = __wrapper.getBody();\n` : '')
			+ (wrapper.headers ?? []).map(h => headerStatement(h, '__wrapper', ctx)).join('')
		: `${defaultResponse.defaultContent?.nativeType ? `${defaultResponse.defaultContent.nativeType} __entity = ` : ''}this.delegate.${name}(${args});\n`

	const entityHandling = defaultResponse.defaultContent?.nativeType
		? (ctx.root.useBeanValidation && defaultResponse.defaultContent.schema
			? `${beanValidationValidateResponse('__entity', defaultResponse.defaultContent.schema, defaultResponse, ctx)}\n`
			: '')
			+ '__response.entity(__entity);\n'
			+ `__response.type(${stringLiteral(ctx.generatorContext, defaultResponse.defaultContent.mediaType.mediaType)});\n`
		: ''

	return indent(`${delegateCall}${entityHandling}return __response.build();`, '\t\t\t')
}

/** One non-default response's `catch` clause, converting the service exception into the JAX-RS response. */
function catchBlock(operation: CodegenOperation, group: CodegenOperationGroup, response: CodegenResponse, ctx: ServerContext): string {
	if (response.isDefault) {
		return ''
	}
	const generator = ctx.generatorContext.generator()
	const useLombok = ctx.root.useLombok
	const groupName = className(generator, group.name)
	const exceptionName = `${className(generator, `${operation.name}_${response.code}`)}Exception`

	const statusLine = response.isCatchAll
		? '__response.status(__e.getResponseCode());'
		: `__response.status(${String(response.code)});`

	const headers: CodegenHeader[] = response.headers ? idx.allValues(response.headers) : []
	const headerLines = headers.map(h => headerStatement(h, '__e', ctx)).join('')

	const entityBlock = response.defaultContent?.nativeType
		? (ctx.root.useBeanValidation && response.defaultContent.schema
			? `${beanValidationValidateResponse('__e.getEntity()', response.defaultContent.schema, response as MyResponse, ctx)}\n`
			: '')
			+ '__response.entity(__e.getEntity());\n'
			+ `__response.type(${stringLiteral(ctx.generatorContext, response.defaultContent.mediaType.mediaType)});\n`
		: ''

	const body = indent(`${statusLine}\n${headerLines}${entityBlock}return __response.build();`, '\t\t\t')

	return `\t\t} catch (${ctx.root.apiServicePackage}.${groupName}ApiService.${exceptionName} __e) {\n${body}\n`
}

/**
 * The checks that a request gives each parameter that `operation` requires. JAX-RS does not
 * check them itself.
 *
 * A path parameter is always present, because the path does not match without it. A parameter
 * with a primitive type cannot be null, so JAX-RS gives it its default value, and the check
 * cannot tell that it is missing.
 */
function requiredParameterChecks(operation: CodegenOperation, ctx: ServerContext): string {
	const generator = ctx.generatorContext.generator()
	const parameters = operation.parameters ? idx.allValues(operation.parameters) : []
	const checked = parameters.filter((parameter: CodegenParameter) => parameter.required && !parameter.isPathParam && !isPrimitive(parameter))
	return checked.map(parameter => {
		const value = operation.useParamsClasses
			? `params.${getter(parameter, generator, ctx.root.useLombok)}()`
			: identifier(generator, parameter.name)
		const response = indent(ctx.templates.requestParameterMissing(operation, parameter, ctx), '\t')
		return indent(`if (${value} == null) {\n${response}\n}\n`, '\t\t\t')
	}).join('')
}

/** One operation's JAX-RS implementation method, delegating to the API service. */
function operationMethod(operation: CodegenOperation, group: CodegenOperationGroup, ctx: ServerContext): string {
	const jx = javax(ctx.root.useJakarta)
	const { parameters, arguments: args } = operationVars(operation, { jaxrs: false, service: false }, bodyParam, ctx)
	const defaultResponse = operation.defaultResponse as MyResponse | null
	if (!defaultResponse) {
		throw new Error(`apiImpl requires operation "${operation.name}" to have a default response`)
	}
	const responses = operation.responses ? idx.allValues(operation.responses) : []

	const doc = operationDocumentation(operation)
	const docLine = typeof doc === 'string' ? `${indent(doc, '\t')}\n` : ''
	const deprecatedLine = operation.deprecated ? '\t@java.lang.SuppressWarnings("deprecation")\n' : ''

	const catchBlocksText = responses.map(response => catchBlock(operation, group, response, ctx)).join('')

	const beanValidation = ctx.root.useBeanValidation ? beanValidationValidateParams(operation, ctx) : SKIP
	const beanValidationText = typeof beanValidation === 'string' ? indent(beanValidation, '\t\t\t') : ''

	return `${docLine}\t@java.lang.Override\n${deprecatedLine}\tpublic ${jx}.ws.rs.core.Response ${operation.name}(${parameters}) {\n`
		+ multipartParsing(operation, ctx)
		+ responseBuilderDecl(defaultResponse, ctx)
		+ '\t\ttry {\n'
		+ requiredParameterChecks(operation, ctx)
		+ beanValidationText
		+ tryDelegateCall(operation, args, ctx) + '\n'
		+ catchBlocksText
		+ '\t\t} finally {\n\n\t\t}\n'
		+ '\t}\n\n'
}

/** This generator group's API implementation class: one JAX-RS method per operation, delegating to the API service. */
export function apiImpl(group: CodegenOperationGroup, ctx: ServerContext): string {
	const generator = ctx.generatorContext.generator()
	const name = className(generator, group.name)
	const jx = javax(ctx.root.useJakarta)

	const injectParams: InjectParams = {
		interface: `${ctx.root.apiServicePackage}.${name}ApiService`,
		class: `${ctx.root.apiServiceImplPackage ?? ''}.${name}ApiServiceImpl`,
		name: 'delegate',
	}

	const validatorField = ctx.root.useBeanValidation
		? `\tprivate ${jx}.validation.ValidatorFactory validatorFactory = ${jx}.validation.Validation.buildDefaultValidatorFactory();\n\n`
		: ''

	const importsText = imports(ctx.root)
	const classAnnotations = ctx.templates.apiImplClassAnnotations(group, ctx)

	const header = `package ${ctx.root.apiImplPackage};\n\n`
		+ (typeof importsText === 'string' ? `${importsText}\n` : '')
		+ `${generatedAnnotation(ctx.root)}\n`
		+ (typeof classAnnotations === 'string' ? `${classAnnotations}\n` : '')
		+ `public class ${name}ApiImpl implements ${ctx.root.apiPackage}.${name}Api {\n\n`
		+ `\t${ctx.templates.inject(injectParams, ctx)}\n\n`
		+ validatorField

	const operations = group.operations.map(operation => operationMethod(operation, group, ctx)).join('')

	return `${header}${operations}}\n`
}
