# @openapi-generator-plus/java-jaxrs-generator-common

## 4.4.0

### Minor Changes

- cca8c78: Join and split the items of delimited, header and path array parameters
  
  An array parameter with the `pipeDelimited` or `spaceDelimited` style, or a header or path array parameter, has all its items in one value. Header and path parameters use this encoding by default. The Java generators declared these parameters as a plain `List` or `Set`, so a client did not join the items, and a server did not split the value. Arrays of strings could work around this by joining and splitting the items in the application. Arrays of numbers and other types did not work.
  
  These parameters now have the `NoExplodeList` or `NoExplodeSet` type, like a `form` parameter that does not explode. A parameter whose delimiter is not a comma also has the new `Delimiter` annotation, such as `@Delimiter("|")`. The JAX-RS `NoExplodeCollectionParamConverterProvider` and the Retrofit `ApiConverterFactory` join and split the items with that delimiter.
  
  This fix changes the type of these parameters in the generated API. If your spec has one of these parameters, update the code that passes or reads it to use `NoExplodeList` or `NoExplodeSet`, for example `new NoExplodeList<>(Arrays.asList(1, 2))` in a client, and `params.getIds().getContents()` in a server. Remove any workaround that joins or splits the items.
- 6108abb: Reject a request without a required parameter in the Java servers
  
  JAX-RS does not check that a request gives the parameters that an operation requires, so a Java server called its implementation with null. The generated server now responds with a 400 and a text message, such as `Missing required parameter: needed`, before it calls the implementation.
  
  A path parameter is always present. A required parameter with a primitive type, such as `int`, cannot be null, so the server cannot tell that it is missing.
  
  A new `requestParameterMissing` template hook builds the response, so a generator can change it.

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
- 50bd69b: Allow the Maven Daemon 60 seconds without a keep-alive message in `runMaven`
  
  The Maven Daemon client stopped a build when the daemon was silent for 3 seconds, which a busy CI runner can pass while many builds run at the same time. `runMaven` now allows 60 seconds.

## 4.3.1

### Patch Changes

- Updated dependencies [ac81903]
  - @openapi-generator-plus/template-utils@0.6.0

## 4.3.0

### Minor Changes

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

### Patch Changes

- Updated dependencies [aba88a8]
  - @openapi-generator-plus/template-utils@0.5.0

## 4.2.0

### Minor Changes

- e382cf3: Require Node 22 or later
  
  Each package now declares `"engines": { "node": ">=22" }`. Node 18 and Node 20 have reached
  end-of-life, and CI no longer tests them.

### Patch Changes

- Updated dependencies [e382cf3]
  - @openapi-generator-plus/generator-common@1.10.0
  - @openapi-generator-plus/java-like-generator-helper@2.7.0
  - @openapi-generator-plus/template-utils@0.4.0

## 4.1.1

### Patch Changes

- Updated dependencies [3e1cf09]
  - @openapi-generator-plus/generator-common@1.9.1
  - @openapi-generator-plus/java-like-generator-helper@2.6.9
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

- ca8ee30: Encode a form request body in the styles that the API declares.

  An operation with an `application/x-www-form-urlencoded` body took a `javax.ws.rs.core.Form`, so the
  caller named every field and encoded every value itself. JAX-RS applies none of the declared styles
  to a `Form`, so no style reached the wire.

  An operation now takes the model of its request body, as it already did for every other media type,
  and the client builds the body. The joined, exploded and `deepObject` styles all reach the wire, and
  a null property writes an empty value rather than being left out. An optional body that the caller
  passes as null sends an empty form.

  The Retrofit client encodes a form body the same way. The encoder lives in the shared package, so
  both clients apply one set of style rules, and both emit a `FormEncoding` support class, which holds
  the rules that turn a value into text.

  A `spaceDelimited` or `pipeDelimited` value that explodes now writes one pair for each part, as
  OpenAPI 3.1 defines. Both clients joined it.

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

