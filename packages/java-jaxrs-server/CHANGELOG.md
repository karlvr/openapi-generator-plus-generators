# @openapi-generator-plus/java-jaxrs-server-generator

## 5.2.0

### Minor Changes

- cca8c78: Join and split the items of delimited, header and path array parameters
  
  An array parameter with the `pipeDelimited` or `spaceDelimited` style, or a header or path array parameter, has all its items in one value. Header and path parameters use this encoding by default. The Java generators declared these parameters as a plain `List` or `Set`, so a client did not join the items, and a server did not split the value. Arrays of strings could work around this by joining and splitting the items in the application. Arrays of numbers and other types did not work.
  
  These parameters now have the `NoExplodeList` or `NoExplodeSet` type, like a `form` parameter that does not explode. A parameter whose delimiter is not a comma also has the new `Delimiter` annotation, such as `@Delimiter("|")`. The JAX-RS `NoExplodeCollectionParamConverterProvider` and the Retrofit `ApiConverterFactory` join and split the items with that delimiter.
  
  This fix changes the type of these parameters in the generated API. If your spec has one of these parameters, update the code that passes or reads it to use `NoExplodeList` or `NoExplodeSet`, for example `new NoExplodeList<>(Arrays.asList(1, 2))` in a client, and `params.getIds().getContents()` in a server. Remove any workaround that joins or splits the items.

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
- Updated dependencies [cca8c78]
- Updated dependencies [1e21584]
- Updated dependencies [1ed7d2a]
- Updated dependencies [137cba8]
- Updated dependencies [6108abb]
- Updated dependencies [50bd69b]
  - @openapi-generator-plus/java-jaxrs-generator-common@4.4.0

## 5.1.2

### Patch Changes

- Updated dependencies [ac81903]
  - @openapi-generator-plus/template-utils@0.6.0
  - @openapi-generator-plus/java-jaxrs-generator-common@4.3.1

## 5.1.1

### Patch Changes

- aba88a8: Compile an API whose descriptions contain `*/`
  
  A description, summary, title or URL from the API, such as `src/**/*.ts`, can contain `*/`. The
  generators copied that text into a documentation comment, so the comment ended early and the
  generated code did not compile. The generators now write `*&#47;` in its place. Javadoc and JSDoc
  render it as `*/`.
  
  Java also translates a Unicode escape, such as `\u002a`, before it finds the comments. So a
  description that contains `\u002a/` ended a Javadoc comment, and one that contains `C:\users` was
  an illegal Unicode escape. The Java generators now write the `\` of each `\u` in a comment as
  `&#92;`.
  
  `docComment` and `inlineDocComment` in `template-utils` make a documentation comment from its text,
  and escape the text. `javadoc` and `inlineJavadoc` in `java-jaxrs-generator-common` also escape the
  Unicode escapes for Java.
  
  Each line inside a generated documentation comment now starts with ` *`. Before, the continuation
  lines of a Java property description started with two spaces, and the continuation lines of a
  multi-line API title or description in the TypeScript file header did not have the ` * ` prefix.
- Updated dependencies [aba88a8]
  - @openapi-generator-plus/template-utils@0.5.0
  - @openapi-generator-plus/java-jaxrs-generator-common@4.3.0

## 5.1.0

### Minor Changes

- e382cf3: Require Node 22 or later
  
  Each package now declares `"engines": { "node": ">=22" }`. Node 18 and Node 20 have reached
  end-of-life, and CI no longer tests them.

### Patch Changes

- Updated dependencies [e382cf3]
  - @openapi-generator-plus/generator-common@1.10.0
  - @openapi-generator-plus/java-jaxrs-generator-common@4.2.0
  - @openapi-generator-plus/java-like-generator-helper@2.7.0
  - @openapi-generator-plus/template-utils@0.4.0

## 5.0.2

### Patch Changes

- 450a7d8: Compile an operation whose `default` response has no content
  
  The TypeScript client named the interface for such a response differently in the response union and
  in its declaration, and typed its status as `default`. It now uses one name in both places, and the
  status of a catch-all response is a `number`.
  
  The Java server sent `Response.status(default)` when the success response was the `default`
  response. It now sends 200, because a catch-all response documents no status code.

## 5.0.1

### Patch Changes

