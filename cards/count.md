# Count eligible values

**Reactive Knowledge Unit** · `operator.count`

> Count all or qualifying values, reporting the final count.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Accumulation |
| **Transformation** | Cardinality and type — sequence becomes a single numeric count. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — values and terminal signals. |
| **Output** | number? — one final count on normal completion, none on failure or cancellation. |
| **Control** | Optional eligibility predicate (value, index); absent predicate counts all values. |
| **Time dependency** | Each next updates the count; normal completion releases it. No scheduling introduced. |
| **Internal state** | Count initialized to zero and source index; constant number of state slots. |
| **Sharing** | No implicit sharing or replay; execution and operator-owned state are per connection. |
| **Cancellation** | Cancellation closes upstream without emitting a partial count. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Start at zero; increment for each qualifying arrival. Count all arrivals when no predicate is supplied.

**Decision:** The final count is established only at completion. Every arrival advances the predicate index.

**Completion:** Emit the final count once and complete, including zero when empty or no values qualify.

**Failure:** Propagate source/predicate failure without a partial count. The concrete Number representation has finite integer precision.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `count` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Accumulate |
| **Variant** | Count eligible values |
| **Parameterization** | Optional predicate(value,index); no source or thisArg parameter. Number arithmetic, exact integer count within the safe integer range. |
| **Reviewed scope** | Ordinary non-reentrant delivery; finite sequence for terminal success; counts within Number safe integer range for exact integer interpretation. |
| **Validation status** | reviewed |

**Canonical behavior:** Initialize a numeric accumulator to zero per subscription. For each source next, increment by one if no predicate is supplied or predicate(value,index) is truthy; otherwise keep the count. The index counts all source arrivals, not just matches. Emit the accumulated count on normal completion, including zero for empty input or no matches. Source/predicate failure propagates without a partial count; cancellation produces no result.

**Qualification:** Initialize a numeric accumulator to zero per subscription. For each source next, increment by one if no predicate is supplied or predicate(value,index) is truthy; otherwise keep the count. The index counts all source arrivals, not just matches. Emit the accumulated count on normal completion, including zero for empty input or no matches. Source/predicate failure propagates without a partial count; cancellation produces no result. No scheduling or implicit sharing is introduced. Operator-owned state is per connection. Ordinary non-reentrant delivery; finite sequence for terminal success; counts within Number safe integer range for exact integer interpretation. Completion profile (0.8.0): Normal completion releases the final count, including zero for empty input or no matches. No partial count on error/cancellation.

**Select when:** Count all source values or those satisfying an optional predicate and emit the final count on normal completion. Initialize a numeric accumulator to zero per subscription. For each source next, increment by one if no predicate is supplied or predicate(value,index) is truthy; otherwise keep the count. The index counts all source arrivals, not just matches. Emit the accumulated count on normal completion, including zero for empty input or no matches. Source/predicate failure propagates without a partial count; cancellation produces no result. No scheduling or implicit sharing is introduced. Operator-owned state is per connection. Ordinary non-reentrant delivery; finite sequence for terminal success; counts within Number safe integer range for exact integer interpretation.

**Exclude when:** Need a running count before completion, an immediate existence result, or exact unbounded integer arithmetic.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `emit-final-and-complete` |
| **Knowledge** | `final-aggregate` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Inventory | count all source values | Finite sequence of inspected items | One final number, zero when no item qualifies. |

## Related behavior

- [reduce](reduce.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.
- [scan](scan.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.
- [every](every.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.
- [isEmpty](isEmpty.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.
- [toArray](toArray.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/knowledge/rkus.json) — record `operator.count`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/count.ts) — implementation blob `8b764f8332537c8475ec3b78577f98bf38ff7720`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/count-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios reviewed; scoped OP-06 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-06 report for verification. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
