---
"@openapi-generator-plus/typescript-fetch-node-client-generator": major
"@openapi-generator-plus/typescript-fetch-node-client-generator2": major
---

Use the global `fetch`, `FormData`, `Blob` and `File` of Node 20 and later

The generated client no longer depends on `node-fetch`, `form-data` or `abab`, and it uses the standard `RequestInit` and `Response` types. A caller can still send a binary value as a `Buffer`, and can also send a `Blob` or a `File`. A `File` gives a multipart part a filename. The client reads a binary response as a `Blob`, not as a `Buffer`. To get a `Buffer`, use `Buffer.from(await blob.arrayBuffer())`.
