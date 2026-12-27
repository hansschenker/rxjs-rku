# Mirror the first-notifying source

**Reactive Knowledge Unit** · `operator.raceWith`

> Select one source by first notification rather than compare payloads or merge all values.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Coordination — Race |
| **Transformation** | Select a single source by notification precedence; suppress competing sources. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | N streams (N ≥ 2 in scoped race); fixed declared order. |
| **Output** | T* — values from selected source, or no values if terminated before selection. |
| **Control** | First next elects a winner; prior error or completion terminates output. |
| **Time dependency** | Actual relative notification and source connection order determines outcome. No introduced scheduler. |
| **Internal state** | Racing connections and selection state; no buffered payloads. |
| **Sharing** | None introduced. Losing subscription cancellation is not guaranteed producer shutdown. |
| **Cancellation** | On first next cancel connected losers; on output cancellation close all owned subscriptions. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Attempt connections in declared order until winner or terminal event. First next elects its source permanently; forward its remaining notifications.

**Decision:** An early empty completion or error ends race, not a successful-value fallback. Synchronous first notification can prevent later connections. Zero extras is identity.

**Completion:** Any prewinner completion or the selected source's completion ends output.

**Failure:** Any prewinner error or winner error ends output and tears down owned connections.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `raceWith` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Race |
| **Variant** | Select first-notifying source |
| **Parameterization** | Variadic ObservableInput arguments; zero extras = identity; nonempty fixed set scoped. |
| **Reviewed scope** | Fixed nonempty extras, ordinary non-reentrant delivery, actual connection/notification order; synchronous termination, EMPTY and NEVER included. No arbitrary custom tie fairness guarantee. |
| **Validation status** | reviewed |

**Canonical behavior:** For nonempty extra inputs, raceInit connects primary then other inputs in declared order, while output remains open and a winner has not been selected. First next elects that source, unsubscribes previously connected losers, and prevents connecting later inputs if the winner is synchronous. All later winner notifications pass through; no later re-election. Before any next, an error or normal completion terminates output immediately and tears down other connected inputs, without waiting for a successful value. All silent nonterminating inputs leave output open. Zero other sources returns identity. Equal-frame precedence follows actual notification/connection order, not a fairness guarantee. No scheduler or sharing introduced; cancellation closes owned active subscriptions, not independently owned producer execution.

**Qualification:** For nonempty extra inputs, raceInit connects primary then other inputs in declared order, while output remains open and a winner has not been selected. First next elects that source, unsubscribes previously connected losers, and prevents connecting later inputs if the winner is synchronous. All later winner notifications pass through; no later re-election. Before any next, an error or normal completion terminates output immediately and tears down other connected inputs, without waiting for a successful value. All silent nonterminating inputs leave output open. Zero other sources returns identity. Equal-frame precedence follows actual notification/connection order, not a fairness guarantee. No scheduler or sharing introduced; cancellation closes owned active subscriptions, not independently owned producer execution. Scope: Fixed nonempty extras, ordinary non-reentrant delivery, actual connection/notification order; synchronous termination, EMPTY and NEVER included. No arbitrary custom tie fairness guarantee.

**Select when:** Race a fixed set of sources and mirror the first source to notify, without switching later. For nonempty extra inputs, raceInit connects primary then other inputs in declared order, while output remains open and a winner has not been selected. First next elects that source, unsubscribes previously connected losers, and prevents connecting later inputs if the winner is synchronous. All later winner notifications pass through; no later re-election. Before any next, an error or normal completion terminates output immediately and tears down other connected inputs, without waiting for a successful value. All silent nonterminating inputs leave output open. Zero other sources returns identity. Equal-frame precedence follows actual notification/connection order, not a fairness guarantee. No scheduler or sharing introduced; cancellation closes owned active subscriptions, not independently owned producer execution. Scope: Fixed nonempty extras, ordinary non-reentrant delivery, actual connection/notification order; synchronous termination, EMPTY and NEVER included. No arbitrary custom tie fairness guarantee.

**Exclude when:** Need first successful value despite early failures, later switching, or all inputs' values.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `any-source-completes-before-winner-or-winner-completes` |
| **Action** | `propagate-and-release-racers` |
| **Knowledge** | `race-ended-without-winner-or-winner-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Temporal behavior profile

Scoped classifications derived from the time-value Sensitivity axis and occurrence preservation distinction; neither implies payload invertibility or immunity to cancellation.

| Dimension | Description |
| --- | --- |
| **Behavior** | `source-race` |
| **Pending delivery** | `none` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `yes` |
| **Occurrence preservation** | `potentially-lossy` |

[Reactive Semantic Matrix — Sensitivity and lossiness](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/README.md). Read the qualified behavior for parameter and completion conditions.

## Combination parameterization profile

The public parameterization capability is distinct from the active default coordination policy. A supported optional parameter does not imply its use.

| Dimension | Description |
| --- | --- |
| **Parameterization capability** | `with-variadic` |

[OP-21 pipeable combination analysis](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/OP-21.md).

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Redundant data providers | race competing sources once | Primary and backup request descriptions | First observed next selects winner, cancels losers; an earlier error or empty completion terminates rather than falling back. |

## Related behavior

- [mergeWith](mergeWith.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.
- [switchMap](switchMap.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.
- [rxjs/operators:race](race.md) — extended-by-parameterization. Same default coordination policy; distinguish the public argument contract and optional capabilities. Not a same-function-reference alias.
- [rxjs:race](source-race.md) — contrast. Use raceWith when the first contender already flows through a pipeline.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `operator.raceWith`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/raceWith.ts) — implementation blob `6e7292982e96efabe194d173f06b18b56915f790`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/raceWith-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test cases inspected; scoped OP-15 native tests authored. CI status recorded separately; legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
