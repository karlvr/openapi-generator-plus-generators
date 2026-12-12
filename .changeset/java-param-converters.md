---
"@openapi-generator-plus/java-jaxrs-generator-common": patch
"@openapi-generator-plus/java-jaxrs-server-generator": patch
"@openapi-generator-plus/java-jaxrs-client-generator": patch
"@openapi-generator-plus/server-conformance": patch
---

Convert date and date-time parameters, and the items of a no-explode parameter, to their types

JAX-RS converts a parameter with a `String` constructor or a static `valueOf` or `fromString` method, but the `java.time` types have a static `parse` method. So a Java server failed with a 500 for a date or a date-time parameter. The generators now emit a `JavaTimeParamConverterProvider`, and the server and the client register it.

The `NoExplodeCollectionParamConverterProvider` converted each item of a `NoExplodeList` or a `NoExplodeSet` to the type of the collection, so it failed for every parameter that does not explode. It now converts each item to the item type. An empty value now gives an empty collection.
