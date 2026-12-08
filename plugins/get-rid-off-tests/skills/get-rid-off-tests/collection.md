# Collect test cases

Use the repository's existing runners, dependencies and configuration. In these examples, `reports` is an existing absolute directory for artifacts, `q` is the absolute path to the bundled `scripts/audit_queue.py`, and the shell starts at the repository root.

Collect cases from each runner's configured working directory. Apply the requested test scope, project settings and feature flags. Record failed runs, missing dependencies and config exclusions that leave part of the scope unaccounted for. Keep collector logs separate from JSON reports when possible.

- **Jest:** With a Jest runner that supports `--collectTests`, run its normal command with `--collectTests --runInBand --json --outputFile="$reports/jest.json"`. The queue expects per-case `wouldRun` in this report. Use a manual inventory if the runner has no compatible case-level mode.
- **Playwright:** Run the configured CLI with `test --list --reporter=json` and save stdout to `"$reports/playwright.json"`. Include each relevant project or distinct configuration.
- **pytest:** Run `python -m pytest --collect-only -q` and save the output to `"$reports/pytest.txt"`. Supply the invocation directory relative to the repository root so the queue can resolve the reported node IDs.

Listing modes can import test modules. Use the documented setup for each runner. Where collection would have side effects or is unavailable, build a manual inventory.

For a manual inventory, pass `--inventory` with a JSON array containing one object per case. Each object has a repository-relative `path`, full `name`, `runner` and `status`, with optional `line` and `variant` fields. Set `variant` for distinct configurations when the case is intentionally run more than once. Check source for per-case skip or expected-failure markers when the collector cannot report them.

Initialize the queue with only the reports that belong to the requested scope. The collector flags are repeatable. Add `--gap "reason"` for each unresolved exclusion.

```bash
python3 "$q" --queue "$reports/queue.json" init \
  --jest "$reports/jest.json" --playwright "$reports/playwright.json" \
  --pytest . "$reports/pytest.txt"
python3 "$q" --queue "$reports/queue.json" next
python3 "$q" --queue "$reports/queue.json" record "$reports/results.json"
python3 "$q" --queue "$reports/queue.json" report > "$reports/report.json"
```