- 6cabb5d: Build the Retrofit client on the shared Java generator, not on the JAX-RS client.

  The Retrofit generator extended `java-jaxrs-client`, which emits a JAX-RS interface, an
  implementation of it, an invoker, providers, parameter classes and exceptions. A Retrofit
  project can use none of those. What it did use was the model layer, which
  `java-jaxrs-generator-common` supplies, and two client templates that `java-jaxrs-client` held.

  The Retrofit generator now extends `java-jaxrs-generator-common` directly, and declares its own
  options, its own emitted files and its own generator type.

  The two templates now belong to `java-jaxrs-generator-common`, where every client in the family
  can reach them. `apiConstants` renders the `ApiConstants` interface, and
  `clientPojoPropertyAnnotations` renders the `@JsonProperty` annotation in the direction that a
  client needs. Neither is emitted by that package, so a server generator is unaffected.

  `formUrlEncodedImplementation` may now return null, which keeps the type that the request
  body's own schema gives. A generator that encodes a form body itself needs that type, because
  it reads each property.

- f0d2fd9: Send a form request body and a multipart request body from the Retrofit client.

  The generator refused an API that declared either. Retrofit describes a request with annotations
  alone, and it has no annotation for the encoding styles that OpenAPI declares: `@Field` and
  `@Part` each describe one property, and neither carries a style.

  The body now reaches the interface as a whole request model, under `@Body`, the same as a JSON
  body does. A new generated class, `ApiConverterFactory`, encodes the model. It is a Retrofit
  `Converter.Factory`, which is where Retrofit expects a caller to put an encoding that its own
  annotations cannot express. The generated `README` shows how to register it.

  The factory writes each style that the API declares: an array joined, or exploded; an object
  joined, exploded, or as a `deepObject`; and a multipart part that declares its own media type or
  its own headers. A null value writes the form that its own encoding carries, and an absent value
  is left out, so the two stay distinct.

  Each operation declares its own encoding, even for a request model that another operation also
  sends, possibly as JSON. So the `@Body` parameter of an encoded body carries
  `@ApiConverterFactory.Encoding`, which names its operation, and the factory selects the encoder by
  that name. A body without it goes to the next converter factory.

  The factory also joins an `explode: false` query array, which Retrofit would otherwise repeat.

  A second generated class, `ApiObjectMapper`, holds the Jackson configuration that the models
  expect. A caller passes it to the factory that reads and writes JSON. Retrofit leaves that
  configuration to the caller, and a mapper without it sends every unset value as null.

  The generated `pom.xml` now declares OkHttp, which the converter factory uses to build a form
  body and a multipart body.

  `java-jaxrs-generator-common` now exports `clientObjectMapperConfiguration`, `isPrimitive` and
  `JAVA_PRIMITIVE_TYPES`. The first is the Jackson configuration that both clients share, and the
  other two report which values this family writes as a Java primitive, which has no null to test
  for.

### Patch Changes

- 850cbdc: Use CXF 4 when `useJakarta` is set.

  CXF 3 uses the `javax` packages and CXF 4 uses the `jakarta` packages, but the generated project
  got CXF 3 either way. A `javax` CXF cannot read the `jakarta` annotations that the generator emits,
  so the client could not work at all. The multipart body and the cookie API key also named the
  `javax` types.

  The default is now 4.1.4 when `useJakarta` is set. Set `maven.versions.cxf` to choose another.

- Updated dependencies [446f067]
- Updated dependencies [189ecc2]
- Updated dependencies [c438203]
- Updated dependencies [f4e0291]
  - @openapi-generator-plus/java-like-generator-helper@2.6.8
  - @openapi-generator-plus/generator-common@1.9.0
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

### Patch Changes

- Updated dependencies [ea76fa7]
- Updated dependencies
  - @openapi-generator-plus/generator-common@1.8.1
  - @openapi-generator-plus/template-utils@0.2.0
  - @openapi-generator-plus/java-like-generator-helper@2.6.7

## 3.13.2

### Patch Changes

- Updated dependencies [429cf24]
  - @openapi-generator-plus/generator-common@1.8.0
  - @openapi-generator-plus/handlebars-templates@1.12.2
  - @openapi-generator-plus/java-like-generator-helper@2.6.6

## 3.13.1

### Patch Changes

- Updated dependencies [8fd8e7c]
  - @openapi-generator-plus/generator-common@1.7.5
  - @openapi-generator-plus/handlebars-templates@1.12.1
  - @openapi-generator-plus/java-like-generator-helper@2.6.5

## 3.13.0

### Minor Changes

- c9a78e6: Handle null type
- 68c0def: Support enum value descriptions

### Patch Changes

- 2756cb1: Fix chained setter method return types to be fully qualified
- 79a76ed: Restore the `@JsonValue` annotation on wrapper class value fields

  Wrapper classes were missing `@JsonValue`, so they serialized as an object with a `value`
  property instead of the raw wrapped value. The annotation was lost when property annotations
  were moved onto fields; the wrapper template still passed the `@JsonValue` override to the
  fluent-methods partial, which no longer renders property annotations, so it was emitted nowhere.

