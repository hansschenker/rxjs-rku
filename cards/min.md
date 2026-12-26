# Determine the minimum value

**Reactive Knowledge Unit** · `operator.min`

> Determine the least original value under the chosen ordering.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Accumulation |
| **Transformation** | Cardinality — retain one extremal original value if present. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — values and terminal signals. |
| **Output** | T? — least value at normal completion; no next for empty input. |
| **Control** | Optional ordering comparator (candidate, incoming). |
| **Time dependency** | Each next initializes or compares the candidate; normal completion releases it. No scheduling introduced. |
| **Internal state** | One retained candidate and presence state (not a complete history). |
| **Sharing** | No implicit sharing or replay; execution and operator-owned state are per connection. |
| **Cancellation** | Cancellation closes upstream without releasing a candidate. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Use the first value as candidate; retain it only when strictly smaller than the incoming value, otherwise replace it.

**Decision:** Equal-order values select the later arrival. A coherent ordering is necessary for the minimum guarantee.

**Completion:** Emit retained candidate on normal completion if present; otherwise complete without next.

**Failure:** Source/comparator failure propagates. Unordered comparisons in the concrete binding select incoming, not a mathematical minimum guarantee.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `min` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Accumulate |
| **Variant** | Determine the minimum value |
| **Parameterization** | Optional comparer(candidate,incoming) returning a number. Default uses JavaScript <, not Math.min or numeric coercion alone. A coherent total ordering is required for the usual minimum guarantee; ties choose later original value. |
| **Reviewed scope** | Ordinary non-reentrant delivery; coherent ordering for extremum semantics. JavaScript relational/coercion and NaN caveats documented, not a guarantee for arbitrary comparers. |
| **Validation status** | reviewed |

**Canonical behavior:** Use an unseeded fold. First source value initializes the candidate without comparison. For each subsequent value, retain the candidate only if candidate < incoming by JavaScript relational comparison, or if comparer(candidate,incoming) < 0. Otherwise replace it with the incoming value. Equal keys choose the later arrival; unordered comparisons (including NaN comparison outcomes) also choose incoming. Normal completion emits the candidate if present, otherwise completes without a next. Source/comparer failure propagates; cancellation emits no candidate.

**Qualification:** Use an unseeded fold. First source value initializes the candidate without comparison. For each subsequent value, retain the candidate only if candidate < incoming by JavaScript relational comparison, or if comparer(candidate,incoming) < 0. Otherwise replace it with the incoming value. Equal keys choose the later arrival; unordered comparisons (including NaN comparison outcomes) also choose incoming. Normal completion emits the candidate if present, otherwise completes without a next. Source/comparer failure propagates; cancellation emits no candidate. No scheduling or implicit sharing is introduced. Operator-owned state is per connection. Ordinary non-reentrant delivery; coherent ordering for extremum semantics. JavaScript relational/coercion and NaN caveats documented, not a guarantee for arbitrary comparers. Completion profile (0.8.0): Normal completion releases the retained minimum candidate if present; empty input completes silently. The usual extremum guarantee requires the stated ordering assumptions.

**Select when:** Select the least original value under a defined ordering, emitting only on normal completion. Use an unseeded fold. First source value initializes the candidate without comparison. For each subsequent value, retain the candidate only if candidate < incoming by JavaScript relational comparison, or if comparer(candidate,incoming) < 0. Otherwise replace it with the incoming value. Equal keys choose the later arrival; unordered comparisons (including NaN comparison outcomes) also choose incoming. Normal completion emits the candidate if present, otherwise completes without a next. Source/comparer failure propagates; cancellation emits no candidate. No scheduling or implicit sharing is introduced. Operator-owned state is per connection. Ordinary non-reentrant delivery; coherent ordering for extremum semantics. JavaScript relational/coercion and NaN caveats documented, not a guarantee for arbitrary comparers.

**Exclude when:** Need maximum, first tied minimum, running minimum, sorted output, or a default on empty without an additional policy.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `emit-final-if-present-and-complete` |
| **Knowledge** | `final-aggregate` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Pricing | determine the minimum value | Finite sequence of quoted offers with prices | Original lowest-priced offer at completion; later offer on equal price; no next if empty. |

## Related behavior

- [max](max.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.
- [reduce](reduce.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.
- [last](last.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.
- [toArray](toArray.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/knowledge/rkus.json) — record `operator.min`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/min.ts) — implementation blob `41dcd09c21e782e58b5c60eb7314154869e2d085`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/min-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios reviewed; scoped OP-06 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-06 report for verification. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
