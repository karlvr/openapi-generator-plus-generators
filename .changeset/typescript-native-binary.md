---
"@openapi-generator-plus/typescript-fetch-client-generator": major
"@openapi-generator-plus/typescript-fetch-client-generator2": major
"@openapi-generator-plus/typescript-fetch-rn-client-generator": minor
---

Send binary values with the standard `Blob` and `File`, and apply the content type of each binary multipart part

A binary value is now a `string | Blob | Uint8Array`, so a caller can also send a Node `Buffer`. A binary multipart part is a file part with the content type that the spec gives it, whatever that content type is. To give the part a filename, send a `File`. `FormData` gives a part of any other binary value the filename “blob”. The client reads a binary response as a `Blob`.

The exports `makeApiResponseContent` and `ApiResponseContentOptions` are removed. The client reads a binary response as a `Blob` in every environment, so there is nothing for a variant to supply. Use `apiResponseContent` to delegate to the default response handling, and `responseBodyType` for the type that it reads.