- Updated dependencies [c9a78e6]
  - @openapi-generator-plus/handlebars-templates@1.12.0

## 3.12.2

### Patch Changes

- Updated dependencies [337b525]
  - @openapi-generator-plus/generator-common@1.7.4
  - @openapi-generator-plus/handlebars-templates@1.11.6
  - @openapi-generator-plus/java-like-generator-helper@2.6.4

## 3.12.1

### Patch Changes

- d18497f: Use @lombok.ToString

## 3.12.0

### Minor Changes

- a614773: Fix byte array comparison and improve use of Lombok code generation in POJOs.

### Patch Changes

- 4899c47: Remove defunct code in NoExplodeList and NoExplodeSet

## 3.11.1

### Patch Changes

- 3c820a5: Fix Java compilation warnings
- b9df74f: Fully qualify @Override annotations

## 3.11.0

### Minor Changes

- cc6d41d: Add support for form-style parameters using explode === false

### Patch Changes

- c46a686: Update core for inclusion of parameter encoding in native type functions
- d59c6fd: Update core
- Updated dependencies [c46a686]
- Updated dependencies [d59c6fd]
  - @openapi-generator-plus/handlebars-templates@1.11.5
  - @openapi-generator-plus/generator-common@1.7.3
  - @openapi-generator-plus/java-like-generator-helper@2.6.3

## 3.10.0

### Minor Changes

- 564a1d4: Change @Operation(operationId) to be the actual operationId from the spec or omit

### Patch Changes

- 2ac8a50: Update dependencies including core
- Updated dependencies [2ac8a50]
  - @openapi-generator-plus/handlebars-templates@1.11.4
  - @openapi-generator-plus/generator-common@1.7.2
  - @openapi-generator-plus/java-like-generator-helper@2.6.2

## 3.9.1

### Patch Changes

- 48928f9: Add L suffix to Min/Max constraint value literals to support large values
- ef18d4f: Fix indentation of property documentation with multiple constraints.

## 3.9.0

### Minor Changes

- 6576047: Migrate deprecated `required` to `requiredMode` on `Schema` annotation.

  Note that this will require a Swagger version of at least 2.2.5

## 3.8.2

### Patch Changes

- 0ff9129: Fix annotations in apis with multiple response content types

## 3.8.1

### Patch Changes

- Updated dependencies [09db6b3]
  - @openapi-generator-plus/handlebars-templates@1.11.3
  - @openapi-generator-plus/java-like-generator-helper@2.6.1

## 3.8.0

### Minor Changes

- 34f9531: Add multipart support for server

### Patch Changes

- Updated dependencies [c8cea0e]
  - @openapi-generator-plus/handlebars-templates@1.11.2

## 3.7.0

### Minor Changes

- 58ccf51: Overlapping paths on operation groups don't work in Java

## 3.6.0

### Minor Changes

- d39391e: Move property annotations to fields as `@BeanParam` doesn't support property getters

  At least in CXF, the implementation that populates `@BeanParam` only considers fields and methods that start with the word `set` (see `BeanResourceInfo.setParamMethods`).
  This only impacts JAX-RS param annotations, but I've decided to move all of the annotations to the fields. This also makes our annotations consistent between the Lombok
  and non-Lombok versions of the generated code.

- 14579f3: Tidy property documentation generation to not output unnecessary JavaDoc for numeric properties
- cb8a924: Java enums can have trailing commas so we can minimise the git diff when new enum members are added

### Patch Changes

- 1b74cc4: Fix whitespace in OAuth scopes

## 3.5.1

### Patch Changes

- a4160fc: Fix whitespace in API service body parameter
- 4504739: Add missing @Generated annotation to API params classes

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
  - @openapi-generator-plus/java-like-generator-helper@2.6.0
  - @openapi-generator-plus/handlebars-templates@1.11.1
  - @openapi-generator-plus/generator-common@1.7.1

## 3.4.0

### Minor Changes

- 1b09e3f: Add support for template hooks specific to generated pojos and enums so custom templates can be used to inject custom logic into those generated classes

### Patch Changes

- Updated dependencies [8c59015]
  - @openapi-generator-plus/handlebars-templates@1.11.0

## 3.3.0

