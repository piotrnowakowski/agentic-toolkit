#!/usr/bin/env python3
"""Fail unless a reconstructed PR stack preserves the original PR exactly.

Usage: python3 verify_preserved_split.py ORIGINAL_BASE ORIGINAL_HEAD STACK_BASE LAYER1 LAYER2 [... LAYER5]
Run inside the repository. Prints a JSON summary and exits 0 only when:
- the stack changes the same paths as the original PR,
- the top layer has the original contents for every PR path,
- each layer descends from the previous one and is not empty,
- the union of layer changes equals the original path set.
"""
import json
import subprocess
import sys


def git(*args, ok=(0,)):
    result = subprocess.run(["git", *args], capture_output=True, text=True)
    if result.returncode not in ok:
        sys.exit(f"git {' '.join(args)} failed ({result.returncode}): {result.stderr.strip()}")
    return result


def commit(ref):
    return git("rev-parse", "--verify", f"{ref}^{{commit}}").stdout.strip()


def changed(a, b):
    return sorted(set(filter(None, git("diff", "--name-only", "--no-renames", f"{a}..{b}", "--").stdout.splitlines())))


def same(expected, actual, what):
    if expected != actual:
        missing, extra = sorted(set(expected) - set(actual)), sorted(set(actual) - set(expected))
        sys.exit(f"{what} path set differs.\nmissing: {missing}\nextra: {extra}")


def main(argv):
    if not 5 <= len(argv) <= 8:
        sys.exit(__doc__)
    base, head, stack_base = (commit(r) for r in argv[:3])
    layers = [commit(r) for r in argv[3:]]

    original = changed(base, head)
    if not original:
        sys.exit("The original PR range contains no changed paths.")
    top = layers[-1]
    same(original, changed(stack_base, top), "Original PR versus reconstructed stack")

    content = git("diff", "--quiet", head, top, "--", *original, ok=(0, 1))
    if content.returncode == 1:
        delta = git("diff", "--name-status", "--no-renames", head, top, "--", *original).stdout
        sys.exit(f"The reconstructed top does not preserve the original contents.\n{delta}")

    previous, union, summary = stack_base, set(), []
    for position, layer in enumerate(layers, 1):
        if git("merge-base", "--is-ancestor", previous, layer, ok=(0, 1)).returncode:
            sys.exit(f"Layer {position} does not descend from the previous layer.")
        if git("diff", "--quiet", previous, layer, "--", ok=(0, 1)).returncode == 0:
            sys.exit(f"Layer {position} is empty.")
        paths = changed(previous, layer)
        union.update(paths)
        summary.append({"position": position, "commit": layer, "parent_layer": previous,
                        "changed_path_count": len(paths), "changed_paths": paths})
        previous = layer
    same(original, sorted(union), "Original PR versus union of layer changes")

    print(json.dumps({"ok": True, "original_base": base, "original_head": head, "stack_base": stack_base,
                      "stack_top": top, "changed_path_count": len(original), "changed_paths": original,
                      "layers": summary}, indent=2))


if __name__ == "__main__":
    main(sys.argv[1:])
