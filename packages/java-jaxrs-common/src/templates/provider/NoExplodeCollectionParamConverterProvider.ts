import { ts } from '@openapi-generator-plus/template-utils'
import { RootContext } from '../types'
import { generatedAnnotation } from '../generatedAnnotation'
import { javax } from '../helpers'

/**
 * A JAX-RS `ParamConverterProvider` that converts `NoExplodeList`/`NoExplodeSet`
 * parameters to and from their string representation. The items are separated by a comma, or by
 * the text of the parameter's `Delimiter` annotation.
 *
 * Requires {@link RootContext.apiProviderPackage} to be set; the caller only
 * emits this file when that's the case.
 */
export function noExplodeCollectionParamConverterProvider(root: RootContext): string {
	const apiProviderPackage = root.apiProviderPackage
	if (!apiProviderPackage) {
		throw new Error('noExplodeCollectionParamConverterProvider requires apiProviderPackage to be set')
	}
	const jx = javax(root.useJakarta)
	const support = root.supportPackage

	return ts`
package ${apiProviderPackage};

/**
 * A {@link ${jx}.ws.rs.ext.ParamConverterProvider} that converts {@link ${support}.NoExplodeList}s
 * and {@link ${support}.NoExplodeSet}s to and from string representations.
 */
${generatedAnnotation(root)}
@${jx}.ws.rs.ext.Provider
public class NoExplodeCollectionParamConverterProvider implements ${jx}.ws.rs.ext.ParamConverterProvider {

	@SuppressWarnings("unchecked")
	@java.lang.Override
	public <T> ${jx}.ws.rs.ext.ParamConverter<T> getConverter(java.lang.Class<T> rawType, java.lang.reflect.Type genericType, java.lang.annotation.Annotation[] annotations) {
		if (rawType != ${support}.NoExplodeList.class && rawType != ${support}.NoExplodeSet.class) {
			return null;
		}

		final java.lang.Class<?> itemType = itemType(genericType);
		final java.lang.String delimiter = delimiter(annotations);
		return (${jx}.ws.rs.ext.ParamConverter<T>) new ${jx}.ws.rs.ext.ParamConverter<${support}.NoExplodeCollection<?>>() {

			@java.lang.Override
			public ${support}.NoExplodeCollection<?> fromString(java.lang.String value) {
				${support}.NoExplodeCollection<java.lang.Object> result;
				try {
					result = (${support}.NoExplodeCollection<java.lang.Object>) rawType.getDeclaredConstructor().newInstance();
				} catch (java.lang.InstantiationException | java.lang.IllegalAccessException | java.lang.IllegalArgumentException | java.lang.NoSuchMethodException | java.lang.SecurityException e) {
					throw new java.lang.IllegalStateException(e);
				} catch (java.lang.reflect.InvocationTargetException e) {
					throw new java.lang.IllegalStateException(e.getCause());
				}
				if (value == null || value.isEmpty()) {
					return result;
				}
				for (java.lang.String item : value.split(java.util.regex.Pattern.quote(delimiter), -1)) {
					result.add(convertFromString(item, itemType));
				}
				return result;
			}

			@java.lang.Override
			public java.lang.String toString(${support}.NoExplodeCollection<?> collection) {
				return collection.stream()
					.map(java.lang.String::valueOf)
					.collect(java.util.stream.Collectors.joining(delimiter))
					;
			}

		};
	}

	/** Returns the class of the items of a collection with the type <code>genericType</code>, or {@code String} when the type does not give it. */
	private static java.lang.Class<?> itemType(java.lang.reflect.Type genericType) {
		if (genericType instanceof java.lang.reflect.ParameterizedType) {
			java.lang.reflect.Type item = ((java.lang.reflect.ParameterizedType) genericType).getActualTypeArguments()[0];
			if (item instanceof java.lang.Class) {
				return (java.lang.Class<?>) item;
			} else if (item instanceof java.lang.reflect.ParameterizedType) {
				return (java.lang.Class<?>) ((java.lang.reflect.ParameterizedType) item).getRawType();
			}
		}
		return java.lang.String.class;
	}

	/** Returns the delimiter that a {@link ${support}.Delimiter} annotation gives, or a comma when there is no such annotation. */
	private static java.lang.String delimiter(java.lang.annotation.Annotation[] annotations) {
		if (annotations != null) {
			for (java.lang.annotation.Annotation annotation : annotations) {
				if (annotation instanceof ${support}.Delimiter) {
					return ((${support}.Delimiter) annotation).value();
				}
			}
		}
		return ",";
	}

	@java.lang.SuppressWarnings("unchecked")
	private <T> T convertFromString(java.lang.String value, java.lang.Class<T> rawType) {
		if (value == null) {
			return null;
		}

		java.lang.Exception latestException = null;

		/* Look for a static valueOf(String) method. */
		try {
			java.lang.reflect.Constructor<? extends T> constructor = rawType.getConstructor(new Class<?>[] { java.lang.String.class });
			return constructor.newInstance(new java.lang.Object[] { value });
		} catch (NoSuchMethodException e) {

		} catch (java.lang.SecurityException e) {
			latestException = e;
		} catch (java.lang.InstantiationException e) {
			latestException = e;
		} catch (java.lang.IllegalAccessException e) {
			latestException = e;
		} catch (java.lang.IllegalArgumentException e) {
			latestException = e;
		} catch (java.lang.reflect.InvocationTargetException e) {
			throw new ${jx}.ws.rs.BadRequestException("Cannot convert to " + rawType.getName() + ": " + value, e.getTargetException());
		}

		/* Look for a static valueOf(String) method. */
		try {
			java.lang.reflect.Method valueOf = rawType.getMethod("valueOf", new java.lang.Class<?>[] { java.lang.String.class });
			return (T) valueOf.invoke(null, new java.lang.Object[] { value });
		} catch (java.lang.NoSuchMethodException e) {

		} catch (java.lang.SecurityException e) {
			latestException = e;
		} catch (java.lang.IllegalAccessException e) {
			latestException = e;
		} catch (java.lang.reflect.InvocationTargetException e) {
			throw new ${jx}.ws.rs.BadRequestException("Cannot convert to " + rawType.getName() + ": " + value, e.getTargetException());
		}

		/* Look for a static parse(CharSequence) method, e.g. the Java 8 LocalDate, etc classes. */
		try {
			java.lang.reflect.Method valueOf = rawType.getMethod("parse", new java.lang.Class<?>[] { java.lang.CharSequence.class });
			return (T) valueOf.invoke(null, new java.lang.Object[] { value });
		} catch (NoSuchMethodException e) {

		} catch (java.lang.SecurityException e) {
			latestException = e;
		} catch (java.lang.IllegalAccessException e) {
			latestException = e;
		} catch (java.lang.reflect.InvocationTargetException e) {
			throw new ${jx}.ws.rs.BadRequestException("Cannot convert to " + rawType.getName() + ": " + value, e.getTargetException());
		}

		if (latestException != null) {
			throw new java.lang.RuntimeException("Cannot convert to string: " + rawType.getName(), latestException);
		} else {
			throw new java.lang.RuntimeException("Cannot convert to string: " + rawType.getName());
		}
	}

}
`
}
