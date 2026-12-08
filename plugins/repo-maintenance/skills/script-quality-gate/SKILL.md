---
name: script-quality-gate
description: Review a new or changed runnable Python script or CLI entrypoint for packaging, documented inputs and outputs, import-time behavior, logging, and executable usage examples.
---

# Python script quality gate

- Follow the repository's existing entrypoint, packaging and CLI conventions. For a small standalone CLI with no established framework, use `argparse`, put execution in `main()`, and guard direct execution with `if __name__ == "__main__"`.
- Keep imports free of work such as writes, network calls and argument parsing. Preserve the entrypoint and public CLI behavior existing callers rely on.
- Document the purpose, input shapes, required environment settings, outputs and side effects. Include a command that works from the documented working directory. Check CLI options and defaults against `--help`. Use placeholders for secret values.
- Keep diagnostics consistent with the repository's logging conventions. Preserve stdout for documented output such as JSON when callers parse it. Use the project's path conventions for paths supplied by callers and for packaged resources.
- Exercise the normal entrypoint with a representative input. For commands with external effects, use a local fixture or a supported dry run for the check. If the CLI contract changed, check the associated documentation using `docs-after-change`.
