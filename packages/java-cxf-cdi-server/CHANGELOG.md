# @openapi-generator-plus/java-cxf-cdi-server-generator

## 4.3.0

### Minor Changes

- cca8c78: Join and split the items of delimited, header and path array parameters
  
  An array parameter with the `pipeDelimited` or `spaceDelimited` style, or a header or path array parameter, has all its items in one value. Header and path parameters use this encoding by default. The Java generators declared these parameters as a plain `List` or `Set`, so a client did not join the items, and a server did not split the value. Arrays of strings could work around this by joining and splitting the items in the application. Arrays of numbers and other types did not work.
  
  These parameters now have the `NoExplodeList` or `NoExplodeSet` type, like a `form` parameter that does not explode. A parameter whose delimiter is not a comma also has the new `Delimiter` annotation, such as `@Delimiter("|")`. The JAX-RS `NoExplodeCollectionParamConverterProvider` and the Retrofit `ApiConverterFactory` join and split the items with that delimiter.
  
  This fix changes the type of these parameters in the generated API. If your spec has one of these parameters, update the code that passes or reads it to use `NoExplodeList` or `NoExplodeSet`, for example `new NoExplodeList<>(Arrays.asList(1, 2))` in a client, and `params.getIds().getContents()` in a server. Remove any workaround that joins or splits the items.

### Patch Changes

- Updated dependencies [cca8c78]
- Updated dependencies [1e21584]
- Updated dependencies [1ed7d2a]
- Updated dependencies [137cba8]
- Updated dependencies [6108abb]
- Updated dependencies [50bd69b]
  - @openapi-generator-plus/java-jaxrs-generator-common@4.4.0
  - @openapi-generator-plus/java-jaxrs-server-generator@5.2.0

## 4.2.2

### Patch Changes

- Updated dependencies [ac81903]
  - @openapi-generator-plus/template-utils@0.6.0
  - @openapi-generator-plus/java-jaxrs-server-generator@5.1.2
  - @openapi-generator-plus/java-jaxrs-generator-common@4.3.1

## 4.2.1

### Patch Changes

- Updated dependencies [aba88a8]
  - @openapi-generator-plus/template-utils@0.5.0
  - @openapi-generator-plus/java-jaxrs-generator-common@4.3.0
  - @openapi-generator-plus/java-jaxrs-server-generator@5.1.1

## 4.2.0

### Minor Changes

- e382cf3: Require Node 22 or later
  
  Each package now declares `"engines": { "node": ">=22" }`. Node 18 and Node 20 have reached
  end-of-life, and CI no longer tests them.

### Patch Changes

- Updated dependencies [e382cf3]
  - @openapi-generator-plus/generator-common@1.10.0
  - @openapi-generator-plus/java-jaxrs-generator-common@4.2.0
  - @openapi-generator-plus/java-jaxrs-server-generator@5.1.0
  - @openapi-generator-plus/template-utils@0.4.0

## 4.1.2

### Patch Changes

- Updated dependencies [450a7d8]
  - @openapi-generator-plus/java-jaxrs-server-generator@5.0.2

## 4.1.1

### Patch Changes

- Updated dependencies [3e1cf09]
  - @openapi-generator-plus/generator-common@1.9.1
  - @openapi-generator-plus/java-jaxrs-generator-common@4.1.1
  - @openapi-generator-plus/java-jaxrs-server-generator@5.0.1
  - @openapi-generator-plus/template-utils@0.3.1

## 4.1.0

### Minor Changes

- fe2deb5: Send a discriminator value with the type that the spec gives it

  The pojo for a discriminator previously used `@JsonTypeInfo(include = As.PROPERTY)` which Jackson always writes as a JSON string. A spec with another discriminator property type, such as a boolean or an integer, got the wrong type on the wire.

  The pojo now keeps a real field for the discriminator property, and uses
  `@JsonTypeInfo(include = As.EXISTING_PROPERTY, visible = true)`. Jackson reads and writes that field,
  so the value keeps the type that the spec gives it, and a caller can read the value from a pojo.

  A member of a discriminator sets the correct value in its constructor. A member of discriminators
  that disagree on its value sets none, because no one value names it, so the caller sets the value of
  the discriminator that it sends the member through.

  This changes the JSON that a client sends, and that a server answers with, for a discriminator that
  is not a string. The other side of the API may need to accept the correct form as well.

### Patch Changes

