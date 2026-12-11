# RxJS RKU — Reactive Knowledge Units

> Describe the behavior independently of the technology that implements it.

A **Reactive Knowledge Unit (RKU)** is a structured description of a reactive behavior: what flows, what controls it, what is remembered, how the behavior reacts to events, and when execution ends. RxJS operators are concrete realizations of these behaviors, not their definitions.

This repository is the human-readable companion to [rxjs-rag/knowledge/rkus.json](https://github.com/hansschenker/rxjs-rag/blob/main/knowledge/rkus.json), the machine-readable semantic knowledge used by the [RxJS Construction Engine](https://github.com/hansschenker/rxjs-cse).

## Browse the behavior cards

[**Reactive Knowledge Unit catalog**](cards/README.md) — one card per reviewed canonical RKU, including the six baseline records and the five OP-01 records.

Each card begins with a technology-neutral behavioral contract. The RxJS 7.8.2 binding, reviewed scope, limitations, semantic identity, examples and provenance are shown separately. The notation T* means zero or more values; R? means zero or one result; ! means exactly one under the stated successful termination conditions. These cardinalities do not independently promise completion.

## Card contract

| Dimension | Question |
| --- | --- |
| Intention | What behavior is required? |
| Topology | How many external data inputs and outputs? |
| Input | What values or events enter? |
| Output | What values or events leave? |
| Control | Which function, parameter, event or condition governs execution? |
| Trigger | When is a reaction initiated? |
| State | What must be remembered for each connection? |
| Behavior | What happens when the triggering event occurs? |
| Decision | When is a result or admission decision made? |
| Completion | When does normal execution end? |
| Failure | How are errors handled? |
| Cancellation | What work or delivery is stopped? |
| Scheduling | Does this behavior introduce scheduling? |
| Sharing | Is execution shared, replayed or independent? |

Control is deliberately distinct from input: a predicate, projection, configuration value or separate control signal governs the handling of the data. No extra data-flow port is implied by a function parameter.

## One knowledge unit, two representations

```mermaid
flowchart TD
  T["Operator Semantic Template (rxjs-ops)"] --> J["Canonical RKU JSON (rxjs-rag)"]
  J --> M["Machine-readable retrieval and reasoning"]
  J --> P["Reviewed neutral presentation facets"]
  P --> H["Human-readable RKU cards (rxjs-rku)"]
  M --> C["Construction Engine"]
  H --> U["Learning and semantic review"]
```

The current machine record is RxJS-version-specific. Its technology-neutral description is a semantic projection, **not** a claim that another implementation has identical scheduling, error or cancellation semantics. Neutral facets in `data/behavior-facets.json` supplement the existing schema; they are reviewed against the canonical record, not a second authoritative specification. The underlying seven-perspective RKU schema is unchanged.

## Synchronization rule for each operator session

1. Review the pinned implementation and evidence using the [Operator Semantic Template](https://github.com/hansschenker/rxjs-ops/blob/main/templates/operator-semantic-template.md).
2. Update the canonical [RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/main/knowledge/rkus.json) and record validation status.
3. In this repository, review the neutral facets for every new or changed canonical RKU. Update the [source manifest](data/source.json) with the exact source commit and blob SHA.
4. Render and check the catalog using the matching source JSON; commit the cards, facets and manifest together. Link the card from the operator session report. A verified alias references the canonical card rather than duplicating it.
5. Report both commits, coverage and any verification limitations. If either side cannot be updated, report the mismatch instead of claiming synchronization.

```sh
# Export the exact source JSON named in data/source.json from a local rxjs-rag checkout.
node scripts/render.mjs /path/to/rkus.json
node scripts/render.mjs /path/to/rkus.json --check
```

The renderer is dependency-free (Node.js). It checks one-to-one coverage, required facets and source provenance. Synchronization is an explicit session step, not an unattended background service. Runtime verification of behavior remains the responsibility of the source project.

## Related projects

- [rxjs-rag](https://github.com/hansschenker/rxjs-rag) — machine-readable semantic retrieval.
- [rxjs-ops](https://github.com/hansschenker/rxjs-ops) — Operator Semantic Template.
- [rxjs-vocabulary](https://github.com/hansschenker/rxjs-vocabulary) — topology, family, strategy and parameterization.
- [rxjs-semantic-topology](https://github.com/hansschenker/rxjs-semantic-topology) — semantic relationships.
- [rob-sn](https://github.com/hansschenker/rob-sn) — succinct state-transition and action-policy notation.
- [rxjs-cse](https://github.com/hansschenker/rxjs-cse) · [rxjs-cse-plan](https://github.com/hansschenker/rxjs-cse-plan) — reactive workflow construction.

## Contributors

Hans Schenker — project direction, reactive semantics and collaborative design.  
ChatGPT (OpenAI GPT-6.2) — co-author, semantic card design, documentation and tooling.
