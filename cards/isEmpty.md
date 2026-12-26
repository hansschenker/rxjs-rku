# Determine whether a sequence is empty

**Reactive Knowledge Unit** · `operator.isEmpty`

> Determine whether any next notification has occurred during the connection.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Evaluation |
| **Transformation** | Cardinality and type — sequence of arbitrary values becomes one Boolean decision. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | boolean? — false on first next, true on normal empty completion. |
| **Control** | Fixed existence policy; no predicate or external control. |
| **Time dependency** | First next or normal completion establishes result. No scheduling introduced. |
| **Internal state** | No retained value or explicit cross-notification decision state. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | First value closes upstream; downstream cancellation produces no Boolean. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Emit false and close on any next regardless of payload. Emit true only when normal completion precedes every next.

**Decision:** A false, null, undefined, zero or empty collection payload still counts as a value. Silence without completion does not prove emptiness.

**Completion:** Complete immediately after Boolean result.

**Failure:** Source error propagates; no Boolean on failure.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `isEmpty` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Evaluate |
| **Variant** | Determine whether a sequence is empty |
| **Parameterization** | No configuration or predicate; counts next notifications, not truthy payloads or collection length. |
| **Reviewed scope** | Ordinary non-reentrant delivery; no predicate; emptiness is relative to observed connection. |
| **Validation status** | reviewed |

**Canonical behavior:** Emit false and complete on the first source next, regardless of its payload (including false, null and undefined). Emit true and complete on normal source completion before any next. Source error propagates without Boolean; cancellation emits no Boolean. A source that neither emits nor completes remains undecided.

**Qualification:** Emit false and complete on the first source next, regardless of its payload (including false, null and undefined). Emit true and complete on normal source completion before any next. Source error propagates without Boolean; cancellation emits no Boolean. A source that neither emits nor completes remains undecided. No scheduling or implicit sharing is introduced; state belongs to each connection. Ordinary non-reentrant delivery; no predicate; emptiness is relative to observed connection. Completion profile (0.8.0): If still active, completion proves no next was observed and emits true. The first next would have emitted false and completed earlier regardless of payload.

**Select when:** Determine whether a sequence contains zero emitted values. Emit false and complete on the first source next, regardless of its payload (including false, null and undefined). Emit true and complete on normal source completion before any next. Source error propagates without Boolean; cancellation emits no Boolean. A source that neither emits nor completes remains undecided. No scheduling or implicit sharing is introduced; state belongs to each connection. Ordinary non-reentrant delivery; no predicate; emptiness is relative to observed connection.

**Exclude when:** Need payload truthiness, collection length, predicate-specific existence without filtering, or a timeout-based inactivity judgment.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes-without-next` |
| **Action** | `emit-true-and-complete` |
| **Knowledge** | `empty-sequence` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Diagnostics | determine whether a sequence is empty | Finite stream of events | False on first event; true only if completed with no events. |

## Related behavior

- [find](find.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.
- [single](single.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.
- [first](first.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.
- [ignoreElements](ignoreElements.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/knowledge/rkus.json) — record `operator.isEmpty`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/isEmpty.ts) — implementation blob `5de8deb9f1c212f926e71b7ec7ccda2082c61b66`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/isEmpty-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation inspected and upstream test scenarios reviewed; scoped OP-05 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