- f067660: Stop the JAX-RS generators emitting CXF types for a multipart body.

  The JAX-RS client and server rendered a multipart request body with
  `org.apache.cxf.jaxrs.ext.multipart.MultipartBody`, and neither `pom.xml` declared CXF. So a
  generated project did not compile unless its author added CXF themselves, and a project that
  used another JAX-RS implementation could not use the code at all.

  JAX-RS 2.1 declares no multipart API. Each implementation invented its own, so a generator
  that names no implementation cannot express a multipart body. Jakarta REST 3.1 added
  `EntityPart`, which every implementation of that version supplies.

  The JAX-RS generators now render `List<EntityPart>` when the `useJakarta` option is set. Without
  it they refuse to generate a multipart request body, and report why. Use a generator that names
  one implementation for a `javax` project, such as java-cxf-client.

  The CXF generators are unchanged. They now select CXF's multipart API through the new
  `multipartBodyType`, `multipartBodyBuilding` and `multipartBodyParsing` hooks, which
  `cxfMultipartTemplates` supplies. A generator for another implementation can supply its own.

  **Breaking:** generating a multipart request body with java-jaxrs-client or java-jaxrs-server,
  without `useJakarta`, now fails rather than emitting CXF types.

- Updated dependencies [446f067]
- Updated dependencies [446f067]
- Updated dependencies [189ecc2]
- Updated dependencies [850cbdc]
- Updated dependencies [c438203]
- Updated dependencies [fe2deb5]
- Updated dependencies [ca8ee30]
- Updated dependencies [49eb21e]
- Updated dependencies [f4e0291]
- Updated dependencies [f067660]
- Updated dependencies [6cabb5d]
- Updated dependencies [f0d2fd9]
  - @openapi-generator-plus/java-jaxrs-server-generator@5.0.0
  - @openapi-generator-plus/generator-common@1.9.0
  - @openapi-generator-plus/java-jaxrs-generator-common@4.1.0
  - @openapi-generator-plus/template-utils@0.3.0

## 4.0.0

### Major Changes

- Replace Handlebars templates with TypeScript templates across every generator.

  Templates are now TypeScript code built on the new
  `@openapi-generator-plus/template-utils` package (the `ts` tagged template with
  SKIP/when/maybe/each/join helpers), giving template development type-safety
  against the codegen document model, ordinary code navigation and refactoring,
  and testability. Generated output is byte-identical to the previous Handlebars
  output (trailing whitespace on a line is no longer emitted), verified across
  every generator's full test-spec corpus during the migration.

  Breaking changes:

  - The `customTemplates` config option is removed. Templates are TypeScript
    code; generators are customized through their typed template and hook APIs
    (for example `FetchClientHooks` in the fetch client generators, the
    `JavaJaxrsTemplates` hook bag in the Java family, and
    `PlainDocumentationHooks` in plain-documentation). Setting `customTemplates`
    now logs a warning and has no effect.
  - The Handlebars-based extension hooks are removed from the shared generator
    contexts: `loadAdditionalTemplates`, `additionalWatchPaths` and
    `additionalExportTemplates` in `typescript-generator-common` and
    `java-jaxrs-generator-common`. Child generators supply typed templates via
    the context `templates` bag and emit extra files via `exportFiles`.
  - The `handlebars` and `@openapi-generator-plus/handlebars-templates`
    dependencies are dropped from all of these packages.

  Fixes:

  - java-jaxrs-server: group-level `@Consumes`/`@Produces` annotations render
    the media type instead of `[object Object]`.
  - java-cxf-cdi-server: the junit-jupiter version honours
    `maven.versions.junit_jupiter` instead of always using 5.7.2.

### Patch Changes

- Updated dependencies [ea76fa7]
- Updated dependencies
  - @openapi-generator-plus/generator-common@1.8.1
  - @openapi-generator-plus/template-utils@0.2.0
  - @openapi-generator-plus/java-jaxrs-generator-common@4.0.0
  - @openapi-generator-plus/java-jaxrs-server-generator@4.0.0

## 3.6.4

### Patch Changes

- Updated dependencies [429cf24]
  - @openapi-generator-plus/generator-common@1.8.0
  - @openapi-generator-plus/handlebars-templates@1.12.2
  - @openapi-generator-plus/java-jaxrs-generator-common@3.13.2
  - @openapi-generator-plus/java-jaxrs-server-generator@3.12.4

## 3.6.3

### Patch Changes

- Updated dependencies [8fd8e7c]
  - @openapi-generator-plus/generator-common@1.7.5
  - @openapi-generator-plus/handlebars-templates@1.12.1
  - @openapi-generator-plus/java-jaxrs-generator-common@3.13.1
  - @openapi-generator-plus/java-jaxrs-server-generator@3.12.3

## 3.6.2

### Patch Changes

- Updated dependencies [2756cb1]
- Updated dependencies [79a76ed]
- Updated dependencies [c9a78e6]
- Updated dependencies [68c0def]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.13.0
  - @openapi-generator-plus/handlebars-templates@1.12.0
  - @openapi-generator-plus/java-jaxrs-server-generator@3.12.2

