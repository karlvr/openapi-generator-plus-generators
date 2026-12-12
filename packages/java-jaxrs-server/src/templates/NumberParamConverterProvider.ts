import { ts } from '@openapi-generator-plus/template-utils'
import { RootContext, generatedAnnotation, javax } from '@openapi-generator-plus/java-jaxrs-generator-common'

/**
 * A JAX-RS `ParamConverterProvider` that converts the number types, and rejects a parameter that
 * is not a number with a 400.
 *
 * JAX-RS converts a number parameter with its static `valueOf` method. When that fails for a path,
 * query or matrix parameter, JAX-RS responds with a 404. A parameter converter that throws a
 * `WebApplicationException` sets the response itself, so this provider throws a
 * `BadRequestException`.
 *
 * Requires {@link RootContext.apiProviderPackage} to be set.
 */
export function numberParamConverterProvider(root: RootContext): string {
	const apiProviderPackage = root.apiProviderPackage
	if (!apiProviderPackage) {
		throw new Error('numberParamConverterProvider requires apiProviderPackage to be set')
	}
	const jx = javax(root.useJakarta)

	return ts`
package ${apiProviderPackage};

/**
 * A {@link ${jx}.ws.rs.ext.ParamConverterProvider} that converts the number types, such as
 * {@link java.lang.Integer} and {@link java.math.BigDecimal}. It responds with a 400 to a
 * parameter that is not a number of that type.
 */
${generatedAnnotation(root)}
@${jx}.ws.rs.ext.Provider
public class NumberParamConverterProvider implements ${jx}.ws.rs.ext.ParamConverterProvider {

	@java.lang.SuppressWarnings("unchecked")
	@java.lang.Override
	public <T> ${jx}.ws.rs.ext.ParamConverter<T> getConverter(java.lang.Class<T> rawType, java.lang.reflect.Type genericType, java.lang.annotation.Annotation[] annotations) {
		final java.util.function.Function<java.lang.String, java.lang.Object> parse = parser(rawType);
		if (parse == null) {
			return null;
		}

		return new ${jx}.ws.rs.ext.ParamConverter<T>() {

			@java.lang.Override
			public T fromString(java.lang.String value) {
				if (value == null) {
					return null;
				}
				try {
					return (T) parse.apply(value.trim());
				} catch (java.lang.NumberFormatException e) {
					throw new ${jx}.ws.rs.BadRequestException("Not a number: " + value, e);
				}
			}

			@java.lang.Override
			public java.lang.String toString(T value) {
				return value != null ? value.toString() : null;
			}

		};
	}

	/** Returns the function that converts text to <code>type</code>, or null when <code>type</code> is not a number type. */
	private static java.util.function.Function<java.lang.String, java.lang.Object> parser(java.lang.Class<?> type) {
		if (type == java.lang.Integer.class || type == int.class) {
			return java.lang.Integer::valueOf;
		} else if (type == java.lang.Long.class || type == long.class) {
			return java.lang.Long::valueOf;
		} else if (type == java.lang.Short.class || type == short.class) {
			return java.lang.Short::valueOf;
		} else if (type == java.lang.Byte.class || type == byte.class) {
			return java.lang.Byte::valueOf;
		} else if (type == java.lang.Float.class || type == float.class) {
			return java.lang.Float::valueOf;
		} else if (type == java.lang.Double.class || type == double.class) {
			return java.lang.Double::valueOf;
		} else if (type == java.math.BigDecimal.class) {
			return java.math.BigDecimal::new;
		} else if (type == java.math.BigInteger.class) {
			return java.math.BigInteger::new;
		} else {
			return null;
		}
	}

}
`
}
