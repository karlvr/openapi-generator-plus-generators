---
"@openapi-generator-plus/template-utils": minor
"@openapi-generator-plus/typescript-fetch-client-generator": patch
"@openapi-generator-plus/typescript-fetch-client-generator2": patch
"@openapi-generator-plus/java-jaxrs-generator-common": minor
"@openapi-generator-plus/java-jaxrs-client-generator": patch
"@openapi-generator-plus/java-jaxrs-server-generator": patch
---

Compile an API whose descriptions contain `*/`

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
