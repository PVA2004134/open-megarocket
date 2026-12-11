#!/usr/bin/env python3
"""Check reference/dimensions.toml.

Every entry must have a numeric value, a known unit, a source and a valid status.
"derived" entries must have a formula, and the formula must reproduce the value.
Exits non-zero on any error, so CI fails. Standard library only (Python 3.11+).
"""
from __future__ import annotations

import ast
import operator
import sys
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REF = ROOT / "reference" / "dimensions.toml"
UNITS = {"mm", "deg", "count"}
STATUSES = {"unverified", "sourced", "derived"}
REQUIRED = ("value", "unit", "source", "status")
OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv}


def entries(table: dict, prefix: str = ""):
    """Yield (dotted_name, entry) for every table that holds a `value`."""
    for key, val in table.items():
        if isinstance(val, dict):
            name = f"{prefix}{key}"
            if "value" in val:
                yield name, val
            else:
                yield from entries(val, name + ".")


def evaluate(expr: str, values: dict[str, float]) -> float:
    """Evaluate + - * / over dotted names and numbers, nothing else."""

    def ev(node: ast.AST) -> float:
        if isinstance(node, ast.Expression):
            return ev(node.body)
        if isinstance(node, ast.BinOp) and type(node.op) in OPS:
            return OPS[type(node.op)](ev(node.left), ev(node.right))
        if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
            return float(node.value)
        if isinstance(node, (ast.Name, ast.Attribute)):
            name = ast.unparse(node)
            if name not in values:
                raise ValueError(f"unknown name '{name}'")
            return float(values[name])
        raise ValueError(f"unsupported expression: {ast.unparse(node)}")

    return ev(ast.parse(expr, mode="eval"))


def main() -> int:
    data = tomllib.loads(REF.read_text(encoding="utf-8"))
    items = dict(entries(data))
    values = {name: e.get("value") for name, e in items.items()}
    errors: list[str] = []
    counts = {s: 0 for s in STATUSES}

    for name, e in items.items():
        missing = [k for k in REQUIRED if k not in e or e[k] in ("", None)]
        if missing:
            errors.append(f"{name}: missing {', '.join(missing)}")
            continue
        if not isinstance(e["value"], (int, float)) or isinstance(e["value"], bool):
            errors.append(f"{name}: value must be a number")
        if e["unit"] not in UNITS:
            errors.append(f"{name}: unit '{e['unit']}' not one of {sorted(UNITS)}")
        if e["status"] not in STATUSES:
            errors.append(f"{name}: status '{e['status']}' not one of {sorted(STATUSES)}")
            continue
        counts[e["status"]] += 1
        if e["unit"] == "count" and isinstance(e["value"], float):
            errors.append(f"{name}: a count must be a whole number")
        if e["status"] == "derived":
            if "formula" not in e:
                errors.append(f"{name}: derived values need a formula")
            else:
                try:
                    got = evaluate(e["formula"], values)
                    if abs(got - e["value"]) > 1e-6 * max(1.0, abs(got)):
                        errors.append(f"{name}: formula gives {got:g}, value is {e['value']:g}")
                except ValueError as exc:
                    errors.append(f"{name}: bad formula: {exc}")
        if e["status"] == "sourced" and e["source"].lower().startswith(("to verify", "unknown")):
            errors.append(f"{name}: marked sourced but the source still says '{e['source'][:20]}…'")

    print(f"{len(items)} entries: " + ", ".join(f"{n} {s}" for s, n in sorted(counts.items())))
    if errors:
        print("\nErrors:")
        for err in errors:
            print(f"  ✗ {err}")
        return 1
    print("✓ reference/dimensions.toml is valid")
    return 0


if __name__ == "__main__":
    sys.exit(main())
