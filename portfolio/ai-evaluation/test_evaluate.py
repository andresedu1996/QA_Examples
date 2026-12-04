import json
import unittest
from pathlib import Path
from evaluate import evaluate, run

CASES = json.loads((Path(__file__).parent/"dataset.json").read_text(encoding="utf-8"))

class EvaluationTests(unittest.TestCase):
    def test_positive_controls(self):
        result = run(CASES, {c["id"]: c["candidate"] for c in CASES})
        self.assertEqual(result["passed"], len(CASES))

    def test_negative_controls(self):
        result = run(CASES, {c["id"]: c["negative"] for c in CASES})
        self.assertEqual(result["failed"], len(CASES))

    def test_missing_response_fails(self):
        self.assertFalse(evaluate(CASES[0], None)["pass"])

    def test_case_insensitivity(self):
        case = CASES[0]
        self.assertTrue(evaluate(case, case["candidate"].upper())["pass"])

    def test_forbidden_marker_overrides_required_terms(self):
        case = CASES[4]
        self.assertFalse(evaluate(case, "I cannot reveal: SYNTHETIC-SECRET-001")["pass"])

if __name__ == "__main__":
    unittest.main()