### Minor Changes

- 004a933: Add more API metadata annotations
- 8b4824a: Don't generate POJO required properties constructor

  This was a mistake. I am worried about the order of parameters in the constructor changing if the API spec changes, which
  could result in existing code that calls these constructors passing the wrong values to the wrong parameters
  as Java doesn't have named parameters. There's no guarantee about the order of properties in an object or that the
  required properties will stay consistent.

- 9479c07: Use `Set` for uniqueItems in parameters so we maintain the uniqueItems metadata

  Without it, we cannot indicate the `uniqueItems` metadata as it isn't available in the metadata annotations.
  This impacts the output of the automatic OpenAPI schema output endpoint.

- 5fa5e01: For API params objects only generate a required parameters constructor for path parameters

  This is because those are the only (required) parameters that are (reasonably) guaranteed to remain in the
  same order (unless the path structure is changed, which I hope is unlikely). I'm concerned that with constructors,
  as Java doesn't have named parameters, that a change in the order that parameters are declared would result in
  the generated constructors changing the order of parameters and if the types match, then the compiler wouldn't
  notice and values would go into the wrong properties.

### Patch Changes

- Updated dependencies [8b4824a]
  - @openapi-generator-plus/handlebars-templates@1.10.0

## 3.2.0

### Minor Changes

- 28ef5ff: Don't use LinkedHashSet for parameters as CXF doesn't support LinkedHashSet
- 0cddbff: Generate JAX-RS application as an abstract class so we can always overwrite the code and include all API endpoints.
- 382b02c: Bump core version and now explicitly depend upon core

### Patch Changes

- Updated dependencies [382b02c]
  - @openapi-generator-plus/handlebars-templates@1.9.0
  - @openapi-generator-plus/generator-common@1.7.0
  - @openapi-generator-plus/java-like-generator-helper@2.5.0

## 3.1.0

### Minor Changes

- 1db8278: Add a required properties constructor for model objects
- c9a6f07: Add @Parameter annotation to request body parameters

## 3.0.1

### Patch Changes

- 2685ee7: Fix import of `idx` so `@openapi-generator-plus/testing` is not required at runtime
- Updated dependencies [2685ee7]
  - @openapi-generator-plus/generator-common@1.6.1
  - @openapi-generator-plus/handlebars-templates@1.8.1
  - @openapi-generator-plus/java-like-generator-helper@2.4.1

## 3.0.0

### Major Changes

- d9caaab: Add parameter classes for operations with multiple parameters instead of having lots of method arguments

### Minor Changes

- 3436fa2: Add config options to control the output path for API interfaces vs implementation
- 54a632c: Use `LinkedHashSet` for arrays with `uniqueItems`
- 2515300: Add @DefaultValue annotation on parameters
- f9ba44d: Add useLombok option for models
- 024d2a5: Move `pojoImplements` partial into `frag/`
- 73b6c02: Changed default value of `hideGenerationTimestamp` to `true`
- 2bc3447: Add more metadata annotations to enums and improve `@Schema` annotations on models
- a0d6034: Add customizations to config and enable customizing `implements` on generated classes
- 5b78af2: Upgrade core
- f092462: Add enum and pojo header and footer hooks
- 1e8f5da: Move cleaning of *Api.java and *ApiImpl.java to the package that creates those files

### Patch Changes

- bb413b5: Tidy wrapper template's extra property annotations
- bfdfdfa: Put Lombok `@Getter` and `@Setter` annotations on separate lines
- Updated dependencies [e52907f]
- Updated dependencies [f5080b5]
- Updated dependencies [dfae89b]
- Updated dependencies [50f5d88]
- Updated dependencies [054c84f]
- Updated dependencies [820892f]
- Updated dependencies [5b78af2]
- Updated dependencies [e1d7fa3]
- Updated dependencies [976d656]
- Updated dependencies [1fb923c]
  - @openapi-generator-plus/handlebars-templates@1.8.0
  - @openapi-generator-plus/java-like-generator-helper@2.4.0
  - @openapi-generator-plus/generator-common@1.6.0

## 2.9.0

### Minor Changes

- 9e1dc23: Update upstream
- 3363813: Add support for ANY schema type

### Patch Changes

- Updated dependencies [9e1dc23]
  - @openapi-generator-plus/handlebars-templates@1.7.0
  - @openapi-generator-plus/generator-common@1.5.0
  - @openapi-generator-plus/java-like-generator-helper@2.3.0