- Updated dependencies [3e1cf09]
  - @openapi-generator-plus/generator-common@1.9.1
  - @openapi-generator-plus/java-jaxrs-generator-common@4.1.1
  - @openapi-generator-plus/java-like-generator-helper@2.6.9
  - @openapi-generator-plus/template-utils@0.3.1

## 5.0.0

### Major Changes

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

- 446f067: Improve the documentation of the `constantStyle` config option. The documentation now shows the
  result of each style, and explains where the generator uses constant names.
- 49eb21e: Let the generated JAX-RS server project compile.

  Two faults stopped it. The generated `Abstract<Invoker>` built each endpoint from
  `<apiPackage>.<Name>ApiImpl`, but the implementation goes in `apiImplPackage`, which is a
  different package by default. And the `pom.xml` declared neither `javax.annotation-api` nor
  `jaxb-api`, which the generated code needs since Java 11 removed both from the JDK.

  Neither showed up before, because the suite rendered the templates without compiling them.
  It now compiles a generated project, in both the javax and the jakarta variant.

  The CXF server generators were unaffected. Their own `inject` hook injects the interface, so
  neither named the implementation class.

- Updated dependencies [446f067]
- Updated dependencies [189ecc2]
- Updated dependencies [850cbdc]
- Updated dependencies [c438203]
- Updated dependencies [fe2deb5]
- Updated dependencies [ca8ee30]
- Updated dependencies [f4e0291]
- Updated dependencies [f067660]
- Updated dependencies [6cabb5d]
- Updated dependencies [f0d2fd9]
  - @openapi-generator-plus/java-like-generator-helper@2.6.8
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

### Patch Changes

- Updated dependencies [ea76fa7]
- Updated dependencies
  - @openapi-generator-plus/generator-common@1.8.1
  - @openapi-generator-plus/template-utils@0.2.0
  - @openapi-generator-plus/java-jaxrs-generator-common@4.0.0
  - @openapi-generator-plus/java-like-generator-helper@2.6.7

## 3.12.4

### Patch Changes

- Updated dependencies [429cf24]
  - @openapi-generator-plus/generator-common@1.8.0
  - @openapi-generator-plus/handlebars-templates@1.12.2
  - @openapi-generator-plus/java-jaxrs-generator-common@3.13.2
  - @openapi-generator-plus/java-like-generator-helper@2.6.6

## 3.12.3

### Patch Changes

- Updated dependencies [8fd8e7c]
  - @openapi-generator-plus/generator-common@1.7.5
  - @openapi-generator-plus/handlebars-templates@1.12.1
  - @openapi-generator-plus/java-jaxrs-generator-common@3.13.1
  - @openapi-generator-plus/java-like-generator-helper@2.6.5

## 3.12.2

### Patch Changes

- Updated dependencies [2756cb1]
- Updated dependencies [79a76ed]
- Updated dependencies [c9a78e6]
- Updated dependencies [68c0def]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.13.0
  - @openapi-generator-plus/handlebars-templates@1.12.0

## 3.12.1

### Patch Changes

- 2379096: Remove extraneous whitespace from the end of apiImpl

## 3.12.0

### Minor Changes

