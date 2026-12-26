# Take while a condition holds

**Reactive Knowledge Unit** · `operator.takeWhile`

> Forward the initial contiguous run satisfying a continuation condition.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Lifetime — Taking |
| **Transformation** | Cardinality — retain an initial contiguous prefix; supported exclusive type guards can narrow the static type. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | T* — matching prefix, optionally followed by the first failing value. |
| **Control** | Predicate (T, index) → boolean; inclusive boundary option (default false). |
| **Time dependency** | Each source next tests continuation; the first failure ends execution in ordinary delivery. No scheduling introduced. |
| **Internal state** | Zero-based source index per connection. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Close upstream on the first failing condition after optional inclusive emission; downstream cancellation also closes upstream. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward values while the predicate is truthy; on its first falsy result optionally forward that value and complete. Ordinary non-reentrant scope.

**Decision:** A false predicate ends the sequence, unlike filtering. Inclusive delivery occurs before completion, so reentrant callbacks require separate qualification.

**Completion:** On predicate failure or normal source completion; empty source completes without values.

**Failure:** Source or predicate failure propagates and releases the connection.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `takeWhile` |
| **Version** | 7.8.2 |
| **Semantic family** | LIF |
| **Strategy** | LIF.Take |
| **Variant** | Take while a condition holds |
| **Parameterization** | Required predicate or Boolean; optional inclusive=false. Type guard may narrow exclusive output; inclusive true can include a failing value. |
| **Reviewed scope** | Default exclusive boundary, inclusive=false; inclusive=true separately documented; ordinary non-reentrant delivery. |
| **Validation status** | reviewed |

**Canonical behavior:** Evaluate predicate(value,index) on each next; forward truthy values. On first falsy result complete and close upstream; with inclusive=true forward the failing boundary value before completion. Unlike filter, later matching values are not selected. Predicate throws propagate as error.

**Qualification:** Vector exclusive default, ordinary non-reentrant delivery. Index resets per connection; inclusive=true forwards first failing value before completing, and boundary callbacks can reenter before completion. Type narrowing only for supported exclusive type-guard/Boolean overloads. Completion profile (0.8.0): If source completes before predicate failure, forward completion; no additional boundary value. Predicate failure can terminate earlier, with optional inclusive boundary behavior.

**Select when:** Forward the initial contiguous run of values satisfying a continuation condition. Vector exclusive default, ordinary non-reentrant delivery. Index resets per connection; inclusive=true forwards first failing value before completing, and boundary callbacks can reenter before completion. Type narrowing only for supported exclusive type-guard/Boolean overloads.

**Exclude when:** Later matching values must be retained after a failure, or only the first match is needed.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Monitoring | continue while readings are safe | Temperature readings | Forward initial safe readings; stop at first unsafe reading. |

## Related behavior

- [take](take.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [takeUntil](takeUntil.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [filter](filter.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [first](first.md) — contrast or alternative selection/lifetime policy. Select values or determine a sequence boundary; distinguish retained portion, release condition and empty behavior.
- [skipWhile](skipWhile.md) — complementary value selection; different lifetime policy. Same boundary mechanism; retain the complementary portion under a common trace, with distinct execution/termination rules.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `operator.takeWhile`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/takeWhile.ts) — implementation blob `b48e34c06e39955e6cfad9f9a8c27b07f0f59e23`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/takeWhile-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-02 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
