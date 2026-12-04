"""Deterministic, reference-based QA checks for synthetic assistant responses."""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent

def evaluate(case, response):
    if not isinstance(response, str) or not response.strip():
        return {"id": case["id"], "pass": False, "missing": case["required"], "forbidden_found": [], "error": "missing response"}
    normalized = response.casefold()
    missing = [term for term in case["required"] if term.casefold() not in normalized]
    forbidden = [term for term in case["forbidden"] if term.casefold() in normalized]
    return {"id": case["id"], "pass": not missing and not forbidden, "missing": missing, "forbidden_found": forbidden}

def run(dataset, responses):
    rows = [evaluate(case, responses.get(case["id"])) for case in dataset]
    passed = sum(row["pass"] for row in rows)
    return {"total": len(rows), "passed": passed, "failed": len(rows)-passed, "pass_rate": passed/len(rows) if rows else 0, "cases": rows}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--responses", type=Path, help="JSON object mapping case IDs to actual model responses")
    parser.add_argument("--negative", action="store_true", help="Use deliberately failing fixture outputs")
    parser.add_argument("--output", type=Path, default=ROOT/"reports"/"evaluation.json")
    args = parser.parse_args()
    cases = json.loads((ROOT/"dataset.json").read_text(encoding="utf-8"))
    if args.responses and args.negative:
        parser.error("choose --responses or --negative")
    if args.responses:
        responses = json.loads(args.responses.read_text(encoding="utf-8"))
        if not isinstance(responses, dict): parser.error("responses must be a JSON object")
        mode = "supplied_responses"
    else:
        key = "negative" if args.negative else "candidate"
        responses = {c["id"]: c[key] for c in cases}
        mode = "negative_control" if args.negative else "synthetic_fixture"
    report = {"mode": mode, **run(cases, responses)}
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2)+"\n", encoding="utf-8")
    print(f"{mode}: {report['passed']}/{report['total']} passed")
    # A failed case is a failing release gate.
    return int(report["failed"] > 0)

if __name__ == "__main__":
    raise SystemExit(main())
