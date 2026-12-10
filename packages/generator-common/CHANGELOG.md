# @openapi-generator-plus/generator-common

## 1.10.0

### Minor Changes

- e382cf3: Require Node 22 or later
  
  Each package now declares `"engines": { "node": ">=22" }`. Node 18 and Node 20 have reached
  end-of-life, and CI no longer tests them.

## 1.9.1

### Patch Changes

- 3e1cf09: Require a core that models `additionalProperties: true` and `{}` as a map of any values

  Core 2.33.0 is the first release that gives a generator the `any` schema type for the values of such
  a map. An earlier core gives it strings, so a generated client cannot hold a value such as a nested
  object.

  The dependency on the core now asks for 2.33.0, and the dependency on the testing package, which
  pins the core, asks for 2.33.0 too.

## 1.9.0

### Minor Changes

- 446f067: Accept the documented values for the `constantStyle` and `enumMemberStyle` config options.

  `constantStyle` accepted `snake` for the style that the documentation calls `allCapsSnake`.
  `enumMemberStyle` accepted `contant` for the style that the documentation calls `constant`.
  Both options now accept the documented value. Both options also continue to accept the earlier
  value, which is deprecated.

  An invalid value for either option now fails when the generator reads its config. The error message
  lists the valid values.

  Fixes [#70](https://github.com/karlvr/openapi-generator-plus-generators/issues/70)

### Patch Changes

- 189ecc2: Require a core that keeps a discriminator property in the schema that declares it

  The generators render a discriminator property from the schema that the specification declares it in.
  Core 2.32.0 is the first release that keeps the property there. An earlier core removes it, and the
  Java templates then produce a client that sends no discriminator value at all, because the field that
  Jackson writes the value from does not exist.

  The dependency on the core now asks for 2.32.0.

- c438203: Declare the `rimraf` dependency of `testGenerate`.

  `dist/testing` imports `rimraf`, but the package did not declare it. A project outside this repository
  that called `testGenerate` failed with "Cannot find module 'rimraf'", unless it happened to install
  `rimraf` itself.

## 1.8.1

### Patch Changes

- ea76fa7: Upgrade core for anyOf property changing fix

## 1.8.0

### Minor Changes

- 429cf24: Update core

## 1.7.5

### Patch Changes

- 8fd8e7c: Bump core version

## 1.7.4

### Patch Changes

- 337b525: Update core

## 1.7.3

### Patch Changes

- c46a686: Update core for inclusion of parameter encoding in native type functions
- d59c6fd: Update core

## 1.7.2

### Patch Changes

- 2ac8a50: Update dependencies including core

## 1.7.1

### Patch Changes

- 601553e: Update core

## 1.7.0

### Minor Changes

- 382b02c: Bump core version and now explicitly depend upon core

## 1.6.1

### Patch Changes

- 2685ee7: Fix import of `idx` so `@openapi-generator-plus/testing` is not required at runtime

## 1.6.0

### Minor Changes

- 5b78af2: Upgrade core

## 1.5.0

### Minor Changes

- 9e1dc23: Update upstream

## 1.4.1

### Patch Changes

- 2f86851: Update openapi-generator-plus upstream

## 1.4.0

### Minor Changes

- 26c8e2bd: Fix handling of catch-all responses

## 1.3.9

### Patch Changes

- bc8647d6: Update core

## 1.3.8

### Patch Changes

- 9b87ba44: Update core

## 1.3.7

### Patch Changes

- cc2bb308: Update core types

## 1.3.6

### Patch Changes

- 81de680: Update to latest core types

## 1.3.5

### Patch Changes

- d41da8d: Upgrade core types
- b6d16d9: Update dependencies

## 1.3.4

### Patch Changes

- 59c2ca9: Fix rimraf

## 1.3.3

### Patch Changes

- da518bb: Update core types

## 1.3.2

### Patch Changes

- 9732cd1: Update core to 2.3.0

## 1.3.1

### Patch Changes

- 691f556: Update core to 2.2.0

## 1.3.0

### Minor Changes

- db48add: Upgrade core types to 2.1.0 to return the `initialValue` function removed incorrectly in 2.0.0

## 1.2.0

### Minor Changes

- 0664881: Don't generate default values for properties for clients

  Add variables to the template root context to identify the generator type.

### Patch Changes

- 19a8994: Update @openapi-generator-plus/core to 2.0.0

  _Note_ Please check the changelog for Java generators for breaking changes to the default values in generated model classes.

## 1.1.2

### Patch Changes

- 4ea4845: Tidy dependencies on @openapi-generator-plus core modules

## 1.1.1

### Patch Changes

- feed9d5: Update @openapi-generator-plus/core to 1.5.0

## 1.1.0

### Minor Changes

- be034fb: Upgrade @openapi-generator-plus/core

### Patch Changes

- cb18c75: Upgrade dependencies

## 1.0.0

### Major Changes

- 63e4795: Upgrade core to 1.0.0
- 8717cfb: First major release

## 0.26.0

### Minor Changes

- a16fa0b: Add config functions that support a config that is explicitly null overriding a default value

### Patch Changes

- 1109255: Use uniquePropertiesIncludingInherited from core

## 0.25.1

### Patch Changes

- 51206bb: Fix camelCase behaviour with SNAKE_CASE
- b45576a: Update package.json metadata to include better homepage URLs

## 0.25.0

### Minor Changes

- e74d3ef: Add options to testGenerate for extensibility, and option not to clean
- 0cfd306: Upgrade to core 0.41.0

### Patch Changes

- 25a8ab6: Add debugStringify to improve logging of objects

## 0.24.0

### Minor Changes

- ad19364: Upgrade to core 0.40.0

## 0.23.0

### Minor Changes

- 2f5e239: Add helpers for config now having unknown values

## 0.22.0

### Minor Changes

- 135a732: Update for core discriminator changes and additional generator options

### Patch Changes

- 24823f9: Fix camelCase for all upper-case words

## 0.21.0

### Minor Changes

- fa0f593: Upgrade core

## 0.20.0

### Minor Changes

- b5ad150: Upgrade core

## 0.19.0

### Minor Changes

- c34292b: Update to core 0.35.0

## 0.18.0

### Minor Changes

- ee03854: Core update

## 0.17.1

### Patch Changes

- a65b3ce: Upgrade dependencies

## 0.17.0

### Minor Changes

- 86c4e5d: Support the allOf, anyOf, oneOf handling changes in core.

### Patch Changes

- 05d3c03: Changed from lerna to pnpm for monorepo management, and changesets for releases and versioning
