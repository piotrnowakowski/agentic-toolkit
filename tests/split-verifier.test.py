"""Check verify_preserved_split.py accepts an exact split and rejects a lossy one.

Run: python3 tests/split-verifier.test.py  (needs git; works in Bash and PowerShell)
"""
import subprocess
import sys
import tempfile
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "plugins/pre-pr-qa-toolkit/skills/gh-split-stacked-pr/scripts/verify_preserved_split.py"


def git(cwd, *args):
    return subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t", *args], cwd=cwd,
                          check=True, capture_output=True, text=True).stdout.strip()


def commit(cwd, files, message):
    for name, text in files.items():
        (Path(cwd) / name).write_text(text)
    git(cwd, "add", "-A")
    git(cwd, "commit", "-qm", message)
    return git(cwd, "rev-parse", "HEAD")


def verify(cwd, *refs):
    return subprocess.run([sys.executable, str(SCRIPT), *refs], cwd=cwd, capture_output=True, text=True)


with tempfile.TemporaryDirectory() as repo:
    git(repo, "init", "-q")
    base = commit(repo, {"a.txt": "a\n", "b.txt": "b\n"}, "base")
    head = commit(repo, {"a.txt": "a2\n", "b.txt": "b2\n"}, "pr")
    git(repo, "checkout", "-q", "--detach", base)
    layer1 = commit(repo, {"a.txt": "a2\n"}, "layer 1")
    layer2 = commit(repo, {"b.txt": "b2\n"}, "layer 2")
    good = verify(repo, base, head, base, layer1, layer2)
    assert good.returncode == 0 and '"ok": true' in good.stdout, good

    git(repo, "checkout", "-q", "--detach", layer1)
    lossy = commit(repo, {"b.txt": "b-typo\n"}, "lossy layer 2")
    bad = verify(repo, base, head, base, layer1, lossy)
    assert bad.returncode != 0 and "does not preserve" in bad.stderr, bad

print("split verifier: ok")