- b488bea: Add support for response headers
- 453e015: Remove `ResponseBuilder` parameter from service methods with no return type

  We now have support for response headers so there is no longer any reason to have the `ResponseBuilder` parameter (not that it really made sense in the first place except as a workaround for responses the generator didn't support).

### Patch Changes

- 6b6eaa4: Upgrade Lombok to 1.18.46 in generated pom.xml
- Updated dependencies [337b525]
  - @openapi-generator-plus/generator-common@1.7.4
  - @openapi-generator-plus/handlebars-templates@1.11.6
  - @openapi-generator-plus/java-jaxrs-generator-common@3.12.2
  - @openapi-generator-plus/java-like-generator-helper@2.6.4

## 3.11.1

### Patch Changes

- Updated dependencies [d18497f]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.12.1

## 3.11.0

### Minor Changes

- Updated dependencies [4899c47]
- Updated dependencies [a614773]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.12.0

## 3.10.0

### Minor Changes

- 67e3914: Add documentation to generated API service exceptions.

## 3.9.1

### Patch Changes

- 1b10743: Suppress deprecation warnings on apiImpl methods that call deprecated methods
- b9df74f: Fully qualify @Override annotations
- 6b4551b: Add @Override annotation to apiImpl methods
- Updated dependencies [3c820a5]
- Updated dependencies [b9df74f]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.11.1

## 3.9.0

### Minor Changes

- cc6d41d: Add support for form-style parameters using explode === false

### Patch Changes

- c46a686: Update core for inclusion of parameter encoding in native type functions
- d59c6fd: Update core
- Updated dependencies [c46a686]
- Updated dependencies [cc6d41d]
- Updated dependencies [d59c6fd]
  - @openapi-generator-plus/handlebars-templates@1.11.5
  - @openapi-generator-plus/java-jaxrs-generator-common@3.11.0
  - @openapi-generator-plus/generator-common@1.7.3
  - @openapi-generator-plus/java-like-generator-helper@2.6.3

## 3.8.5

### Patch Changes

- 2ac8a50: Update dependencies including core
- Updated dependencies [564a1d4]
- Updated dependencies [2ac8a50]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.10.0
  - @openapi-generator-plus/handlebars-templates@1.11.4
  - @openapi-generator-plus/generator-common@1.7.2
  - @openapi-generator-plus/java-like-generator-helper@2.6.2

## 3.8.4

### Patch Changes

- Updated dependencies [48928f9]
- Updated dependencies [ef18d4f]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.9.1

## 3.8.3

### Patch Changes

- 0be9479: Upgrade Lombok and Maven configuration to support compiling with JDK >= 23
- Updated dependencies [6576047]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.9.0

## 3.8.2

### Patch Changes

- Updated dependencies [0ff9129]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.8.2

## 3.8.1

### Patch Changes

- 135dbe9: Restore empty @Path annotation on JAX-RS api interface as CXF uses that annotation to detect resource / service classes
- 6cb35e4: Allow apiProviderPackage to be explicitly set to null to skip generation

## 3.8.0

### Minor Changes

- e136ae3: Explicitly set the content type of responses.

## 3.7.1

### Patch Changes

- 95fbe0c: Fixes for operations with primitive return types
- Updated dependencies [09db6b3]
  - @openapi-generator-plus/handlebars-templates@1.11.3
  - @openapi-generator-plus/java-like-generator-helper@2.6.1
  - @openapi-generator-plus/java-jaxrs-generator-common@3.8.1

## 3.7.0

### Minor Changes

- 34f9531: Add multipart support for server

### Patch Changes

- Updated dependencies [c8cea0e]
- Updated dependencies [34f9531]
  - @openapi-generator-plus/handlebars-templates@1.11.2
  - @openapi-generator-plus/java-jaxrs-generator-common@3.8.0

## 3.6.0

### Minor Changes

- 58ccf51: Overlapping paths on operation groups don't work in Java

### Patch Changes

- 4b1a63c: Fix HTML encoding in generated response exception parameters
- Updated dependencies [58ccf51]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.7.0

## 3.5.2

### Patch Changes

- Updated dependencies [d39391e]
- Updated dependencies [14579f3]
- Updated dependencies [1b74cc4]
- Updated dependencies [cb8a924]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.6.0

## 3.5.1

### Patch Changes

- Updated dependencies [a4160fc]
- Updated dependencies [4504739]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.5.1

## 3.5.0

### Minor Changes

- 366ada5: Add `enumMemberStyle` option with new `preserve` option

  The actual naming of the enum members can be really important. We default to the old behaviour, which is to name the enum members according
  to the preferred constant style of the language being generated, but we now add an option to try to preserve the enum member names from the
  API spec. Preserving is important if you use the enum member names in code such as by serializing them or matching them by their string names,
  e.g. Java's `EnumType.valueOf(String)`.

### Patch Changes

- 601553e: Update core
- Updated dependencies [366ada5]
- Updated dependencies [601553e]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.5.0
  - @openapi-generator-plus/java-like-generator-helper@2.6.0
  - @openapi-generator-plus/handlebars-templates@1.11.1
  - @openapi-generator-plus/generator-common@1.7.1

## 3.4.1

### Patch Changes

- Updated dependencies [1b09e3f]
- Updated dependencies [8c59015]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.4.0
  - @openapi-generator-plus/handlebars-templates@1.11.0

## 3.4.0

### Minor Changes

- 004a933: Add more API metadata annotations

### Patch Changes

- Updated dependencies [004a933]
- Updated dependencies [8b4824a]
- Updated dependencies [9479c07]
- Updated dependencies [5fa5e01]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.3.0
  - @openapi-generator-plus/handlebars-templates@1.10.0

## 3.3.0

### Minor Changes

- 4d13640: Make AbstractApiJaxbJsonProvider more customisable in code.

  Rather than relying on replacing a Handlebars frag.

## 3.2.0

### Minor Changes

- 1906f7d: Generate ApiJaxbJsonProvider as an abstract class so users can modify the implementation without it being overwritten
- 6a86174: Allow setting the invoker application name
- 25a6066: Move explicit configuration of JAX-RS application into java-jaxrs-server package
- 0cddbff: Generate JAX-RS application as an abstract class so we can always overwrite the code and include all API endpoints.
- 382b02c: Bump core version and now explicitly depend upon core

### Patch Changes

- Updated dependencies [28ef5ff]
- Updated dependencies [0cddbff]
- Updated dependencies [382b02c]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.2.0
  - @openapi-generator-plus/handlebars-templates@1.9.0
  - @openapi-generator-plus/generator-common@1.7.0
  - @openapi-generator-plus/java-like-generator-helper@2.5.0

## 3.1.0

### Minor Changes

- 11ddeec: Change RestApplication / invoker to explicitly initialize the JAX-RS application

  This is to improve security and sureity of your JAX-RS application so you know exactly which
  endpoints and providers are in play, rather than using automatic discovery.

- 4012bea: Give the invoker template access to the API groups

### Patch Changes

- 00bd0e7: Move invoker.hbs template from common to server
- Updated dependencies [1db8278]
- Updated dependencies [c9a6f07]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.1.0

## 3.0.1

### Patch Changes

- Updated dependencies [2685ee7]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.0.1
  - @openapi-generator-plus/generator-common@1.6.1
  - @openapi-generator-plus/handlebars-templates@1.8.1
  - @openapi-generator-plus/java-like-generator-helper@2.4.1

## 3.0.0

### Major Changes

- d9caaab: Add parameter classes for operations with multiple parameters instead of having lots of method arguments

### Minor Changes

- 3436fa2: Add config options to control the output path for API interfaces vs implementation
- 0758c0a: Add operation group tags
- f9ba44d: Add useLombok option for models
- 2bc3447: Add more metadata annotations to enums and improve `@Schema` annotations on models
- 5b78af2: Upgrade core
- 1e8f5da: Move cleaning of *Api.java and *ApiImpl.java to the package that creates those files
- fbfc66c: Option to skip generating apiServiceImpl classes

### Patch Changes

- Updated dependencies [3436fa2]
- Updated dependencies [54a632c]
- Updated dependencies [bb413b5]
- Updated dependencies [2515300]
- Updated dependencies [e52907f]
- Updated dependencies [f5080b5]
- Updated dependencies [dfae89b]
- Updated dependencies [50f5d88]
- Updated dependencies [054c84f]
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
- Updated dependencies [1fb923c]
  - @openapi-generator-plus/java-jaxrs-generator-common@3.0.0
  - @openapi-generator-plus/handlebars-templates@1.8.0
  - @openapi-generator-plus/java-like-generator-helper@2.4.0
  - @openapi-generator-plus/generator-common@1.6.0

## 2.4.0

### Minor Changes

- 9e1dc23: Update upstream

### Patch Changes

- Updated dependencies [9e1dc23]
- Updated dependencies [3363813]
  - @openapi-generator-plus/handlebars-templates@1.7.0
  - @openapi-generator-plus/java-jaxrs-generator-common@2.9.0
  - @openapi-generator-plus/generator-common@1.5.0
  - @openapi-generator-plus/java-like-generator-helper@2.3.0

## 2.3.3

### Patch Changes

- Updated dependencies [4b9c50f]
  - @openapi-generator-plus/handlebars-templates@1.6.0
  - @openapi-generator-plus/java-jaxrs-generator-common@2.8.2

## 2.3.2

### Patch Changes

- Updated dependencies [df4a78f]
  - @openapi-generator-plus/handlebars-templates@1.5.1
  - @openapi-generator-plus/java-jaxrs-generator-common@2.8.1

## 2.3.1

### Patch Changes

- 506c9be: Use pnpm 9 and workspace uris
- 2f86851: Update openapi-generator-plus upstream
- Updated dependencies [506c9be]
- Updated dependencies [18ff6da]
- Updated dependencies [5c51b1d]
- Updated dependencies [a5c7d64]
- Updated dependencies [6d43eca]
- Updated dependencies [5790781]
- Updated dependencies [2f86851]
  - @openapi-generator-plus/handlebars-templates@1.5.0
  - @openapi-generator-plus/java-jaxrs-generator-common@2.8.0
  - @openapi-generator-plus/java-like-generator-helper@2.2.1
  - @openapi-generator-plus/generator-common@1.4.1

## 2.3.0

### Minor Changes

- 26c8e2bd: Fix handling of catch-all responses

### Patch Changes

- Updated dependencies [26c8e2bd]
  - @openapi-generator-plus/handlebars-templates@1.4.0
  - @openapi-generator-plus/java-jaxrs-generator-common@2.7.0
  - @openapi-generator-plus/generator-common@1.4.0
  - @openapi-generator-plus/java-like-generator-helper@2.2.0

## 2.2.11

### Patch Changes

- bc8647d6: Update core
- Updated dependencies [a1322325]
- Updated dependencies [bc8647d6]
  - @openapi-generator-plus/java-jaxrs-generator-common@2.6.0
  - @openapi-generator-plus/handlebars-templates@1.3.5
  - @openapi-generator-plus/generator-common@1.3.9
  - @openapi-generator-plus/java-like-generator-helper@2.1.10

## 2.2.10

### Patch Changes

- 9b87ba44: Update core
- Updated dependencies [9b87ba44]
  - @openapi-generator-plus/handlebars-templates@1.3.4
  - @openapi-generator-plus/java-jaxrs-generator-common@2.5.4
  - @openapi-generator-plus/generator-common@1.3.8
  - @openapi-generator-plus/java-like-generator-helper@2.1.9

## 2.2.9

### Patch Changes

- cc2bb308: Update core types
- Updated dependencies [cc2bb308]
  - @openapi-generator-plus/handlebars-templates@1.3.3
  - @openapi-generator-plus/java-jaxrs-generator-common@2.5.3
  - @openapi-generator-plus/generator-common@1.3.7
  - @openapi-generator-plus/java-like-generator-helper@2.1.8

## 2.2.8

### Patch Changes

- 81de680: Update to latest core types
- Updated dependencies [81de680]
  - @openapi-generator-plus/handlebars-templates@1.3.2
  - @openapi-generator-plus/java-jaxrs-generator-common@2.5.2
  - @openapi-generator-plus/generator-common@1.3.6
  - @openapi-generator-plus/java-like-generator-helper@2.1.7

## 2.2.7

### Patch Changes

- d41da8d: Upgrade core types
- b6d16d9: Update dependencies
- Updated dependencies [d41da8d]
- Updated dependencies [b6d16d9]
- Updated dependencies [1f8b503]
  - @openapi-generator-plus/handlebars-templates@1.3.1
  - @openapi-generator-plus/java-jaxrs-generator-common@2.5.1
  - @openapi-generator-plus/generator-common@1.3.5
  - @openapi-generator-plus/java-like-generator-helper@2.1.6

## 2.2.6

### Patch Changes

- 50dd830: Bump to fix broken archive

## 2.2.5

### Patch Changes

- 4979620: Fix javax reference in JavaDoc when using jakarta
- e45f689: Use preferred cache control from string method. Will prevent deprecated warnings for those using jakarta.
- Updated dependencies [59c2ca9]
- Updated dependencies [1862f39]
- Updated dependencies [8c9c533]
  - @openapi-generator-plus/generator-common@1.3.4
  - @openapi-generator-plus/java-jaxrs-generator-common@2.5.0
  - @openapi-generator-plus/handlebars-templates@1.3.0
  - @openapi-generator-plus/java-like-generator-helper@2.1.5

## 2.2.4

### Patch Changes

- b792e14: Remove superfluous JAX-RS annotations from the API implementation
- Updated dependencies [899a92d]
  - @openapi-generator-plus/java-jaxrs-generator-common@2.4.0

## 2.2.3

### Patch Changes

- Updated dependencies [03bf3e3]
  - @openapi-generator-plus/java-jaxrs-generator-common@2.3.1

## 2.2.2

### Patch Changes

- da518bb: Update core types
- Updated dependencies [da518bb]
- Updated dependencies [cd474f9]
  - @openapi-generator-plus/handlebars-templates@1.2.4
  - @openapi-generator-plus/java-jaxrs-generator-common@2.3.0
  - @openapi-generator-plus/generator-common@1.3.3
  - @openapi-generator-plus/java-like-generator-helper@2.1.4

## 2.2.1

### Patch Changes

- Updated dependencies [4dff720]
  - @openapi-generator-plus/java-jaxrs-generator-common@2.2.1

## 2.2.0

### Minor Changes

- 2c194dd: Upgrade Jackson to 2.14.2

### Patch Changes

- Updated dependencies [93780ce]
- Updated dependencies [d64090b]
- Updated dependencies [8ec1f52]
  - @openapi-generator-plus/java-jaxrs-generator-common@2.2.0

## 2.1.4

### Patch Changes

- Updated dependencies [5601ab5]
  - @openapi-generator-plus/handlebars-templates@1.2.3
  - @openapi-generator-plus/java-like-generator-helper@2.1.3
  - @openapi-generator-plus/java-jaxrs-generator-common@2.1.4

## 2.1.3

### Patch Changes

- 9732cd1: Update core to 2.3.0
- Updated dependencies [9732cd1]
  - @openapi-generator-plus/generator-common@1.3.2
  - @openapi-generator-plus/handlebars-templates@1.2.2
  - @openapi-generator-plus/java-jaxrs-generator-common@2.1.3
  - @openapi-generator-plus/java-like-generator-helper@2.1.2

## 2.1.2

### Patch Changes

- Updated dependencies [d2d2faa]
  - @openapi-generator-plus/java-jaxrs-generator-common@2.1.2

## 2.1.1

### Patch Changes

- 691f556: Update core to 2.2.0
- Updated dependencies [691f556]
  - @openapi-generator-plus/generator-common@1.3.1
  - @openapi-generator-plus/handlebars-templates@1.2.1
  - @openapi-generator-plus/java-jaxrs-generator-common@2.1.1
  - @openapi-generator-plus/java-like-generator-helper@2.1.1

## 2.1.0

### Minor Changes

- db48add: Upgrade core types to 2.1.0 to return the `initialValue` function removed incorrectly in 2.0.0

### Patch Changes

- Updated dependencies [02405ff]
- Updated dependencies [db48add]
- Updated dependencies [02405ff]
  - @openapi-generator-plus/java-jaxrs-generator-common@2.1.0
  - @openapi-generator-plus/generator-common@1.3.0
  - @openapi-generator-plus/handlebars-templates@1.2.0
  - @openapi-generator-plus/java-like-generator-helper@2.1.0

## 2.0.0

### Major Changes

- 19a8994: Update @openapi-generator-plus/core to 2.0.0

  _Note_ Please check the changelog for Java generators for breaking changes to the default values in generated model classes.

### Patch Changes

- Updated dependencies [19a8994]
- Updated dependencies [0664881]
- Updated dependencies [87bd6b5]
  - @openapi-generator-plus/java-jaxrs-generator-common@2.0.0
  - @openapi-generator-plus/java-like-generator-helper@2.0.0
  - @openapi-generator-plus/generator-common@1.2.0
  - @openapi-generator-plus/handlebars-templates@1.1.4

## 1.1.1

### Patch Changes

- Updated dependencies [072fe50]
  - @openapi-generator-plus/handlebars-templates@1.1.3
  - @openapi-generator-plus/java-jaxrs-generator-common@1.3.1

## 1.1.0

### Minor Changes

- 7167f85: Add support for jakarta namespace using useJakarta config option

### Patch Changes

- Updated dependencies [7167f85]
  - @openapi-generator-plus/java-jaxrs-generator-common@1.3.0

## 1.0.2

### Patch Changes

- 4ea4845: Tidy dependencies on @openapi-generator-plus core modules
- Updated dependencies [4ea4845]
- Updated dependencies [cab735b]
  - @openapi-generator-plus/generator-common@1.1.2
  - @openapi-generator-plus/handlebars-templates@1.1.2
  - @openapi-generator-plus/java-jaxrs-generator-common@1.2.2
  - @openapi-generator-plus/java-like-generator-helper@1.0.1

## 1.0.1

### Patch Changes

- Updated dependencies [94f164c]
  - @openapi-generator-plus/java-jaxrs-generator-common@1.2.1

## 1.0.0

### Major Changes

- 8717cfb: First major release

### Patch Changes

- Updated dependencies [63e4795]
- Updated dependencies [8717cfb]
  - @openapi-generator-plus/generator-common@1.0.0
  - @openapi-generator-plus/handlebars-templates@1.0.0
  - @openapi-generator-plus/java-jaxrs-generator-common@1.0.0
  - @openapi-generator-plus/java-like-generator-helper@1.0.0

## 0.37.9

### Patch Changes

- 7c0f5ec: Fix ability to explicitly set some config options to null
- Updated dependencies [b6297ef]
- Updated dependencies [a16fa0b]
- Updated dependencies [efaea2a]
- Updated dependencies [1109255]
  - @openapi-generator-plus/java-jaxrs-generator-common@0.36.0
  - @openapi-generator-plus/generator-common@0.26.0
  - @openapi-generator-plus/handlebars-templates@0.27.1
  - @openapi-generator-plus/java-like-generator-helper@0.16.4

## 0.37.8

### Patch Changes

- Updated dependencies [f99980e]
  - @openapi-generator-plus/java-jaxrs-generator-common@0.35.0

## 0.37.7

### Patch Changes

- Updated dependencies [23171d5]
  - @openapi-generator-plus/handlebars-templates@0.27.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.34.1

## 0.37.6

### Patch Changes

- 8558822: Add a config option for the binary data representation to use
- Updated dependencies [8558822]
- Updated dependencies [3592e5a]
- Updated dependencies [0cc86ee]
  - @openapi-generator-plus/java-jaxrs-generator-common@0.34.0

## 0.37.5

### Patch Changes

- 2e840bb: Standardise on OpenAPI Generator Plus instead of OpenAPI Generator+
- Updated dependencies [2e840bb]
  - @openapi-generator-plus/java-jaxrs-generator-common@0.33.5

## 0.37.4

### Patch Changes

- 28e4e3b: Standardise terminology from generator module to generator template
- Updated dependencies [28e4e3b]
  - @openapi-generator-plus/java-jaxrs-generator-common@0.33.4

## 0.37.3

### Patch Changes

- b45576a: Update package.json metadata to include better homepage URLs
- Updated dependencies [51206bb]
- Updated dependencies [b45576a]
  - @openapi-generator-plus/generator-common@0.25.1
  - @openapi-generator-plus/handlebars-templates@0.26.1
  - @openapi-generator-plus/java-jaxrs-generator-common@0.33.3
  - @openapi-generator-plus/java-like-generator-helper@0.16.3

## 0.37.2

### Patch Changes

- Updated dependencies [fc32aaf]
- Updated dependencies [630ba24]
- Updated dependencies [e74d3ef]
- Updated dependencies [25a8ab6]
- Updated dependencies [0cfd306]
  - @openapi-generator-plus/java-jaxrs-generator-common@0.33.2
  - @openapi-generator-plus/handlebars-templates@0.26.0
  - @openapi-generator-plus/generator-common@0.25.0
  - @openapi-generator-plus/java-like-generator-helper@0.16.2

## 0.37.1

### Patch Changes

- Updated dependencies [e72fec6]
- Updated dependencies [9afa386]
- Updated dependencies [ad19364]
- Updated dependencies [a2ae651]
  - @openapi-generator-plus/handlebars-templates@0.25.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.33.1
  - @openapi-generator-plus/generator-common@0.24.0
  - @openapi-generator-plus/java-like-generator-helper@0.16.1

## 0.37.0

### Minor Changes

- 10aeb32: Fixes for CodegenRequestBody.nativeType changing to nullable
- 9c992d5: Fixes for CodegenConfig changing to having unknown values

### Patch Changes

- Updated dependencies [60ef5fe]
- Updated dependencies [ff4ee4f]
- Updated dependencies [20967c4]
- Updated dependencies [2f5e239]
- Updated dependencies [10aeb32]
- Updated dependencies [9c992d5]
- Updated dependencies [11b32c0]
  - @openapi-generator-plus/java-like-generator-helper@0.16.0
  - @openapi-generator-plus/handlebars-templates@0.24.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.33.0
  - @openapi-generator-plus/generator-common@0.23.0

## 0.36.0

### Minor Changes

- 135a732: Update for core discriminator changes and additional generator options

### Patch Changes

- Updated dependencies [26e7810]
- Updated dependencies [d4e4122]
- Updated dependencies [135a732]
- Updated dependencies [24823f9]
  - @openapi-generator-plus/handlebars-templates@0.23.0
  - @openapi-generator-plus/java-like-generator-helper@0.15.7
  - @openapi-generator-plus/generator-common@0.22.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.32.0

## 0.35.2

### Patch Changes

- Updated dependencies [fa0f593]
  - @openapi-generator-plus/generator-common@0.21.0
  - @openapi-generator-plus/handlebars-templates@0.22.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.31.2
  - @openapi-generator-plus/java-like-generator-helper@0.15.6

## 0.35.1

### Patch Changes

- Updated dependencies [b5ad150]
  - @openapi-generator-plus/generator-common@0.20.0
  - @openapi-generator-plus/handlebars-templates@0.21.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.31.1
  - @openapi-generator-plus/java-like-generator-helper@0.15.5

## 0.35.0

### Minor Changes

- 6c1300d: Validation enhanced to support asymmetric validation for when a readOnly or writeOnly is present

### Patch Changes

- Updated dependencies [6c1300d]
- Updated dependencies [6c1300d]
  - @openapi-generator-plus/handlebars-templates@0.20.1
  - @openapi-generator-plus/java-jaxrs-generator-common@0.31.0

## 0.34.0

### Minor Changes

- b9878c8: Add support for cookie params
- 742a47d: Add support for readOnly and writeOnly properties

### Patch Changes

- Updated dependencies [b9878c8]
- Updated dependencies [742a47d]
  - @openapi-generator-plus/java-jaxrs-generator-common@0.30.0

## 0.33.3

### Patch Changes

- Updated dependencies [6f81fa5]
- Updated dependencies [c34292b]
  - @openapi-generator-plus/handlebars-templates@0.20.0
  - @openapi-generator-plus/generator-common@0.19.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.29.1
  - @openapi-generator-plus/java-like-generator-helper@0.15.3

## 0.33.2

### Patch Changes

- Updated dependencies [48c6e39]
- Updated dependencies [cc30b0d]
  - @openapi-generator-plus/java-jaxrs-generator-common@0.29.0
  - @openapi-generator-plus/handlebars-templates@0.19.1

## 0.33.1

### Patch Changes

- Updated dependencies [7a86b15]
- Updated dependencies [ee03854]
  - @openapi-generator-plus/handlebars-templates@0.19.0
  - @openapi-generator-plus/generator-common@0.18.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.28.1
  - @openapi-generator-plus/java-like-generator-helper@0.15.2

## 0.33.0

### Minor Changes

- 9f6ef06: Support parameter serializedName and fix more object serializedName cases

## 0.32.0

### Minor Changes

- 8ec0d91: Support externalDocs on operations and pojos, and improve documentation formatting

  We now apply the markdown formatting in all JavaDoc comments. They're supposed to be HTML
  and IDEs expect them to be HTML formatted, so it improves the display in the IDE.

### Patch Changes

- Updated dependencies [a84fd09]
- Updated dependencies [dcd7e17]
- Updated dependencies [04d59a7]
- Updated dependencies [60f75a9]
- Updated dependencies [8ec0d91]
  - @openapi-generator-plus/handlebars-templates@0.18.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.28.0

## 0.31.1

### Patch Changes

- a65b3ce: Upgrade dependencies
- Updated dependencies [a65b3ce]
- Updated dependencies [0116337]
  - @openapi-generator-plus/generator-common@0.17.1
  - @openapi-generator-plus/handlebars-templates@0.17.1
  - @openapi-generator-plus/java-jaxrs-generator-common@0.27.1
  - @openapi-generator-plus/java-like-generator-helper@0.15.1

## 0.31.0

### Minor Changes

- 86c4e5d: Support the allOf, anyOf, oneOf handling changes in core.

### Patch Changes

- 05d3c03: Changed from lerna to pnpm for monorepo management, and changesets for releases and versioning
- Updated dependencies [05d3c03]
- Updated dependencies [86c4e5d]
  - @openapi-generator-plus/generator-common@0.17.0
  - @openapi-generator-plus/handlebars-templates@0.17.0
  - @openapi-generator-plus/java-jaxrs-generator-common@0.27.0
  - @openapi-generator-plus/java-like-generator-helper@0.15.0
