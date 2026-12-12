---
"@openapi-generator-plus/java-jaxrs-generator-common": major
"@openapi-generator-plus/java-jaxrs-server-generator": major
"@openapi-generator-plus/java-jaxrs-client-generator": major
"@openapi-generator-plus/java-cxf-client-generator": major
"@openapi-generator-plus/java-retrofit-client-generator": major
"@openapi-generator-plus/java-cxf-cdi-server-generator": major
"@openapi-generator-plus/java-cxf-spring-server-generator": major
"@openapi-generator-plus/client-conformance": patch
"@openapi-generator-plus/server-conformance": patch
---

Join and split the items of delimited and header array parameters

An array parameter with the `pipeDelimited` or `spaceDelimited` style, or with the `simple` style of a header or path parameter, has all its items in one value. The Java generators declared these parameters as a plain `List` or `Set`, so a client repeated the parameter, and a server did not split the value.

These parameters now have the `NoExplodeList` or `NoExplodeSet` type, like a `form` parameter that does not explode. A parameter whose delimiter is not a comma also has the new `Delimiter` annotation, such as `@Delimiter("|")`. The JAX-RS `NoExplodeCollectionParamConverterProvider` and the Retrofit `ApiConverterFactory` join and split the items with that delimiter.

**Breaking:** code that passes or reads one of these parameters must use `NoExplodeList` or `NoExplodeSet`, for example `new NoExplodeList<>(Arrays.asList("a", "b"))` in a client, and `params.getPipe().getContents()` in a server.
