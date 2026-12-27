# Check whether every value satisfies a predicate

**Reactive Knowledge Unit** · `operator.every`

> Establish whether all observed values satisfy a condition.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Evaluation |
| **Transformation** | Cardinality and type — sequence becomes one Boolean decision. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — values and terminal signals. |
| **Output** | boolean? — false at first counterexample, true on normal completion with none. |
| **Control** | Required predicate (value, index, source); optional predicate context. |
| **Time dependency** | First failed predicate establishes false; normal completion establishes true. No scheduling introduced. |
| **Internal state** | Source index; no retained collection or explicit result accumulator. |
| **Sharing** | No implicit sharing or replay; execution and operator-owned state are per connection. |
| **Cancellation** | First counterexample closes upstream; cancellation produces no Boolean. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Test each value. Emit false and terminate on the first failed test; emit true when normal completion occurs without any failure.

**Decision:** False needs one counterexample. True requires normal completion. Empty input is true (vacuous truth).

**Completion:** Complete immediately after Boolean result; a still-open all-passing sequence does not establish true.

**Failure:** Source/predicate failures propagate rather than becoming false; the RxJS Boolean overload has a documented empty-input typing limitation.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `every` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Evaluate |
| **Variant** | Check whether every value satisfies a predicate |
| **Parameterization** | Required predicate; optional deprecated thisArg. Boolean constructor tests truthiness. The 7.8.2 Boolean overload may narrow an all-falsy input type to false, although an empty such sequence emits true at runtime. |
| **Reviewed scope** | Ordinary non-reentrant delivery; callable predicate including Boolean; runtime contract takes precedence over the overly narrow Boolean overload for empty all-falsy-typed sources. |
| **Validation status** | reviewed |

**Canonical behavior:** Evaluate predicate(value,index,source) on each arrival with zero-based index and optional thisArg. On first falsy predicate result emit false and complete, closing upstream. If source completes normally without a counterexample emit true and complete, including empty input (vacuous truth). An indefinitely open source without a counterexample cannot establish true. Source/predicate failure propagates rather than producing false. Cancellation produces no Boolean.

**Qualification:** Evaluate predicate(value,index,source) on each arrival with zero-based index and optional thisArg. On first falsy predicate result emit false and complete, closing upstream. If source completes normally without a counterexample emit true and complete, including empty input (vacuous truth). An indefinitely open source without a counterexample cannot establish true. Source/predicate failure propagates rather than producing false. Cancellation produces no Boolean. No scheduling or implicit sharing is introduced. Operator-owned state is per connection. Ordinary non-reentrant delivery; callable predicate including Boolean; runtime contract takes precedence over the overly narrow Boolean overload for empty all-falsy-typed sources. Completion profile (0.8.0): If still active, completion establishes no counterexample was observed and emits true, even for empty input. First failed predicate would have emitted false and completed earlier.

**Select when:** Determine whether all source values satisfy a predicate; reject immediately on the first counterexample. Evaluate predicate(value,index,source) on each arrival with zero-based index and optional thisArg. On first falsy predicate result emit false and complete, closing upstream. If source completes normally without a counterexample emit true and complete, including empty input (vacuous truth). An indefinitely open source without a counterexample cannot establish true. Source/predicate failure propagates rather than producing false. Cancellation produces no Boolean. No scheduling or implicit sharing is introduced. Operator-owned state is per connection. Ordinary non-reentrant delivery; callable predicate including Boolean; runtime contract takes precedence over the overly narrow Boolean overload for empty all-falsy-typed sources.

**Exclude when:** Need per-value validity, at least one qualifying value, nonempty universal success, or all violations rather than early rejection.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes-without-counterexample` |
| **Action** | `emit-true-and-complete` |
| **Knowledge** | `no-counterexample` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Quality control | check whether every value satisfies a predicate | Inspection results | False at first failed inspection; true only after normal completion with no failures, including zero inspections. |

## Related behavior

- [isEmpty](isEmpty.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.
- [count](count.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.
- [filter](filter.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.
- [single](single.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.
- [reduce](reduce.md) — contrast aggregation, result or decision policy. Distinguish initial state, retained memory, result shape, release condition and empty-input behavior.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `operator.every`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/every.ts) — implementation blob `a6a86bfd8b887fd1df6838fc72fa8a89bd9192b9`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/every-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios reviewed; scoped OP-06 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-06 report for verification. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
