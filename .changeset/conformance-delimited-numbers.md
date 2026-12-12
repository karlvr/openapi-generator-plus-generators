---
"@openapi-generator-plus/client-conformance": minor
"@openapi-generator-plus/server-conformance": minor
---

Add the `query-delimited-numbers` case for integer arrays in a path parameter and in the pipe and space delimited styles

The conformance spec has a new `queryDelimited` operation. A client driver must call it in the new case, and a server driver must implement it.
