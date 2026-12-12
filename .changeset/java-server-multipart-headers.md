---
"@openapi-generator-plus/java-jaxrs-generator-common": patch
"@openapi-generator-plus/java-jaxrs-server-generator": patch
"@openapi-generator-plus/server-conformance": patch
---

Read each part of a multipart array, and write a list response header with commas

A Java server read an array of multipart parts with the content of the first part of that name in every item. Each item now gets the content of its own part.

A Java server wrote a list response header as the text of the Java list, such as `[1, 2]`. It now writes the items with commas between them, such as `1,2`, which is the simple style of OpenAPI.