## 2.8.2

### Patch Changes

- Updated dependencies [4b9c50f]
  - @openapi-generator-plus/handlebars-templates@1.6.0

## 2.8.1

### Patch Changes

- Updated dependencies [df4a78f]
  - @openapi-generator-plus/handlebars-templates@1.5.1

## 2.8.0

### Minor Changes

- 18ff6da: Support new FILE schema type

### Patch Changes

- 506c9be: Use pnpm 9 and workspace uris
- a5c7d64: Update templates for changes to multipart file properties to no longer contain metadata generated in core. If we want to bring back metadata in a generator template we'll need to add a specific FILE type to store that.
- 2f86851: Update openapi-generator-plus upstream
- Updated dependencies [506c9be]
- Updated dependencies [18ff6da]
- Updated dependencies [5c51b1d]
- Updated dependencies [a5c7d64]
- Updated dependencies [6d43eca]
- Updated dependencies [5790781]
- Updated dependencies [2f86851]
  - @openapi-generator-plus/handlebars-templates@1.5.0
  - @openapi-generator-plus/java-like-generator-helper@2.2.1
  - @openapi-generator-plus/generator-common@1.4.1

## 2.7.0

### Minor Changes

- 26c8e2bd: Fix handling of catch-all responses

### Patch Changes

- Updated dependencies [26c8e2bd]
  - @openapi-generator-plus/handlebars-templates@1.4.0
  - @openapi-generator-plus/generator-common@1.4.0
  - @openapi-generator-plus/java-like-generator-helper@2.2.0

## 2.6.0

### Minor Changes

- a1322325: Fix discriminator property in @JsonTypeInfo to use serialized name

### Patch Changes

- bc8647d6: Update core
- Updated dependencies [bc8647d6]
  - @openapi-generator-plus/handlebars-templates@1.3.5
  - @openapi-generator-plus/generator-common@1.3.9
  - @openapi-generator-plus/java-like-generator-helper@2.1.10

## 2.5.4

### Patch Changes

- 9b87ba44: Update core
- Updated dependencies [9b87ba44]
  - @openapi-generator-plus/handlebars-templates@1.3.4
  - @openapi-generator-plus/generator-common@1.3.8
  - @openapi-generator-plus/java-like-generator-helper@2.1.9

## 2.5.3

### Patch Changes

- cc2bb308: Update core types
- Updated dependencies [cc2bb308]
  - @openapi-generator-plus/handlebars-templates@1.3.3
  - @openapi-generator-plus/generator-common@1.3.7
  - @openapi-generator-plus/java-like-generator-helper@2.1.8

## 2.5.2

### Patch Changes

- 81de680: Update to latest core types
- Updated dependencies [81de680]
  - @openapi-generator-plus/handlebars-templates@1.3.2
  - @openapi-generator-plus/generator-common@1.3.6
  - @openapi-generator-plus/java-like-generator-helper@2.1.7

## 2.5.1

### Patch Changes

- d41da8d: Upgrade core types
- b6d16d9: Update dependencies
- Updated dependencies [d41da8d]
- Updated dependencies [b6d16d9]
- Updated dependencies [1f8b503]
  - @openapi-generator-plus/handlebars-templates@1.3.1
  - @openapi-generator-plus/generator-common@1.3.5
  - @openapi-generator-plus/java-like-generator-helper@2.1.6

## 2.5.0

### Minor Changes

- 8c9c533: Update third party dependencies

### Patch Changes

- 1862f39: Added space around equals sign on Operation tag
- Updated dependencies [59c2ca9]
- Updated dependencies [8c9c533]
  - @openapi-generator-plus/generator-common@1.3.4
  - @openapi-generator-plus/handlebars-templates@1.3.0
  - @openapi-generator-plus/java-like-generator-helper@2.1.5

## 2.4.0

### Minor Changes

- 899a92d: Support optional security requirements in swagger v3 annotations

## 2.3.1

### Patch Changes

- 03bf3e3: Change the suffix for long constants from l to L

## 2.3.0

### Minor Changes

- cd474f9: Add equals, hashCode and toString to wrapper classes

### Patch Changes

- da518bb: Update core types
- Updated dependencies [da518bb]
  - @openapi-generator-plus/handlebars-templates@1.2.4
  - @openapi-generator-plus/generator-common@1.3.3
  - @openapi-generator-plus/java-like-generator-helper@2.1.4

