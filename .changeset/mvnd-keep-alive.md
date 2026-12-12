---
"@openapi-generator-plus/java-jaxrs-generator-common": patch
---

Allow the Maven Daemon 60 seconds without a keep-alive message in `runMaven`

The Maven Daemon client stopped a build when the daemon was silent for 3 seconds, which a busy CI runner can pass while many builds run at the same time. `runMaven` now allows 60 seconds.
