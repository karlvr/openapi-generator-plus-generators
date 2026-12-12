---
"@openapi-generator-plus/java-jaxrs-generator-common": minor
"@openapi-generator-plus/java-jaxrs-server-generator": minor
"@openapi-generator-plus/java-jaxrs-client-generator": minor
"@openapi-generator-plus/java-cxf-client-generator": minor
"@openapi-generator-plus/java-retrofit-client-generator": minor
"@openapi-generator-plus/java-cxf-cdi-server-generator": minor
"@openapi-generator-plus/java-cxf-spring-server-generator": minor
---

Join and split the items of delimited, header and path array parameters

An array parameter with the `pipeDelimited` or `spaceDelimited` style, or a header or path array parameter, has all its items in one value. Header and path parameters use this encoding by default. The Java generators declared these parameters as a plain `List` or `Set`, so a client did not join the items, and a server did not split the value. Arrays of strings could work around this by joining and splitting the items in the application. Arrays of numbers and other types did not work.

These parameters now have the `NoExplodeList` or `NoExplodeSet` type, like a `form` parameter that does not explode. A parameter whose delimiter is not a comma also has the new `Delimiter` annotation, such as `@Delimiter("|")`. The JAX-RS `NoExplodeCollectionParamConverterProvider` and the Retrofit `ApiConverterFactory` join and split the items with that delimiter.

This fix changes the type of these parameters in the generated API. If your spec has one of these parameters, update the code that passes or reads it to use `NoExplodeList` or `NoExplodeSet`, for example `new NoExplodeList<>(Arrays.asList(1, 2))` in a client, and `params.getIds().getContents()` in a server. Remove any workaround that joins or splits the items.
