import { ts } from '@openapi-generator-plus/template-utils'
import { RootContext } from '../types'
import { generatedAnnotation } from '../generatedAnnotation'
import { javax } from '../helpers'

/**
 * A JAX-RS `ParamConverterProvider` that converts the `java.time` types to and from their
 * ISO-8601 text.
 *
 * JAX-RS converts a parameter with a `String` constructor or a static `valueOf` or `fromString`
 * method, but the `java.time` types have a static `parse` method. So a parameter with a date or a
 * date-time schema needs this provider. It responds with a 400 to text that it cannot parse.
 *
 * Requires {@link RootContext.apiProviderPackage} to be set.
 */
export function javaTimeParamConverterProvider(root: RootContext): string {
	const apiProviderPackage = root.apiProviderPackage
	if (!apiProviderPackage) {
		throw new Error('javaTimeParamConverterProvider requires apiProviderPackage to be set')
	}
	const jx = javax(root.useJakarta)

	return ts`
package ${apiProviderPackage};

/**
 * A {@link ${jx}.ws.rs.ext.ParamConverterProvider} that converts the {@code java.time} types, such as
 * {@link java.time.OffsetDateTime} and {@link java.time.LocalDate}, with their static
 * {@code parse(CharSequence)} method and their {@code toString()} method.
 */
${generatedAnnotation(root)}
@${jx}.ws.rs.ext.Provider
public class JavaTimeParamConverterProvider implements ${jx}.ws.rs.ext.ParamConverterProvider {

	@java.lang.SuppressWarnings("unchecked")
	@java.lang.Override
	public <T> ${jx}.ws.rs.ext.ParamConverter<T> getConverter(java.lang.Class<T> rawType, java.lang.reflect.Type genericType, java.lang.annotation.Annotation[] annotations) {
		if (!java.time.temporal.TemporalAccessor.class.isAssignableFrom(rawType)) {
			return null;
		}

		final java.lang.reflect.Method parse;
		try {
			parse = rawType.getMethod("parse", java.lang.CharSequence.class);
		} catch (java.lang.NoSuchMethodException e) {
			return null;
		}

		return new ${jx}.ws.rs.ext.ParamConverter<T>() {

			@java.lang.Override
			public T fromString(java.lang.String value) {
				if (value == null) {
					return null;
				}
				try {
					return (T) parse.invoke(null, value);
				} catch (java.lang.IllegalAccessException e) {
					throw new java.lang.IllegalStateException(e);
				} catch (java.lang.reflect.InvocationTargetException e) {
					throw new ${jx}.ws.rs.BadRequestException("Not a " + rawType.getSimpleName() + ": " + value, e.getCause());
				}
			}

			@java.lang.Override
			public java.lang.String toString(T value) {
				return value != null ? value.toString() : null;
			}

		};
	}

}
`
}