## 3.6.1

### Patch Changes

- Updated dependencies [2379096]
  - @openapi-generator-plus/java-jaxrs-server-generator@3.12.1

## 3.6.0

### Minor Changes

- b488bea: Add support for response headers

### Patch Changes

- 6b6eaa4: Upgrade Lombok to 1.18.46 in generated pom.xml
- Updated dependencies [b488bea]
- Updated dependencies [337b525]
- Updated dependencies [6b6eaa4]
- Updated dependencies [453e015]
  - @openapi-generator-plus/java-jaxrs-server-generator@3.12.0
  - @openapi-generator-plus/generator-common@1.7.4
  - @openapi-generator-plus/handlebars-templates@1.11.6
  - @openapi-generator-plus/java-jaxrs-generator-common@3.12.2

## 3.5.1

### Patch Changes

- Updated dependencies [d18497f]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.12.1
  - @openapi-generator-plus/java-jaxrs-server-generator@3.11.1

## 3.5.0

### Minor Changes

- Updated dependencies [4899c47]
- Updated dependencies [a614773]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.12.0
  - @openapi-generator-plus/java-jaxrs-server-generator@3.11.0

## 3.4.4

### Patch Changes

- Updated dependencies [67e3914]
  - @openapi-generator-plus/java-jaxrs-server-generator@3.10.0

## 3.4.3

### Patch Changes

- Updated dependencies [1b10743]
- Updated dependencies [3c820a5]
- Updated dependencies [b9df74f]
- Updated dependencies [6b4551b]
  - @openapi-generator-plus/java-jaxrs-server-generator@3.9.1
  - @openapi-generator-plus/java-jaxrs-generator-common@3.11.1

## 3.4.2

### Patch Changes

- c46a686: Update core for inclusion of parameter encoding in native type functions
- d59c6fd: Update core
- Updated dependencies [c46a686]
- Updated dependencies [cc6d41d]
- Updated dependencies [d59c6fd]
  - @openapi-generator-plus/handlebars-templates@1.11.5
  - @openapi-generator-plus/java-jaxrs-generator-common@3.11.0
  - @openapi-generator-plus/java-jaxrs-server-generator@3.9.0
  - @openapi-generator-plus/generator-common@1.7.3

## 3.4.1

### Patch Changes

- 2ac8a50: Update dependencies including core
- Updated dependencies [564a1d4]
- Updated dependencies [2ac8a50]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.10.0
  - @openapi-generator-plus/handlebars-templates@1.11.4
  - @openapi-generator-plus/java-jaxrs-server-generator@3.8.5
  - @openapi-generator-plus/generator-common@1.7.2

## 3.4.0

### Minor Changes

- 50c2c8b: Bump pom.xml dependency versions and fix Jakarta builds

## 3.3.4

### Patch Changes

- Updated dependencies [48928f9]
- Updated dependencies [ef18d4f]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.9.1
  - @openapi-generator-plus/java-jaxrs-server-generator@3.8.4

## 3.3.3

### Patch Changes

- 0be9479: Upgrade Lombok and Maven configuration to support compiling with JDK >= 23
- Updated dependencies [6576047]
- Updated dependencies [0be9479]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.9.0
  - @openapi-generator-plus/java-jaxrs-server-generator@3.8.3

## 3.3.2

### Patch Changes

- Updated dependencies [0ff9129]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.8.2
  - @openapi-generator-plus/java-jaxrs-server-generator@3.8.2

## 3.3.1

### Patch Changes

- Updated dependencies [135dbe9]
- Updated dependencies [6cb35e4]
  - @openapi-generator-plus/java-jaxrs-server-generator@3.8.1

## 3.3.0

### Minor Changes

- Updated dependencies [e136ae3]
  - @openapi-generator-plus/java-jaxrs-server-generator@3.8.0

## 3.2.1

### Patch Changes

- Updated dependencies [09db6b3]
- Updated dependencies [95fbe0c]
  - @openapi-generator-plus/handlebars-templates@1.11.3
  - @openapi-generator-plus/java-jaxrs-server-generator@3.7.1
  - @openapi-generator-plus/java-jaxrs-generator-common@3.8.1

## 3.2.0

### Minor Changes

- 34f9531: Add multipart support for server

### Patch Changes

- Updated dependencies [c8cea0e]
- Updated dependencies [34f9531]
  - @openapi-generator-plus/handlebars-templates@1.11.2
  - @openapi-generator-plus/java-jaxrs-generator-common@3.8.0
  - @openapi-generator-plus/java-jaxrs-server-generator@3.7.0

