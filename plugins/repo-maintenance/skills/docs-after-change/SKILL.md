---
name: docs-after-change
description: Check documentation affected by a code, configuration, deployment, or schema change. Use when implementation work changes a documented workflow or contract, or when asked to check documentation impact after a change.
---

# Documentation after a change

1. Read the diff and the repository's documentation conventions. Identify changes to public behavior, setup, CLI commands and flags, environment variables, outputs, build and test procedures, service boundaries, or data flow.
2. Locate the documentation that describes each affected contract. Check entrypoint help and docstrings for inputs, outputs, and side effects. Check setup and deployment docs for flags and configuration. Check architecture docs and diagrams for changed responsibilities or data flow.
3. Update inaccurate statements and examples at their source. Keep terminology, paths and flags consistent across linked documents. Use placeholders for secret values. Verify commands, flags and paths against the implementation or supported help output.
4. Report material documentation changes and their reasons. If the affected documentation still matches the implementation, report what you checked.

Limit the pass to the changed behavior and the docs that describe it.
