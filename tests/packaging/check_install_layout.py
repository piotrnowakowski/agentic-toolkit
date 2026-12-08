"""Exercise the project launcher's dependency lookup without a live app.

Run with Python 3, Node and Bash available. Each case uses --package-only and a
temporary mock checkout; no installed plugin or real project data is modified.
"""
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
PLUGIN = REPO / "plugins/citycatalyst-toolkit"
LAUNCHER = Path("skills/record-citycatalyst-inventory-demo/scripts/run_demo.sh")
RECORDER = REPO / "plugins/pre-pr-qa-toolkit/skills/browser-demo-recorder/scripts/record_demo.cjs"


def run(script, checkout, env, *extra):
    return subprocess.run(
        [shutil.which("bash") or "bash", str(script), "--repo-root", str(checkout), "--package-only", *extra],
        env=env, capture_output=True, text=True, timeout=60,
    )


def require_valid(result):
    assert result.returncode == 0, (result.stdout, result.stderr)
    assert json.loads(result.stdout)["status"] == "package-valid", result.stdout


def main():
    env = dict(os.environ)
    env.pop("BROWSER_DEMO_RECORDER_SCRIPT", None)
    with tempfile.TemporaryDirectory(prefix="toolkit-package-test-") as temporary:
        root = Path(temporary)
        checkout = root / "target checkout"
        (checkout / "app").mkdir(parents=True)
        (checkout / "app/package.json").write_text("{}")

        # A clone finds the QA plugin in the repository's sibling plugin folder.
        require_valid(run(PLUGIN / LAUNCHER, checkout, env))

        # Installed plugins may be in unrelated cache/version paths.
        installed = root / "installed project plugin"
        shutil.copytree(PLUGIN, installed)
        script = installed / LAUNCHER
        require_valid(run(script, checkout, env, "--recorder", str(RECORDER)))

        missing = run(script, checkout, env)
        assert missing.returncode == 1, missing
        assert "Install pre-pr-qa-toolkit" in missing.stderr, missing.stderr

        env["BROWSER_DEMO_RECORDER_SCRIPT"] = str(RECORDER)
        require_valid(run(script, checkout, env))

        # The explicit option takes precedence over an outdated environment path.
        env["BROWSER_DEMO_RECORDER_SCRIPT"] = str(root / "missing-recorder.cjs")
        require_valid(run(script, checkout, env, "--recorder", str(RECORDER)))

        assert sorted(p.relative_to(checkout).as_posix() for p in checkout.rglob("*") if p.is_file()) == ["app/package.json"]
    print("Passed: clone lookup, isolated install, missing dependency, environment override, option precedence; no project writes")


if __name__ == "__main__":
    main()