## 3.1.7

### Patch Changes

- Updated dependencies [58ccf51]
- Updated dependencies [4b1a63c]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.7.0
  - @openapi-generator-plus/java-jaxrs-server-generator@3.6.0

## 3.1.6

### Patch Changes

- Updated dependencies [d39391e]
- Updated dependencies [14579f3]
- Updated dependencies [1b74cc4]
- Updated dependencies [cb8a924]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.6.0
  - @openapi-generator-plus/java-jaxrs-server-generator@3.5.2

## 3.1.5

### Patch Changes

- Updated dependencies [a4160fc]
- Updated dependencies [4504739]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.5.1
  - @openapi-generator-plus/java-jaxrs-server-generator@3.5.1

## 3.1.4

### Patch Changes

- 601553e: Update core
- Updated dependencies [366ada5]
- Updated dependencies [601553e]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.5.0
  - @openapi-generator-plus/java-jaxrs-server-generator@3.5.0
  - @openapi-generator-plus/handlebars-templates@1.11.1
  - @openapi-generator-plus/generator-common@1.7.1

## 3.1.3

### Patch Changes

- Updated dependencies [1b09e3f]
- Updated dependencies [8c59015]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.4.0
  - @openapi-generator-plus/handlebars-templates@1.11.0
  - @openapi-generator-plus/java-jaxrs-server-generator@3.4.1

## 3.1.2

### Patch Changes

- Updated dependencies [004a933]
- Updated dependencies [8b4824a]
- Updated dependencies [9479c07]
- Updated dependencies [5fa5e01]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.3.0
  - @openapi-generator-plus/java-jaxrs-server-generator@3.4.0
  - @openapi-generator-plus/handlebars-templates@1.10.0

## 3.1.1

### Patch Changes

- Updated dependencies [4d13640]
  - @openapi-generator-plus/java-jaxrs-server-generator@3.3.0

## 3.1.0

### Minor Changes

- 6a86174: Allow setting the invoker application name
- 25a6066: Move explicit configuration of JAX-RS application into java-jaxrs-server package
- 0cddbff: Generate JAX-RS application as an abstract class so we can always overwrite the code and include all API endpoints.
- 382b02c: Bump core version and now explicitly depend upon core
- 8de8026: Remove @Dependent annotation from ApiJaxbJsonProvider as we prefer explicit configuration now

### Patch Changes

- Updated dependencies [1906f7d]
- Updated dependencies [28ef5ff]
- Updated dependencies [6a86174]
- Updated dependencies [25a6066]
- Updated dependencies [0cddbff]
- Updated dependencies [382b02c]
  - @openapi-generator-plus/java-jaxrs-server-generator@3.2.0
  - @openapi-generator-plus/java-jaxrs-generator-common@3.2.0
  - @openapi-generator-plus/handlebars-templates@1.9.0
  - @openapi-generator-plus/generator-common@1.7.0

## 3.0.2

### Patch Changes

- Updated dependencies [1db8278]
- Updated dependencies [c9a6f07]
- Updated dependencies [00bd0e7]
- Updated dependencies [11ddeec]
- Updated dependencies [4012bea]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.1.0
  - @openapi-generator-plus/java-jaxrs-server-generator@3.1.0

## 3.0.1

### Patch Changes

- Updated dependencies [2685ee7]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.0.1
  - @openapi-generator-plus/generator-common@1.6.1
  - @openapi-generator-plus/java-jaxrs-server-generator@3.0.1
  - @openapi-generator-plus/handlebars-templates@1.8.1

## 3.0.0

### Major Changes

- d9caaab: Add parameter classes for operations with multiple parameters instead of having lots of method arguments

### Minor Changes

- f9ba44d: Add useLombok option for models
- 5b78af2: Upgrade core

### Patch Changes

- Updated dependencies [3436fa2]
- Updated dependencies [54a632c]
- Updated dependencies [bb413b5]
- Updated dependencies [2515300]
- Updated dependencies [e52907f]
- Updated dependencies [f5080b5]
- Updated dependencies [dfae89b]
- Updated dependencies [50f5d88]
- Updated dependencies [0758c0a]
- Updated dependencies [f9ba44d]
- Updated dependencies [024d2a5]
- Updated dependencies [73b6c02]
- Updated dependencies [2bc3447]
- Updated dependencies [a0d6034]
- Updated dependencies [820892f]
- Updated dependencies [5b78af2]
- Updated dependencies [d9caaab]
- Updated dependencies [e1d7fa3]
- Updated dependencies [f092462]
- Updated dependencies [976d656]
- Updated dependencies [bfdfdfa]
- Updated dependencies [1e8f5da]
- Updated dependencies [fbfc66c]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.0.0
  - @openapi-generator-plus/java-jaxrs-server-generator@3.0.0
  - @openapi-generator-plus/handlebars-templates@1.8.0
  - @openapi-generator-plus/generator-common@1.6.0

