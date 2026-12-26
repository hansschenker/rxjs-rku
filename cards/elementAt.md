# Select a positional value

**Reactive Knowledge Unit** · `operator.elementAt`

> Select a value at a specified zero-based index, requiring a result unless a default is supplied.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Selection |
| **Transformation** | Cardinality — at most one value at a specified position; explicit default may widen the type. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | T? — selected value; missing position on normal completion errors without a default. With D: (T \| D)?. |
| **Control** | Fixed zero-based index i; optional explicitly provided default for absence. |
| **Time dependency** | Each source next advances the index; match determines success, normal completion establishes absence. No scheduling introduced. |
| **Internal state** | Source index and selected-value presence/count state per connection. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Complete and release upstream after the selected value. Downstream cancellation never produces the absence default. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** For nonnegative integer i, ignore other positions and forward the value at i, then complete. On normal completion before i, emit an explicit default or signal a range error.

**Decision:** Position, not a domain predicate, selects the value. Explicit undefined is a supplied default.

**Completion:** After selected value or supplied default. Missing position with no default becomes an error on normal source completion.

**Failure:** Negative index throws synchronously when creating the operator, even with default. Missing position produces ArgumentOutOfRangeError at runtime if no default. Source error propagates rather than emitting default.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `elementAt` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Select |
| **Variant** | Select a positional value |
| **Parameterization** | Required zero-based index; optional default, presence determined by argument count including explicit undefined. Negative index throws at operator construction; noninteger and nonfinite indices outside reviewed vector. |
| **Reviewed scope** | Finite nonnegative integer index; no-default vector; default variant and negative construction-time error separately documented. |
| **Validation status** | reviewed |

**Canonical behavior:** For nonnegative integer index, filter source values by exact zero-based index, take first selected value and complete. On normal completion before that position, emit explicitly supplied default or signal ArgumentOutOfRangeError. Negative index throws synchronously when creating the operator, even with default.

**Qualification:** Finite nonnegative integer index, no default. At most one selected value; normal completion without index yields ArgumentOutOfRangeError. Explicit default including undefined replaces missing-position error only. Negative index throws synchronously at construction, not as downstream notification. Source failure propagates; non-completing source may wait forever. Completion profile (0.8.0): If still active, completion proves the specified position was not observed. No-default profile signals ArgumentOutOfRangeError; explicit default produces a value instead. A negative index throws at construction, independently of completion.

**Select when:** Select exactly the value at a specified zero-based index, requiring a result unless a default is supplied. Finite nonnegative integer index, no default. At most one selected value; normal completion without index yields ArgumentOutOfRangeError. Explicit default including undefined replaces missing-position error only. Negative index throws synchronously at construction, not as downstream notification. Source failure propagates; non-completing source may wait forever.

**Exclude when:** Need multiple values, first predicate match instead of position, or silent completion when absent.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes-without-required-result` |
| **Action** | `error-on-absence` |
| **Knowledge** | `absence-of-position` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Telemetry | return the third reading | Sensor readings | Select index 2 and complete; error on normal completion without it unless default supplied. |

## Related behavior

- [first](first.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.
- [take](take.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.
- [skip](skip.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.
- [filter](filter.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `operator.elementAt`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/elementAt.ts) — implementation blob `47a1d34b1ee78ffd5010efaa1927fa51d5d41820`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/elementAt-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-03 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
