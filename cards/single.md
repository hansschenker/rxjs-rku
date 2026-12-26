# Require exactly one eligible value

**Reactive Knowledge Unit** · `operator.single`

> Require exactly one eligible value, not simply the first or last.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Lifetime — Validation |
| **Transformation** | Cardinality — at most one successful output; rejects missing or multiple matches. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | T? — exactly one eligible value on successful completion; none on failure or cancellation. |
| **Control** | Optional eligibility predicate; without it every source next qualifies. |
| **Time dependency** | Second eligible next establishes failure immediately; normal completion establishes success or absence. No scheduling introduced. |
| **Internal state** | One candidate, candidate-presence flag, seen-input flag and optional predicate index. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Second eligible next terminates with error and closes upstream; cancellation produces no result. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Retain first eligible value; reject a second. At normal completion, emit sole candidate or fail if none.

**Decision:** One match is insufficient for success before completion. Empty source and nonempty source with zero matches are distinct.

**Completion:** After normal completion with exactly one match; no success on an unending source.

**Failure:** Source/predicate errors propagate. RxJS: EmptyError for empty source, NotFoundError for nonempty no-match, SequenceError at second match.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `single` |
| **Version** | 7.8.2 |
| **Semantic family** | LIF |
| **Strategy** | LIF.Validate |
| **Variant** | Require exactly one eligible value |
| **Parameterization** | Optional predicate; absent predicate accepts every value. No default or thisArg parameter. Matching undefined is a valid unique candidate because presence has a separate flag. |
| **Reviewed scope** | Ordinary non-reentrant delivery; optional predicate, no default; exactly one match rather than exactly one input when predicate present. |
| **Validation status** | reviewed |

**Canonical behavior:** Track whether any source value arrived, whether an eligible value exists, and its value; optional predicate receives zero-based source index. First match is retained without emitting. Second match signals SequenceError immediately and closes the connection. On normal completion, one match emits and completes; zero input signals EmptyError, nonempty input with zero matches signals NotFoundError. Source/predicate failure propagates. Cancellation produces no result; noncompletion cannot confirm uniqueness.

**Qualification:** Track whether any source value arrived, whether an eligible value exists, and its value; optional predicate receives zero-based source index. First match is retained without emitting. Second match signals SequenceError immediately and closes the connection. On normal completion, one match emits and completes; zero input signals EmptyError, nonempty input with zero matches signals NotFoundError. Source/predicate failure propagates. Cancellation produces no result; noncompletion cannot confirm uniqueness. No scheduling or implicit sharing is introduced; state belongs to each connection. Ordinary non-reentrant delivery; optional predicate, no default; exactly one match rather than exactly one input when predicate present. Completion profile (0.8.0): Completion can confirm exactly one qualifying candidate, emit it, and complete; empty input signals EmptyError, nonempty no-match input NotFoundError. A second match errors immediately, before completion.

**Select when:** Require exactly one eligible value in a sequence; reject a second match immediately and release a unique candidate only at completion. Track whether any source value arrived, whether an eligible value exists, and its value; optional predicate receives zero-based source index. First match is retained without emitting. Second match signals SequenceError immediately and closes the connection. On normal completion, one match emits and completes; zero input signals EmptyError, nonempty input with zero matches signals NotFoundError. Source/predicate failure propagates. Cancellation produces no result; noncompletion cannot confirm uniqueness. No scheduling or implicit sharing is introduced; state belongs to each connection. Ordinary non-reentrant delivery; optional predicate, no default; exactly one match rather than exactly one input when predicate present.

**Exclude when:** Need first/last irrespective of multiplicity, a default on absence or positive success before completion.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `emit-unique-or-error` |
| **Knowledge** | `uniqueness-or-absence` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Data validation | require exactly one eligible value | Records matching a unique business key | Emit unique matching record at completion; fail early on a second match; distinguish empty input and no match. |

## Related behavior

- [find](find.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.
- [first](first.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.
- [last](last.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.
- [isEmpty](isEmpty.md) — contrast decision, result or absence policy. Inspect decision point, result shape, absence and excess-match outcomes rather than operator names.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/knowledge/rkus.json) — record `operator.single`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/single.ts) — implementation blob `59c21c571e6cfaf560fe63798f941b804dd31fb6`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/single-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation inspected and upstream test scenarios reviewed; scoped OP-05 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