## 2.5.0

### Minor Changes

- 9e1dc23: Update upstream

### Patch Changes

- Updated dependencies [9e1dc23]
- Updated dependencies [3363813]
  - @openapi-generator-plus/handlebars-templates@1.7.0
  - @openapi-generator-plus/java-jaxrs-generator-common@2.9.0
  - @openapi-generator-plus/java-jaxrs-server-generator@2.4.0
  - @openapi-generator-plus/generator-common@1.5.0

## 2.4.4

### Patch Changes

- Updated dependencies [4b9c50f]
  - @openapi-generator-plus/handlebars-templates@1.6.0
  - @openapi-generator-plus/java-jaxrs-generator-common@2.8.2
  - @openapi-generator-plus/java-jaxrs-server-generator@2.3.3

## 2.4.3

### Patch Changes

- Updated dependencies [df4a78f]
  - @openapi-generator-plus/handlebars-templates@1.5.1
  - @openapi-generator-plus/java-jaxrs-generator-common@2.8.1
  - @openapi-generator-plus/java-jaxrs-server-generator@2.3.2

## 2.4.2

### Patch Changes

- 506c9be: Use pnpm 9 and workspace uris
- 2f86851: Update openapi-generator-plus upstream
- Updated dependencies [506c9be]
- Updated dependencies [18ff6da]
- Updated dependencies [a5c7d64]
- Updated dependencies [6d43eca]
- Updated dependencies [5790781]
- Updated dependencies [2f86851]
  - @openapi-generator-plus/handlebars-templates@1.5.0
  - @openapi-generator-plus/java-jaxrs-generator-common@2.8.0
  - @openapi-generator-plus/java-jaxrs-server-generator@2.3.1
  - @openapi-generator-plus/generator-common@1.4.1

## 2.4.1

### Patch Changes

- 822b2bba: Fix array responses

## 2.4.0

### Minor Changes

- 26c8e2bd: Fix handling of catch-all responses

### Patch Changes

- Updated dependencies [26c8e2bd]
  - @openapi-generator-plus/handlebars-templates@1.4.0
  - @openapi-generator-plus/java-jaxrs-generator-common@2.7.0
  - @openapi-generator-plus/java-jaxrs-server-generator@2.3.0
  - @openapi-generator-plus/generator-common@1.4.0

## 2.3.6

### Patch Changes

- bc8647d6: Update core
- Updated dependencies [a1322325]
- Updated dependencies [bc8647d6]
  - @openapi-generator-plus/java-jaxrs-generator-common@2.6.0
  - @openapi-generator-plus/handlebars-templates@1.3.5
  - @openapi-generator-plus/java-jaxrs-server-generator@2.2.11
  - @openapi-generator-plus/generator-common@1.3.9

## 2.3.5

### Patch Changes

- 9b87ba44: Update core
- Updated dependencies [9b87ba44]
  - @openapi-generator-plus/handlebars-templates@1.3.4
  - @openapi-generator-plus/java-jaxrs-generator-common@2.5.4
  - @openapi-generator-plus/java-jaxrs-server-generator@2.2.10
  - @openapi-generator-plus/generator-common@1.3.8

## 2.3.4

### Patch Changes

- cc2bb308: Update core types
- Updated dependencies [cc2bb308]
  - @openapi-generator-plus/handlebars-templates@1.3.3
  - @openapi-generator-plus/java-jaxrs-generator-common@2.5.3
  - @openapi-generator-plus/java-jaxrs-server-generator@2.2.9
  - @openapi-generator-plus/generator-common@1.3.7

## 2.3.3

### Patch Changes

- 81de680: Update to latest core types
- Updated dependencies [81de680]
  - @openapi-generator-plus/handlebars-templates@1.3.2
  - @openapi-generator-plus/java-jaxrs-generator-common@2.5.2
  - @openapi-generator-plus/java-jaxrs-server-generator@2.2.8
  - @openapi-generator-plus/generator-common@1.3.6

## 2.3.2

### Patch Changes

- d41da8d: Upgrade core types
- b6d16d9: Update dependencies
- Updated dependencies [d41da8d]
- Updated dependencies [b6d16d9]
- Updated dependencies [1f8b503]
  - @openapi-generator-plus/handlebars-templates@1.3.1
  - @openapi-generator-plus/java-jaxrs-generator-common@2.5.1
  - @openapi-generator-plus/java-jaxrs-server-generator@2.2.7
  - @openapi-generator-plus/generator-common@1.3.5

