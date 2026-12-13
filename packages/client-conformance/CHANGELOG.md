# @openapi-generator-plus/client-conformance

## 0.6.0

### Minor Changes

- f1274ff: Add cases for alternative, combined and optional security requirements
  
  The conformance spec has three new operations. `securityAlternatives` accepts an API key in a header or a bearer token. `securityCombined` needs both. `securityOptional` accepts a request without a credential, or with a bearer token.
  
  A client driver must call the three operations in the new `security-alternatives`, `security-combined` and `security-optional` cases. A server driver must implement them for the new server cases, which check that either alternative authenticates a request, that a combined requirement needs every scheme, and that an optional requirement lets a request through without a credential.

## 0.5.0

### Minor Changes

- e40f914: Add the `query-delimited-numbers` case for integer arrays in a path parameter and in the pipe and space delimited styles
  
  The conformance spec has a new `queryDelimited` operation. A client driver must call it in the new case, and a server driver must implement it.

## 0.4.1

### Patch Changes

- ac81903: Pass a `File` as each binary part in the fetch drivers, and expect the fetch clients to pass the content-type and filename cases for binary multipart parts

## 0.4.0

### Minor Changes

- 7592f81: Add cases for binary multipart parts and for request bodies with more than one content
  
  A binary part with a content type other than `application/octet-stream` must declare that content type and send its bytes. It declares a filename only when the caller gives one. A request body with more than one content must send each content that the client offers.
  
  A driver outside this repository must run the new cases, or name them in `knownDefects` or `skipCases`.

## 0.3.0

### Minor Changes

- e382cf3: Require Node 22 or later
  
  Each package now declares `"engines": { "node": ">=22" }`. Node 18 and Node 20 have reached
  end-of-life, and CI no longer tests them.

### Patch Changes

- Updated dependencies [e382cf3]
  - @openapi-generator-plus/generator-common@1.10.0

## 0.2.0

### Minor Changes

- ec925ae: Add the `query-reserved-value` case: a client must percent-encode a `+`, `&` or `=` in a query value

  A query reads an unencoded `+` as a space, and an unencoded `&` or `=` splits the value into other
  parameters. The case sends the new `QUERY_VALUE` export as a query value, and checks that the value
  arrives unchanged.

  A driver from another repository must add a call for this case, or name it in `skipCases`.

## 0.1.1

### Patch Changes

- 3e1cf09: Require a core that models `additionalProperties: true` and `{}` as a map of any values

  Core 2.33.0 is the first release that gives a generator the `any` schema type for the values of such
  a map. An earlier core gives it strings, so a generated client cannot hold a value such as a nested
  object.

  The dependency on the core now asks for 2.33.0, and the dependency on the testing package, which
  pins the core, asks for 2.33.0 too.

- Updated dependencies [3e1cf09]
  - @openapi-generator-plus/generator-common@1.9.1

## 0.1.0

### Minor Changes

- 5f9cc16: Publish the client conformance suite.

  A generator in another repository can now install the suite and run it against its own client, with
  a driver of its own. The package holds the specifications, the cases, the recording server, and the
  drivers for the TypeScript and Java client families in this repository.

### Patch Changes

- Updated dependencies [446f067]
- Updated dependencies [189ecc2]
- Updated dependencies [c438203]
  - @openapi-generator-plus/generator-common@1.9.0
