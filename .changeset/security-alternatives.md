---
"@openapi-generator-plus/client-conformance": minor
"@openapi-generator-plus/server-conformance": minor
---

Add cases for alternative, combined and optional security requirements

The conformance spec has three new operations. `securityAlternatives` accepts an API key in a header or a bearer token. `securityCombined` needs both. `securityOptional` accepts a request without a credential, or with a bearer token.

A client driver must call the three operations in the new `security-alternatives`, `security-combined` and `security-optional` cases. A server driver must implement them for the new server cases, which check that either alternative authenticates a request, that a combined requirement needs every scheme, and that an optional requirement lets a request through without a credential.
