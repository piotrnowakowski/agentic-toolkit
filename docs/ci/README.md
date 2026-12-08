# Cross-platform evidence checks

`evidence.yml` is a ready-to-enable GitHub Actions workflow for Linux and Windows. It installs pinned Playwright and video tools, then exercises cropping, clean mobile screenshots, CSV parsing, navigation aids, preserved recording takes, MP4 conversion and captioned rendering. Project-plugin Bash packaging checks run on Linux only.

To enable it, place the file at `.github/workflows/evidence.yml` using a GitHub connection authorized to update workflows. It runs on pull requests, pushes to main and manual dispatch, with read-only repository permissions.

Publishing the workflow from this session was rejected because the connected OAuth app lacks the `workflow` scope. The configuration is preserved here; it has **not run on Windows**. Linux helper and agent runs are documented in `benchmarks/integration-repair/`. A configured workflow is not execution evidence.
