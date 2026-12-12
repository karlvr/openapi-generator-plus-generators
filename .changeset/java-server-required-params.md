---
"@openapi-generator-plus/java-jaxrs-generator-common": minor
"@openapi-generator-plus/java-jaxrs-server-generator": patch
"@openapi-generator-plus/server-conformance": patch
---

Reject a request without a required parameter in the Java servers

JAX-RS does not check that a request gives the parameters that an operation requires, so a Java server called its implementation with null. The generated server now responds with a 400 and a text message, such as `Missing required parameter: needed`, before it calls the implementation.

A path parameter is always present. A required parameter with a primitive type, such as `int`, cannot be null, so the server cannot tell that it is missing.

A new `requestParameterMissing` template hook builds the response, so a generator can change it.
