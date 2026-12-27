# Describe complementary conditional branches

**Reactive Knowledge Unit** · `operator.partition`

> Expose values satisfying a predicate and those not satisfying it as two separate Observable descriptions.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Selection |
| **Transformation** | Cardinality and topology — two filtered branches of original values, conditionally complementary. |
| **Topology** | 1 → 2 external data-flow ports |
| **Input** | T* — source description, predicate and optional thisArg. |
| **Output** | Pair [T*, T*] of separate Observable descriptions; not an Observable of pairs. |
| **Control** | Predicate (T, index) → boolean and its negation. |
| **Time dependency** | Each subscribed branch reacts to the values it observes; no scheduler introduced. |
| **Internal state** | Independent zero-based input index per branch subscription. |
| **Sharing** | No new sharing; both subscriptions to a cold source may execute it twice. |
| **Cancellation** | Each connection owns only its branch subscription; no cross-branch cancellation. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Construct positive and negated filters. Evaluate independently when each branch observes values.

**Decision:** Forward original value according to branch predicate. Complementarity requires aligned observations, indexes and deterministic predicate.

**Completion:** Each subscribed branch forwards its own source completion.

**Failure:** Source/predicate failure is local to the branch observation, not automatically a joint failure.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `rxjs/operators:partition` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Select |
| **Variant** | complementaryIndependentSelection |
| **Parameterization** | Predicate (T,index) => boolean; optional thisArg. Returns pair of Observables, not one Observable. |
| **Reviewed scope** | Pipeable partition; pure predicate and equivalent observations for complementarity; independent index and subscription cases qualified. |
| **Validation status** | reviewed |

**Canonical behavior:** Return two Observable descriptions: filter(predicate,thisArg)(source) and filter(not(predicate,thisArg))(source). Each branch subscription independently observes source and evaluates its own predicate with its own zero-based index. Pass branch forwards original values for truthy results; reject branch for falsy results. No new shared execution, once-only predicate evaluation or atomic routing decision. Complementarity requires equivalent observations, aligned indexes and a deterministic predicate. Cold source may execute twice with different values; live subscription intervals may differ. Completion/error/predicate failure apply per branch; unsubscribe detaches that branch alone. No scheduling introduced.

**Qualification:** Return two Observable descriptions: filter(predicate,thisArg)(source) and filter(not(predicate,thisArg))(source). Each branch subscription independently observes source and evaluates its own predicate with its own zero-based index. Pass branch forwards original values for truthy results; reject branch for falsy results. No new shared execution, once-only predicate evaluation or atomic routing decision. Complementarity requires equivalent observations, aligned indexes and a deterministic predicate. Cold source may execute twice with different values; live subscription intervals may differ. Completion/error/predicate failure apply per branch; unsubscribe detaches that branch alone. No scheduling introduced. Scope: Pipeable partition; pure predicate and equivalent observations for complementarity; independent index and subscription cases qualified.

**Select when:** Describe two complementary filtered branches without introducing shared execution. Return two Observable descriptions: filter(predicate,thisArg)(source) and filter(not(predicate,thisArg))(source). Each branch subscription independently observes source and evaluates its own predicate with its own zero-based index. Pass branch forwards original values for truthy results; reject branch for falsy results. No new shared execution, once-only predicate evaluation or atomic routing decision. Complementarity requires equivalent observations, aligned indexes and a deterministic predicate. Cold source may execute twice with different values; live subscription intervals may differ. Completion/error/predicate failure apply per branch; unsubscribe detaches that branch alone. No scheduling introduced.

**Exclude when:** Need atomic single evaluation or one shared execution without explicit sharing.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate-per-branch` |
| **Knowledge** | `end-of-branch-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Order validation | Observe valid and invalid orders separately | Order stream and predicate | Two branches; no implicit guarantee of same execution. |

## Related behavior

- [filter](filter.md) — contrast execution or routing policy. Distinguish topology, activation and sharing.
- [rxjs:partition](source-partition.md) — contrast. The root call receives an ObservableInput directly. The legacy pipeable partition receives its source through the pipeline.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `operator.partition`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/partition.ts) — implementation blob `9f29f8540f73fe58d4fa4ea727739fcbfe9b77bf`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/filter-spec.ts).
- **Validation note:** Reviewed the pipeable implementation and its filter delegate. The OP-22 cases and the SRC-05 import comparison passed. The upstream observables/partition spec belongs to the root function, source.partition.

[← Catalog](README.md) · [RKU project](../README.md)
