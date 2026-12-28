# Skip while a condition holds

**Reactive Knowledge Unit** · `operator.skipWhile`

> Discard the initial contiguous run satisfying a predicate, then include the first failing value and all later values.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Lifetime — Skipping |
| **Transformation** | Cardinality — exclude the initial contiguous matching prefix; do not generally narrow the type. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | T* — first failing value and all subsequent values. |
| **Control** | Predicate (T, index) → boolean. First falsy result opens passage. |
| **Time dependency** | Test source next while closed; after first failure, forward immediately without further predicate evaluation. No scheduling introduced. |
| **Internal state** | Boolean gate and index of tested values per connection. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Opening the gate does not close upstream. Downstream cancellation releases upstream. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Discard values while predicate is truthy. At first falsy result open the gate before forwarding that value; forward later values without invoking predicate. Ordinary non-reentrant predicate scope.

**Decision:** The first failing value is included; later values may satisfy the predicate and are still forwarded.

**Completion:** Complete on normal source completion, even if no value passed the gate.

**Failure:** Source or predicate failure propagates; predicate is no longer invoked after opening.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `skipWhile` |
| **Version** | 7.8.2 |
| **Semantic family** | LIF |
| **Strategy** | LIF.Skip |
| **Variant** | Skip while a condition holds |
| **Parameterization** | Required predicate (value,index) or Boolean; no exclusive-boundary option. Ordinary boolean predicate scope; supported special always-true overload can yield never. |
| **Reviewed scope** | Ordinary non-reentrant predicate evaluation; supported Boolean and always-true type overloads qualified. |
| **Validation status** | reviewed |

**Canonical behavior:** While gate is closed, evaluate predicate(value,index) and discard truthy values. On first falsy result, open gate and forward that boundary value. Forward all later values without invoking predicate again. Normal source completion/error ends output.

**Qualification:** Predicate is invoked only before and at first falsy result in ordinary delivery. Open flag set before downstream next; predicate-triggered reentrancy excluded. Index counts tested source values. Later values may violate predicate; no general narrowing to nonmatching type. Boolean/always-true overloads may infer never in specified cases. Completion profile (0.8.0): Forward completion whether or not the gate opened; no boundary predicate evaluation or extra result on complete.

**Select when:** Discard the initial contiguous run satisfying a predicate; include the first failing value and all later values. Predicate is invoked only before and at first falsy result in ordinary delivery. Open flag set before downstream next; predicate-triggered reentrancy excluded. Index counts tested source values. Later values may violate predicate; no general narrowing to nonmatching type. Boolean/always-true overloads may infer never in specified cases.

**Exclude when:** Must test every value or close connection on first failure, or exclude the opening boundary value.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Monitoring | ignore readings until first safe reading | Sensor readings | Suppress initial unsafe readings; include first safe one and all later readings. |

## Related behavior

- [takeWhile](takeWhile.md) — complementary value selection; different lifetime policy. Same boundary mechanism; retain the complementary portion under a common trace, with distinct execution/termination rules.
- [skipUntil](skipUntil.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.
- [skip](skip.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.
- [filter](filter.md) — contrast or alternative selection/lifetime policy. Select or exclude values by a sequence boundary or predicate; distinguish opening, closing, lag and positional policies.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `operator.skipWhile`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skipWhile.ts) — implementation blob `84b7379846a2b0d04b14b1f2f6ad369aa89fa3b1`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/skipWhile-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-03 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