## 2.3.1

### Patch Changes

- Updated dependencies [50dd830]
  - @openapi-generator-plus/java-jaxrs-server-generator@2.2.6

## 2.3.0

### Minor Changes

- 8c9c533: Update third party dependencies

### Patch Changes

- Updated dependencies [59c2ca9]
- Updated dependencies [4979620]
- Updated dependencies [e45f689]
- Updated dependencies [1862f39]
- Updated dependencies [8c9c533]
  - @openapi-generator-plus/generator-common@1.3.4
  - @openapi-generator-plus/java-jaxrs-server-generator@2.2.5
  - @openapi-generator-plus/java-jaxrs-generator-common@2.5.0
  - @openapi-generator-plus/handlebars-templates@1.3.0

## 2.2.4

### Patch Changes

- Updated dependencies [b792e14]
- Updated dependencies [899a92d]
  - @openapi-generator-plus/java-jaxrs-server-generator@2.2.4
  - @openapi-generator-plus/java-jaxrs-generator-common@2.4.0

## 2.2.3

### Patch Changes

- Updated dependencies [03bf3e3]
  - @openapi-generator-plus/java-jaxrs-generator-common@2.3.1
  - @openapi-generator-plus/java-jaxrs-server-generator@2.2.3

## 2.2.2

### Patch Changes

- da518bb: Update core types
- Updated dependencies [da518bb]
- Updated dependencies [cd474f9]
  - @openapi-generator-plus/handlebars-templates@1.2.4
  - @openapi-generator-plus/java-jaxrs-generator-common@2.3.0
  - @openapi-generator-plus/java-jaxrs-server-generator@2.2.2
  - @openapi-generator-plus/generator-common@1.3.3

## 2.2.1

### Patch Changes

- Updated dependencies [4dff720]
  - @openapi-generator-plus/java-jaxrs-generator-common@2.2.1
  - @openapi-generator-plus/java-jaxrs-server-generator@2.2.1

## 2.2.0

### Minor Changes

- 2c194dd: Upgrade Jackson to 2.14.2

### Patch Changes

- Updated dependencies [2c194dd]
- Updated dependencies [93780ce]
- Updated dependencies [d64090b]
- Updated dependencies [8ec1f52]
  - @openapi-generator-plus/java-jaxrs-server-generator@2.2.0
  - @openapi-generator-plus/java-jaxrs-generator-common@2.2.0

## 2.1.4

### Patch Changes

- Updated dependencies [5601ab5]
  - @openapi-generator-plus/handlebars-templates@1.2.3
  - @openapi-generator-plus/java-jaxrs-generator-common@2.1.4
  - @openapi-generator-plus/java-jaxrs-server-generator@2.1.4

## 2.1.3

### Patch Changes

- 9732cd1: Update core to 2.3.0
- Updated dependencies [9732cd1]
  - @openapi-generator-plus/generator-common@1.3.2
  - @openapi-generator-plus/handlebars-templates@1.2.2
  - @openapi-generator-plus/java-jaxrs-generator-common@2.1.3
  - @openapi-generator-plus/java-jaxrs-server-generator@2.1.3

## 2.1.2

### Patch Changes

- Updated dependencies [d2d2faa]
  - @openapi-generator-plus/java-jaxrs-generator-common@2.1.2
  - @openapi-generator-plus/java-jaxrs-server-generator@2.1.2

## 2.1.1

### Patch Changes

- 691f556: Update core to 2.2.0
- Updated dependencies [691f556]
  - @openapi-generator-plus/generator-common@1.3.1
  - @openapi-generator-plus/handlebars-templates@1.2.1
  - @openapi-generator-plus/java-jaxrs-generator-common@2.1.1
  - @openapi-generator-plus/java-jaxrs-server-generator@2.1.1

## 2.1.0

### Minor Changes

- db48add: Upgrade core types to 2.1.0 to return the `initialValue` function removed incorrectly in 2.0.0

  _Note_ The major changes in 2.0.0 have been partially undone; required collections default to empty collections again.

### Patch Changes

- Updated dependencies [02405ff]
- Updated dependencies [db48add]
- Updated dependencies [02405ff]
  - @openapi-generator-plus/java-jaxrs-generator-common@2.1.0
  - @openapi-generator-plus/generator-common@1.3.0
  - @openapi-generator-plus/handlebars-templates@1.2.0
  - @openapi-generator-plus/java-jaxrs-server-generator@2.1.0

## 2.0.0

### Major Changes

- 19a8994: Update @openapi-generator-plus/core to 2.0.0

  _Note_ Please check the changelog for Java generators for breaking changes to the default values in generated model classes.

### Patch Changes

