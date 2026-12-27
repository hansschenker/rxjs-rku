# Offer matching and remaining values separately

**Reactive Knowledge Unit** · `source.partition`

> Give each consumer a choice between values that pass a test and values that fail it.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value selection — Offer matching and remaining values separately |
| **Transformation** | Create two filtered views of one input. Each preserves the original values it accepts. |
| **Topology** | 1 → 2 external data-flow ports |
| **Input** | One sequence and a test of each value and its position. |
| **Output** | Two sequence descriptions, matching values first and remaining values second. Each can deliver zero or more values. |
| **Control** | Each active view runs the test independently. The first keeps the value when the test returns true and the second keeps it when the test returns false. |
| **Time dependency** | Each view sees values from the time it subscribes. The test runs as each value arrives, with no extra scheduling. |
| **Internal state** | Each subscription counts its own input values from zero, including those it drops. |
| **Sharing** | Subscribing to both views can run an on-demand input twice. To share one run, attach both views before starting a shared connection. |
| **Cancellation** | Closing one view detaches only that subscription. Other views remain independent. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** With a live input A, B, C, start the even-position view before A and the odd-position view just before B. Both miss B and both deliver C because their counts differ.

**Decision:** For a clean split, give both views the same observations and a repeatable test. A single-use iterator can be exhausted by the first view.

**Completion:** Each view completes when its own input completes, even if it kept no values.

**Failure:** An input error reaches each view that observes it. A thrown test ends only the subscription running that test.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Static routing** | `rxjs:partition` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Select |
| **Variant** | Build two independent filtered views |
| **Parameterization** | partition(source, predicate) accepts a boolean predicate or a type guard. Only overloads taking thisArg are deprecated. Prefer a closure. An array source supplies its elements as values. |
| **Reviewed scope** | One explicit ObservableInput and a predicate. The outputs are two descriptions with independent subscriptions, indices and lifetimes. |
| **Validation status** | reviewed |

**Canonical behavior:** Build a pair of filtered Observables. The first passes truthy decisions and the second passes falsy decisions. Each subscription separately evaluates the predicate on the original value and its own zero-based index. A source or predicate error ends the affected subscription. Source completion and cancellation apply separately to each view.

**Qualification:** Input conversion occurs at construction. No scheduling, buffering or sharing is added. A repeatable input may run twice, while an iterator may be exhausted. Complementary results require equivalent observations and decisions. A live value can appear in both views or neither if their indices differ.

**Select when:** Supply an input directly and obtain matching and nonmatching views of its values.

**Exclude when:** Use filter for just one view. Arrange explicit sharing before the split when both views must observe one execution.

## Static routing

Each branch subscribes and counts input values independently. To observe one synchronous execution, attach both branches to a connectable input before calling `connect()`.

| Dimension | Description |
| --- | --- |
| **Emission policy** | `per-branch-matching-next` |
| **State lifetime** | `per-branch-subscription` |
| **Error policy** | `per-branch-propagate-and-teardown` |
| **Cancellation policy** | `detach-only-subscribed-branch` |

[Static routing and verification](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/SRC-05.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/test/static-routing.test.ts).

## Completion profile

Each branch follows the end of its own input subscription. Closing one branch leaves the other branch attached.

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
| Live readings | Select even and odd positions from a supplied feed | Readings a, b, c, d arrive at 1, 3, 5, 7. Connect the even-index view at 0 and the odd-index view at 2. | The views receive a, c and c respectively. At b their indices are 1 and 0. At c they are 2 and 1. |

## Related behavior

- [rxjs/operators:partition](partition.md) — contrast. The root call receives an ObservableInput directly. The legacy pipeable partition receives its source through the pipeline.
- [filter](filter.md) — contrast. A single filter returns one view. Partition returns a pair with separate subscriptions.
- [rxjs:connectable](source-connectable.md) — contrast. Partition describes two views. Connectable lets both attach before one shared source starts.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `source.partition`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/partition.ts) — implementation blob `34a61a14e1269c77cfe7f8590182be88eb9a8d4a`.
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [src/internal/operators/filter.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/filter.ts) · `ccc1dec43b5e1f5e141c40cf92d7c77de9d713a9`
- [src/internal/util/not.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/not.ts) · `5e5d7e2d8fe73bd98b9a9ce321cc2d8a1790773c`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/partition-spec.ts).
- **Validation note:** SRC-05 checks scoped behavior in RxJS 7.8.2. The same-name implementation in the imported graph belongs to rxjs/operators. No root implementation edge is claimed. The external split is 1 → 2. No imported topology describes two independently subscribed views exactly. The legacy profile matches by name only.

[← Catalog](README.md) · [RKU project](../README.md)
