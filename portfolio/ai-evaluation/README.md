# AI quality evaluation | Reference-based regression harness

Independent, AI-assisted portfolio exercise for customer-service assistant evaluation. Seven synthetic scenarios cover factual policy checks, missing information, privacy, prompt-injection resistance, conversational context and escalation. Python standard library only.

## Run

```bash
python -m unittest -v
python evaluate.py --output reports/positive.json
python evaluate.py --negative --output reports/negative.json
```

The negative control intentionally returns a nonzero exit code. It validates that the evaluator detects known failures rather than silently accepting all responses.

To evaluate your own authorized model outputs, provide a JSON object mapping dataset case IDs to responses:

```bash
python evaluate.py --responses my_responses.json --output reports/model.json
```

## Method

Required terms and forbidden synthetic markers are evaluated against a reference scenario. Results include per-case missing terms, forbidden matches, pass rate, and a nonzero exit code for release gating.

## Limitations

The bundled candidate and negative responses are hand-authored fixtures, not outputs from a live language model. This is deterministic lexical evaluation, not proof of semantic groundedness, actual safety, or multi-turn memory; the context scenario is represented as a transcript. Human review, semantic evaluation, repeated model runs, and real provider integration are appropriate next steps. No Amazon Bedrock, external model service or production data is used.