- Updated dependencies [19a8994]
- Updated dependencies [0664881]
- Updated dependencies [87bd6b5]
  - @openapi-generator-plus/java-jaxrs-generator-common@2.0.0
  - @openapi-generator-plus/java-jaxrs-server-generator@2.0.0
  - @openapi-generator-plus/generator-common@1.2.0
  - @openapi-generator-plus/handlebars-templates@1.1.4

## 1.1.1

### Patch Changes

- Updated dependencies [072fe50]
  - @openapi-generator-plus/handlebars-templates@1.1.3
  - @openapi-generator-plus/java-jaxrs-generator-common@1.3.1
  - @openapi-generator-plus/java-jaxrs-server-generator@1.1.1

## 1.1.0

### Minor Changes

- 7167f85: Add support for jakarta namespace using useJakarta config option

### Patch Changes

- df390c0: Upgrade CXF from 3.4.4 to 3.4.7
- Updated dependencies [7167f85]
  - @openapi-generator-plus/java-jaxrs-generator-common@1.3.0
  - @openapi-generator-plus/java-jaxrs-server-generator@1.1.0

## 1.0.2

### Patch Changes

- 4ea4845: Tidy dependencies on @openapi-generator-plus core modules
- Updated dependencies [4ea4845]
- Updated dependencies [cab735b]
  - @openapi-generator-plus/generator-common@1.1.2
  - @openapi-generator-plus/handlebars-templates@1.1.2
  - @openapi-generator-plus/java-jaxrs-generator-common@1.2.2
  - @openapi-generator-plus/java-jaxrs-server-generator@1.0.2

## 1.0.1

### Patch Changes

- Updated dependencies [94f164c]
  - @openapi-generator-plus/java-jaxrs-generator-common@1.2.1
  - @openapi-generator-plus/java-jaxrs-server-generator@1.0.1

## 1.0.0

### Major Changes

- 8717cfb: First major release

### Patch Changes

- Updated dependencies [63e4795]
- Updated dependencies [8717cfb]
  - @openapi-generator-plus/handlebars-templates@1.0.0
  - @openapi-generator-plus/java-jaxrs-generator-common@1.0.0
  - @openapi-generator-plus/java-jaxrs-server-generator@1.0.0

## 0.32.9

### Patch Changes

- Updated dependencies [7c0f5ec]
- Updated dependencies [b6297ef]
- Updated dependencies [efaea2a]
- Updated dependencies [1109255]
  - @openapi-generator-plus/java-jaxrs-server-generator@0.37.9
  - @openapi-generator-plus/java-jaxrs-generator-common@0.36.0
  - @openapi-generator-plus/handlebars-templates@0.27.1

## 0.32.8

### Patch Changes

- Updated dependencies [f99980e]
  - @openapi-generator-plus/java-jaxrs-generator-common@0.35.0
  - @openapi-generator-plus/java-jaxrs-server-generator@0.37.8

## 0.32.7

### Patch Changes

- Updated dependencies [23171d5]
  - @openapi-generator-plus/handlebars-templates@0.27.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.34.1
  - @openapi-generator-plus/java-jaxrs-server-generator@0.37.7

## 0.32.6

### Patch Changes

- Updated dependencies [8558822]
- Updated dependencies [3592e5a]
- Updated dependencies [0cc86ee]
  - @openapi-generator-plus/java-jaxrs-generator-common@0.34.0
  - @openapi-generator-plus/java-jaxrs-server-generator@0.37.6

## 0.32.5

### Patch Changes

- 2e840bb: Standardise on OpenAPI Generator Plus instead of OpenAPI Generator+
- Updated dependencies [2e840bb]
  - @openapi-generator-plus/java-jaxrs-generator-common@0.33.5
  - @openapi-generator-plus/java-jaxrs-server-generator@0.37.5

## 0.32.4

### Patch Changes

- 28e4e3b: Standardise terminology from generator module to generator template
- Updated dependencies [28e4e3b]
  - @openapi-generator-plus/java-jaxrs-generator-common@0.33.4
  - @openapi-generator-plus/java-jaxrs-server-generator@0.37.4

## 0.32.3

### Patch Changes

- b45576a: Update package.json metadata to include better homepage URLs
- Updated dependencies [b45576a]
  - @openapi-generator-plus/handlebars-templates@0.26.1
  - @openapi-generator-plus/java-jaxrs-generator-common@0.33.3
  - @openapi-generator-plus/java-jaxrs-server-generator@0.37.3

## 0.32.2

### Patch Changes

- Updated dependencies [fc32aaf]
- Updated dependencies [630ba24]
- Updated dependencies [25a8ab6]
- Updated dependencies [0cfd306]
  - @openapi-generator-plus/java-jaxrs-generator-common@0.33.2
  - @openapi-generator-plus/handlebars-templates@0.26.0
  - @openapi-generator-plus/java-jaxrs-server-generator@0.37.2

