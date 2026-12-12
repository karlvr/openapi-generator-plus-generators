# Server conformance

A shared test suite that sends HTTP requests to a **generated** API server, then
checks what the server gave to its implementation, and what it put on the wire in
its response.

The generators in this repository run it from the workspace. A generator in
another repository installs it as a development dependency, and runs the suite
from its own Jest tests:

```
pnpm add --save-dev @openapi-generator-plus/server-conformance
```

The package holds the cases, the runner and the drivers for the server families in
this repository. Jest must provide its globals, because the suite declares its
tests with them.

## Why

The other test suites generate a server and compile it. Compiling proves that the
code is valid. It does not prove that the server reads a request correctly, or
that it writes the response that the spec describes.

This suite sends real requests to a running server. So it can show that a server
splits a pipe delimited query parameter, rejects a request without a required
parameter, or writes a list header in the form that the spec gives.

## How it works

The cases come in **suites**. A suite is one specification, one file of cases, and
one implementation for each server family. `src/suites/index.ts` lists them.

| Suite | Spec | Cases | What it checks |
|---|---|---|---|
| `conformance` | the spec of the `conformance` suite of `client-conformance` | `src/suites/conformance.ts` | parameters, bodies, validation, responses, security |

The `conformance` suite uses the spec of the client conformance suite. So the two
suites check the same operations from both sides.

1. The suite generates the server from the spec.
2. A **driver** puts its implementation of the generated API into the project,
   builds the project, and starts the server on a port that the suite gives. The
   server serves the API under `/api/v1`.
3. For each case, the suite announces the case to the driver, then sends the
   case's requests and records each response.
4. The implementation records what each call received against the current case.
   It returns the values that the case expects the server to write.
5. The suite reads the driver's results, then asserts on the statuses, the calls
   and the responses of each case.

A driver's **harness** serves the control endpoints under `/__conformance`, outside
the API:

- `POST /__conformance/case` with the case id as the text body makes that case the
  current case.
- `GET /__conformance/results` responds with the calls of each case, as JSON.

The suite copies the implementation into the generated project, so the project's
own compiler checks it against the generated types. An implementation that a
developer cannot write then fails the build.

### What an implementation reports

Each server gives the implementation its arguments in its own way. So an
implementation reports what it received in one form, which the cases expect:

- `received` is an object. A parameter appears under the name that the spec gives
  it, such as `X-Text`. A request body appears under `body`.
- A value that the request did not give stays absent. A value that the request
  gave as null is `null`.
- A date-time is ISO 8601 text, and a date is `YYYY-MM-DD`. The cases compare a
  date-time by its instant, so any offset is acceptable.
- Binary content is base64 text. A file part is an object with the base64 text of
  its content under `content`.
- A model is the JSON that the server would write for it.

## Running it

In this repository, build this package first. A generator package reads the driver
sources from this package's directory.

```
pnpm --filter @openapi-generator-plus/server-conformance build
pnpm --filter @openapi-generator-plus/java-cxf-cdi-server-generator test
```

The JAX-RS driver needs `mvn` and a JDK on the `PATH`. The suite does not run when
the environment variable `SKIP_COMPILE` is set, because it needs a built server.

To see why a known defect fails, run the suite with the environment variable
`SERVER_CONFORMANCE_IGNORE_DEFECTS=1`. Each known defect then runs as an ordinary
test.

## Adding a generator

Add a spec file in the generator package that runs every suite:

```ts
import { runServerConformanceTests } from '@openapi-generator-plus/server-conformance/dist/testing'
import { SUITES } from '@openapi-generator-plus/server-conformance/dist/suites'
import createGenerator from '..'
import { DEFAULT_CONFIG } from './common'

for (const suite of SUITES) {
	runServerConformanceTests({
		createGenerator,
		driver: 'jaxrs-server',
		config: DEFAULT_CONFIG,
		suite,
	})
}
```

A generator that shares an API shape with an existing driver needs nothing else. A
generator with a new shape needs a harness and one implementation per suite in
`drivers/<family>/`, and an entry in `DRIVERS` in `src/drivers.ts`.

The `jaxrs-server` driver serves the CXF CDI and the CXF Spring servers. It gives
each generated resource the driver's service, and runs the generated application in
CXF with Jetty, without a CDI or a Spring container.

### A driver outside this repository

A generator in another repository keeps its driver there, beside the generator that
it serves. Pass the driver itself in place of a name. A `ServerConformanceDriver`
has a `name`, an `install` that puts the implementation into the generated project,
and a `start` that builds the project and starts the server. `startServerProcess`
helps to start the server as a process that the suite can stop.

The cases do not name an outside driver, so the caller gives its known defects and
its skipped cases instead, by case id, with the `knownDefects` and `skipCases`
options. The suite fails when an id names no case, so an entry cannot outlive its
case.

## Adding a case

Add the case to the suite's cases file, then add any new operation to the
implementation of every driver family. A driver can read the current case, so an
operation can return a different response for each case.

Give each case the statuses and the operations that it expects. The suite checks
those, so `expectCalls` and `expectResponses` only have to assert on what a call
received or what a response carries.

Keep one concern in each case. A case that checks one parameter of an operation
picks that parameter from what the implementation received. So a defect in another
parameter does not hide the result.

## Known defects

A case may carry `knownDefects`, which names the drivers that fail it and why. The
suite expects such a test to **fail**. So a known defect keeps the suite green, and
the suite reports as soon as someone fixes the generator. Remove the entry with the
fix.

A case may also carry `skipDrivers`, for a server that cannot express the case at
all. Use `skipDrivers` only for that, never to accept a defect.