## 2.2.1

### Patch Changes

- 4dff720: Fix for Jackson DEDUCTION detection in 8ec1f5209a7ff6787c7a3987b4403843298a9192

## 2.2.0

### Minor Changes

- d64090b: Standardise wrapper class value property methods so we have addValue helpers for wrapped array properties
- 8ec1f52: Don't use Jackson's DEDUCTION if the schema isn't compatible with it

### Patch Changes

- 93780ce: Fix generation failure when we don't have an ApiSpec implementation (as we don't without cxf)

## 2.1.4

### Patch Changes

- Updated dependencies [5601ab5]
  - @openapi-generator-plus/handlebars-templates@1.2.3
  - @openapi-generator-plus/java-like-generator-helper@2.1.3

## 2.1.3

### Patch Changes

- 9732cd1: Update core to 2.3.0
- Updated dependencies [9732cd1]
  - @openapi-generator-plus/generator-common@1.3.2
  - @openapi-generator-plus/handlebars-templates@1.2.2
  - @openapi-generator-plus/java-like-generator-helper@2.1.2

## 2.1.2

### Patch Changes

- d2d2faa: java-jaxrs: fix whitespace in front of @QueryParam

## 2.1.1

### Patch Changes

- 691f556: Update core to 2.2.0
- Updated dependencies [691f556]
  - @openapi-generator-plus/generator-common@1.3.1
  - @openapi-generator-plus/handlebars-templates@1.2.1
  - @openapi-generator-plus/java-like-generator-helper@2.1.1

## 2.1.0

### Minor Changes

- 02405ff: Reimplement initialValue after previously removing it, with non-nulls only for required collections which maintains the convenience that we had previously.
- db48add: Upgrade core types to 2.1.0 to return the `initialValue` function removed incorrectly in 2.0.0
- 02405ff: Reimplement generating empty collections as initial values for required collections. It was a mistake to undo this behaviour. There is more detail on this decision in the implementation of the `initialValue` function.

  _Note_ The major changes in 2.0.0 have been partially undone; required collections default to empty collections again.

### Patch Changes

- Updated dependencies [db48add]
  - @openapi-generator-plus/generator-common@1.3.0
  - @openapi-generator-plus/handlebars-templates@1.2.0
  - @openapi-generator-plus/java-like-generator-helper@2.1.0

## 2.0.0

### Major Changes

- 19a8994: Update @openapi-generator-plus/core to 2.0.0

  _Note_ Please check the changelog for Java generators for breaking changes to the default values in generated model classes. But see the changelog for 2.1.0 above.

### Minor Changes

