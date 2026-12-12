---
"@openapi-generator-plus/java-jaxrs-generator-common": patch
"@openapi-generator-plus/java-jaxrs-server-generator": patch
"@openapi-generator-plus/server-conformance": patch
---

Respond with a 400 to a parameter or a JSON body that the Java servers cannot read

When a Java server could not convert a path or a query parameter, such as `num=abc` for an integer, JAX-RS responded with a 404. A body that was not valid JSON gave a 500. Both now give a 400.

- A new generated `NumberParamConverterProvider` converts the number types, and throws a `BadRequestException` for text that is not a number. JAX-RS uses the response of a `WebApplicationException` from a parameter converter, so an unknown path still gives a 404.
- The `JavaTimeParamConverterProvider` and the `NoExplodeCollectionParamConverterProvider` also throw a `BadRequestException` for text that they cannot convert.
- The generated application registers the `JsonParseExceptionMapper` and the `JsonMappingExceptionMapper` from Jackson, which respond with a 400.
