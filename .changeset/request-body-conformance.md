---
"@openapi-generator-plus/client-conformance": minor
---

Add cases for binary multipart parts and for request bodies with more than one content

A binary part with a content type other than `application/octet-stream` must declare that content type and send its bytes. It declares a filename only when the caller gives one. A request body with more than one content must send each content that the client offers.

A driver outside this repository must run the new cases, or name them in `knownDefects` or `skipCases`.