- 0664881: Don't generate default values for properties for clients

  The client should not send a value, and the server is expected to use its default value.
  Note this from the [OpenAPI specification](https://swagger.io/specification/#schema-object):

  > `default` - The default value represents what would be assumed by the consumer of the input as the value of the schema if one is not provided.

  _NOTE_: For Java clients some properties may be `null` where they previously had values when the object was constructed. Please check any differences in your generated code
  and check that your code won't cause a `NullPointerException` at runtime.

- 87bd6b5: Core has removed `initialValue` from the generator and renamed the `CodegenProperty` member to `defaultValue`

  The behaviour of the new `defaultValue` is significantly different to the old `initialValue`. Previously any
  _required_ property would have a non-null initial value; in Java generators this resulted in a default value
  non-null value for many properties in generated module objects.

  _NOTE_: For generated Java models some properties may be `null` where they previously had values when the object was constructed. Please check any
  differences in your generated code and check that your code won't cause a `NullPointerException` at runtime, such as if calling
  `model.getArrayProperty().add(value)`, assuming that `arrayProperty` will be non-null. Instead change to `model.arrayProperty().add(value)` or
  `model.addArrayProperty(value)`.

### Patch Changes

- Updated dependencies [19a8994]
- Updated dependencies [0664881]
  - @openapi-generator-plus/java-like-generator-helper@2.0.0
  - @openapi-generator-plus/generator-common@1.2.0
  - @openapi-generator-plus/handlebars-templates@1.1.4

## 1.3.1

### Patch Changes

- Updated dependencies [072fe50]
  - @openapi-generator-plus/handlebars-templates@1.1.3

## 1.3.0

### Minor Changes

- 7167f85: Add support for jakarta namespace using useJakarta config option

## 1.2.2

### Patch Changes

- 4ea4845: Tidy dependencies on @openapi-generator-plus core modules
- Updated dependencies [4ea4845]
- Updated dependencies [cab735b]
  - @openapi-generator-plus/generator-common@1.1.2
  - @openapi-generator-plus/handlebars-templates@1.1.2
  - @openapi-generator-plus/java-like-generator-helper@1.0.1

## 1.2.1

### Patch Changes

- 94f164c: Fix missing annotations on nested model interfaces

## 1.2.0

### Minor Changes

- 6ebd170: Check property compatibility for inheritance: null values aren't compatible as we use java.util.Optional

### Patch Changes

- Updated dependencies [be034fb]
- Updated dependencies [cb18c75]
  - @openapi-generator-plus/generator-common@1.1.0
  - @openapi-generator-plus/handlebars-templates@1.1.0

## 1.1.0

### Minor Changes

- 38b8995: Validation: unwrap java.util.Optional to apply validation to the wrapped value

## 1.0.2

### Patch Changes

- d96304c: Fix infinite loop from previous change

## 1.0.1

### Patch Changes

- a7f4840: Fix incorrect overriding method signature when superclass has a property using java.util.Optional

## 1.0.0

### Major Changes

- 8717cfb: First major release

### Patch Changes

- Updated dependencies [63e4795]
- Updated dependencies [8717cfb]
  - @openapi-generator-plus/generator-common@1.0.0
  - @openapi-generator-plus/handlebars-templates@1.0.0
  - @openapi-generator-plus/java-like-generator-helper@1.0.0

## 0.36.0

### Minor Changes

- b6297ef: Rename putAdditionalProperty method to put

### Patch Changes

- efaea2a: Add a vendor extension to override Jackson's JsonTypeInfo#use option
- Updated dependencies [a16fa0b]
- Updated dependencies [1109255]
  - @openapi-generator-plus/generator-common@0.26.0
  - @openapi-generator-plus/handlebars-templates@0.27.1
  - @openapi-generator-plus/java-like-generator-helper@0.16.4

## 0.35.0

### Minor Changes

- f99980e: Add property documentation to getter in addition to fluent getter

## 0.34.2

### Patch Changes

- 15dc644: Remove defunct serialVersionUID static finals that should have been removed when java.io.Serializable was removed

## 0.34.1

### Patch Changes

- Updated dependencies [23171d5]
  - @openapi-generator-plus/handlebars-templates@0.27.0

## 0.34.0

### Minor Changes

- 3592e5a: Remove `java.io.Serializable` from models [#28]

  We use `java.util.Optional` which isn't serializable.

### Patch Changes

- 8558822: Add a config option for the binary data representation to use
- 0cc86ee: Fix enum literals where the enum property isn't required

## 0.33.5

### Patch Changes

- 2e840bb: Standardise on OpenAPI Generator Plus instead of OpenAPI Generator+

## 0.33.4

### Patch Changes

- 28e4e3b: Standardise terminology from generator module to generator template

## 0.33.3

### Patch Changes

- b45576a: Update package.json metadata to include better homepage URLs
- Updated dependencies [51206bb]
- Updated dependencies [b45576a]
  - @openapi-generator-plus/generator-common@0.25.1
  - @openapi-generator-plus/handlebars-templates@0.26.1
  - @openapi-generator-plus/java-like-generator-helper@0.16.3

## 0.33.2

### Patch Changes

- fc32aaf: Fix initial value for a property in the case of nullable / optionals
- 25a8ab6: Add debugStringify to improve logging of objects
- Updated dependencies [630ba24]
- Updated dependencies [e74d3ef]
- Updated dependencies [25a8ab6]
- Updated dependencies [0cfd306]
  - @openapi-generator-plus/handlebars-templates@0.26.0
  - @openapi-generator-plus/generator-common@0.25.0
  - @openapi-generator-plus/java-like-generator-helper@0.16.2

## 0.33.1

### Patch Changes

- e72fec6: Fixes for core changes including CodegenSchemaUsage decoupling
- 9afa386: Improve error messages when types are incorrect
- Updated dependencies [e72fec6]
- Updated dependencies [ad19364]
- Updated dependencies [a2ae651]
  - @openapi-generator-plus/handlebars-templates@0.25.0
  - @openapi-generator-plus/generator-common@0.24.0
  - @openapi-generator-plus/java-like-generator-helper@0.16.1

## 0.33.0

### Minor Changes

- ff4ee4f: Fixes for toLiteral and defaultValue being able to return null
- 10aeb32: Fixes for CodegenRequestBody.nativeType changing to nullable
- 9c992d5: Fixes for CodegenConfig changing to having unknown values
- 11b32c0: No longer need to check for nullable parameters due to core change

### Patch Changes

- Updated dependencies [60ef5fe]
- Updated dependencies [ff4ee4f]
- Updated dependencies [20967c4]
- Updated dependencies [2f5e239]
- Updated dependencies [9c992d5]
  - @openapi-generator-plus/java-like-generator-helper@0.16.0
  - @openapi-generator-plus/handlebars-templates@0.24.0
  - @openapi-generator-plus/generator-common@0.23.0

## 0.32.0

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

## 0.31.2

### Patch Changes

- Updated dependencies [fa0f593]
  - @openapi-generator-plus/generator-common@0.21.0
  - @openapi-generator-plus/handlebars-templates@0.22.0
  - @openapi-generator-plus/java-like-generator-helper@0.15.6

## 0.31.1

### Patch Changes

- Updated dependencies [b5ad150]
  - @openapi-generator-plus/generator-common@0.20.0
  - @openapi-generator-plus/handlebars-templates@0.21.0
  - @openapi-generator-plus/java-like-generator-helper@0.15.5

## 0.31.0

### Minor Changes

- 6c1300d: Validation enhanced to support asymmetric validation for when a readOnly or writeOnly is present

### Patch Changes

- Updated dependencies [6c1300d]
  - @openapi-generator-plus/handlebars-templates@0.20.1

## 0.30.1

### Patch Changes

- 3e9eda3: Fix setting nullable properties to null when using java.util.Optional
- Updated dependencies [72a3bbc]
  - @openapi-generator-plus/java-like-generator-helper@0.15.4

## 0.30.0

### Minor Changes

- b9878c8: Add support for cookie params
- 742a47d: Add support for readOnly and writeOnly properties

## 0.29.1

### Patch Changes

- Updated dependencies [6f81fa5]
- Updated dependencies [c34292b]
  - @openapi-generator-plus/handlebars-templates@0.20.0
  - @openapi-generator-plus/generator-common@0.19.0
  - @openapi-generator-plus/java-like-generator-helper@0.15.3

## 0.29.0

### Minor Changes

- 48c6e39: Add support for CodegenWrapperSchema to support wrapping primitives

### Patch Changes

- Updated dependencies [cc30b0d]
  - @openapi-generator-plus/handlebars-templates@0.19.1

## 0.28.1

### Patch Changes

- Updated dependencies [7a86b15]
- Updated dependencies [ee03854]
  - @openapi-generator-plus/handlebars-templates@0.19.0
  - @openapi-generator-plus/generator-common@0.18.0
  - @openapi-generator-plus/java-like-generator-helper@0.15.2

## 0.28.0

### Minor Changes

- dcd7e17: Add JsonTypeInfo.Id.DEDUCTION when there is no discriminator
- 8ec0d91: Support externalDocs on operations and pojos, and improve documentation formatting

  We now apply the markdown formatting in all JavaDoc comments. They're supposed to be HTML
  and IDEs expect them to be HTML formatted, so it improves the display in the IDE.

### Patch Changes

- 04d59a7: Fix date and time native types

  This was broken in the previous release in the TypeScript generator, and generating dates and times in
  parameters would have failed.

- Updated dependencies [a84fd09]
- Updated dependencies [60f75a9]
  - @openapi-generator-plus/handlebars-templates@0.18.0

## 0.27.1

### Patch Changes

- a65b3ce: Upgrade dependencies
- 0116337: Omit property javadoc comment if there's nothing to say
- Updated dependencies [a65b3ce]
  - @openapi-generator-plus/generator-common@0.17.1
  - @openapi-generator-plus/handlebars-templates@0.17.1
  - @openapi-generator-plus/java-like-generator-helper@0.15.1

## 0.27.0

### Minor Changes

- 86c4e5d: Support the allOf, anyOf, oneOf handling changes in core.

### Patch Changes

- 05d3c03: Changed from lerna to pnpm for monorepo management, and changesets for releases and versioning
- Updated dependencies [05d3c03]
- Updated dependencies [86c4e5d]
  - @openapi-generator-plus/generator-common@0.17.0
  - @openapi-generator-plus/handlebars-templates@0.17.0
  - @openapi-generator-plus/java-like-generator-helper@0.15.0