## 0.32.1

### Patch Changes

- Updated dependencies [e72fec6]
- Updated dependencies [9afa386]
- Updated dependencies [ad19364]
- Updated dependencies [a2ae651]
  - @openapi-generator-plus/handlebars-templates@0.25.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.33.1
  - @openapi-generator-plus/java-jaxrs-server-generator@0.37.1

## 0.32.0

### Minor Changes

- 10aeb32: Fixes for CodegenRequestBody.nativeType changing to nullable

### Patch Changes

- Updated dependencies [ff4ee4f]
- Updated dependencies [10aeb32]
- Updated dependencies [9c992d5]
- Updated dependencies [11b32c0]
  - @openapi-generator-plus/handlebars-templates@0.24.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.33.0
  - @openapi-generator-plus/java-jaxrs-server-generator@0.37.0

## 0.31.6

### Patch Changes

- Updated dependencies [26e7810]
- Updated dependencies [135a732]
  - @openapi-generator-plus/handlebars-templates@0.23.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.32.0
  - @openapi-generator-plus/java-jaxrs-server-generator@0.36.0

## 0.31.5

### Patch Changes

- Updated dependencies [fa0f593]
  - @openapi-generator-plus/handlebars-templates@0.22.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.31.2
  - @openapi-generator-plus/java-jaxrs-server-generator@0.35.2

## 0.31.4

### Patch Changes

- Updated dependencies [b5ad150]
  - @openapi-generator-plus/handlebars-templates@0.21.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.31.1
  - @openapi-generator-plus/java-jaxrs-server-generator@0.35.1

## 0.31.3

### Patch Changes

- Updated dependencies [6c1300d]
- Updated dependencies [6c1300d]
  - @openapi-generator-plus/handlebars-templates@0.20.1
  - @openapi-generator-plus/java-jaxrs-generator-common@0.31.0
  - @openapi-generator-plus/java-jaxrs-server-generator@0.35.0

## 0.31.2

### Patch Changes

- Updated dependencies [b9878c8]
- Updated dependencies [742a47d]
  - @openapi-generator-plus/java-jaxrs-generator-common@0.30.0
  - @openapi-generator-plus/java-jaxrs-server-generator@0.34.0

## 0.31.1

### Patch Changes

- Updated dependencies [6f81fa5]
- Updated dependencies [c34292b]
  - @openapi-generator-plus/handlebars-templates@0.20.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.29.1
  - @openapi-generator-plus/java-jaxrs-server-generator@0.33.3

## 0.31.0

### Minor Changes

- 1fab3d1: Upgrade CXF from 3.3.5 to 3.4.4

### Patch Changes

- 4395d78: Fix discovery of API implementation classes in generated tests
- 29040b5: Upgrade junit-jupiter from 5.5.2 to 5.7.2 and maven-surefire-plugin to from 3.0.0M4 to 3.0.0M5
- Updated dependencies [48c6e39]
- Updated dependencies [cc30b0d]
  - @openapi-generator-plus/java-jaxrs-generator-common@0.29.0
  - @openapi-generator-plus/handlebars-templates@0.19.1
  - @openapi-generator-plus/java-jaxrs-server-generator@0.33.2

## 0.30.3

### Patch Changes

- Updated dependencies [7a86b15]
- Updated dependencies [ee03854]
  - @openapi-generator-plus/handlebars-templates@0.19.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.28.1
  - @openapi-generator-plus/java-jaxrs-server-generator@0.33.1

## 0.30.2

### Patch Changes

- Updated dependencies [9f6ef06]
  - @openapi-generator-plus/java-jaxrs-server-generator@0.33.0

## 0.30.1

### Patch Changes

- Updated dependencies [a84fd09]
- Updated dependencies [dcd7e17]
- Updated dependencies [04d59a7]
- Updated dependencies [60f75a9]
- Updated dependencies [8ec0d91]
  - @openapi-generator-plus/handlebars-templates@0.18.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.28.0
  - @openapi-generator-plus/java-jaxrs-server-generator@0.32.0

## 0.30.0

### Minor Changes

- 86c4e5d: Support the allOf, anyOf, oneOf handling changes in core.

### Patch Changes

- 05d3c03: Changed from lerna to pnpm for monorepo management, and changesets for releases and versioning
- Updated dependencies [05d3c03]
- Updated dependencies [86c4e5d]
  - @openapi-generator-plus/handlebars-templates@0.17.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.27.0
  - @openapi-generator-plus/java-jaxrs-server-generator@0.31.0
