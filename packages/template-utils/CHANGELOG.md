# @openapi-generator-plus/template-utils

## 0.6.0

### Minor Changes

- ac81903: Add `isBinaryPart`, which returns true when the value of a multipart part is binary, whatever the content type of the part

## 0.5.0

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

## 0.4.0

### Minor Changes

- e382cf3: Require Node 22 or later
  
  Each package now declares `"engines": { "node": ">=22" }`. Node 18 and Node 20 have reached
  end-of-life, and CI no longer tests them.

### Patch Changes

- Updated dependencies [e382cf3]
  - @openapi-generator-plus/generator-common@1.10.0

## 0.3.1

### Patch Changes

- Updated dependencies [3e1cf09]
  - @openapi-generator-plus/generator-common@1.9.1

## 0.3.0

### Minor Changes

- f4e0291: Fix `Content-Type` header for `multipart/form-data` request bodies.

  We must allow `fetch` to automatically set the `Content-Type` header for `multipart/form-data` request bodies as it includes the `boundary` parameter from the `FormData`.

### Patch Changes

- Updated dependencies [446f067]
- Updated dependencies [189ecc2]
- Updated dependencies [c438203]
  - @openapi-generator-plus/generator-common@1.9.0

## 0.2.0

### Minor Changes

- Replace Handlebars templates with TypeScript templates across every generator.

  Templates are now TypeScript code built on the new
  `@openapi-generator-plus/template-utils` package (the `ts` tagged template with
  SKIP/when/maybe/each/join helpers), giving template development type-safety
  against the codegen document model, ordinary code navigation and refactoring,
  and testability. Generated output is byte-identical to the previous Handlebars
  output (trailing whitespace on a line is no longer emitted), verified across
  every generator's full test-spec corpus during the migration.

### Patch Changes

- Updated dependencies [ea76fa7]
  - @openapi-generator-plus/generator-common@1.8.1
