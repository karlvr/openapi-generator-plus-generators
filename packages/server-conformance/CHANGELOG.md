# @openapi-generator-plus/server-conformance

## 0.2.0

### Minor Changes

- f1274ff: Add cases for alternative, combined and optional security requirements
  
  The conformance spec has three new operations. `securityAlternatives` accepts an API key in a header or a bearer token. `securityCombined` needs both. `securityOptional` accepts a request without a credential, or with a bearer token.
  
  A client driver must call the three operations in the new `security-alternatives`, `security-combined` and `security-optional` cases. A server driver must implement them for the new server cases, which check that either alternative authenticates a request, that a combined requirement needs every scheme, and that an optional requirement lets a request through without a credential.

### Patch Changes

- Updated dependencies [f1274ff]
  - @openapi-generator-plus/client-conformance@0.6.0

## 0.1.0

### Minor Changes

- e40f914: Add the `query-delimited-numbers` case for integer arrays in a path parameter and in the pipe and space delimited styles
  
  The conformance spec has a new `queryDelimited` operation. A client driver must call it in the new case, and a server driver must implement it.
- fb57f71: Add a conformance suite for generated servers. The suite sends HTTP requests to a generated server, and checks what its implementation receives and what the server responds. It uses the spec of the client conformance suite, and it has a driver for the CXF CDI and CXF Spring servers.

### Patch Changes

- 1e21584: Convert date and date-time parameters, and the items of a no-explode parameter, to their types
  
  JAX-RS converts a parameter with a `String` constructor or a static `valueOf` or `fromString` method, but the `java.time` types have a static `parse` method. So a Java server failed with a 500 for a date or a date-time parameter. The generators now emit a `JavaTimeParamConverterProvider`, and the server and the client register it.
  
  The `NoExplodeCollectionParamConverterProvider` converted each item of a `NoExplodeList` or a `NoExplodeSet` to the type of the collection, so it failed for every parameter that does not explode. It now converts each item to the item type. An empty value now gives an empty collection.
- 1ed7d2a: Respond with a 400 to a parameter or a JSON body that the Java servers cannot read
  
  When a Java server could not convert a path or a query parameter, such as `num=abc` for an integer, JAX-RS responded with a 404. A body that was not valid JSON gave a 500. Both now give a 400.
  
  - A new generated `NumberParamConverterProvider` converts the number types, and throws a `BadRequestException` for text that is not a number. JAX-RS uses the response of a `WebApplicationException` from a parameter converter, so an unknown path still gives a 404.
  - The `JavaTimeParamConverterProvider` and the `NoExplodeCollectionParamConverterProvider` also throw a `BadRequestException` for text that they cannot convert.
  - The generated application registers the `JsonParseExceptionMapper` and the `JsonMappingExceptionMapper` from Jackson, which respond with a 400.
- 137cba8: Read each part of a multipart array, and write a list response header with commas
  
  A Java server read an array of multipart parts with the content of the first part of that name in every item. Each item now gets the content of its own part.
  
  A Java server wrote a list response header as the text of the Java list, such as `[1, 2]`. It now writes the items with commas between them, such as `1,2`, which is the simple style of OpenAPI.
- 6108abb: Reject a request without a required parameter in the Java servers
  
  JAX-RS does not check that a request gives the parameters that an operation requires, so a Java server called its implementation with null. The generated server now responds with a 400 and a text message, such as `Missing required parameter: needed`, before it calls the implementation.
  
  A path parameter is always present. A required parameter with a primitive type, such as `int`, cannot be null, so the server cannot tell that it is missing.
  
  A new `requestParameterMissing` template hook builds the response, so a generator can change it.
- Updated dependencies [e40f914]
  - @openapi-generator-plus/client-conformance@0.5.0
