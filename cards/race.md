# Select first-notifying source with list normalization

**Reactive Knowledge Unit** · `operator.race`

> Race a fixed set of sources and mirror the first source to notify, without switching later.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Coordination — Race |
| **Transformation** | Select one input by notification precedence. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | Fixed declared input sequences; auxiliary input list or variadic inputs. |
| **Output** | T* — selected source values, or none before early terminal. |
| **Control** | First next elects winner; prior completion/error terminates. |
| **Time dependency** | Actual notification and connection order; no scheduler introduced. |
| **Internal state** | Active connections and winner; no retained payload. |
| **Sharing** | None introduced. Losing subscription cancellation is not guaranteed producer shutdown. |
| **Cancellation** | On first next cancel connected losers; on output cancellation close all owned subscriptions. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Normalize a supplied list to its members; connect in order until selection or termination. First next cancels connected losers.

**Decision:** Input-list normalization changes connection topology if the list would otherwise be treated as one iterable data source.

**Completion:** Any prewinner completion or the selected source's completion ends output.

**Failure:** Any prewinner error or winner error ends output and tears down owned connections.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `rxjs/operators:race` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Race |
| **Variant** | Select the first notifying source with list normalization |
| **Parameterization** | accept either variadic inputs or one auxiliary input array; argsOrArgArray normalizes a sole array into a list and calls raceWith(...inputs). This is a distinct wrapper, not an exact function-reference alias. raceWith([a,b]) treats the array as one ObservableInput emitting a and b as values, while race([a,b]) races the streams themselves; use from(array) to race array values explicitly. Empty list and no extras return identity. Early completion/error before any next terminates the race. |
| **Reviewed scope** | Default fixed-source, unscheduled, variadic profile; optional legacy parameterization qualified separately. Ordinary non-reentrant behavior; no implicit sharing. Root static function excluded. |
| **Validation status** | reviewed |

**Canonical behavior:** For nonempty extra inputs, raceInit connects primary then other inputs in declared order, while output remains open and a winner has not been selected. First next elects that source, unsubscribes previously connected losers, and prevents connecting later inputs if the winner is synchronous. All later winner notifications pass through; no later re-election. Before any next, an error or normal completion terminates output immediately and tears down other connected inputs, without waiting for a successful value. All silent nonterminating inputs leave output open. Zero other sources returns identity. Equal-frame precedence follows actual notification/connection order, not a fairness guarantee. No scheduler or sharing introduced; cancellation closes owned active subscriptions, not independently owned producer execution. OP-21 extension: accept either variadic inputs or one auxiliary input array; argsOrArgArray normalizes a sole array into a list and calls raceWith(...inputs). This is a distinct wrapper, not an exact function-reference alias. raceWith([a,b]) treats the array as one ObservableInput emitting a and b as values, while race([a,b]) races the streams themselves; use from(array) to race array values explicitly. Empty list and no extras return identity. Early completion/error before any next terminates the race.

**Qualification:** For nonempty extra inputs, raceInit connects primary then other inputs in declared order, while output remains open and a winner has not been selected. First next elects that source, unsubscribes previously connected losers, and prevents connecting later inputs if the winner is synchronous. All later winner notifications pass through; no later re-election. Before any next, an error or normal completion terminates output immediately and tears down other connected inputs, without waiting for a successful value. All silent nonterminating inputs leave output open. Zero other sources returns identity. Equal-frame precedence follows actual notification/connection order, not a fairness guarantee. No scheduler or sharing introduced; cancellation closes owned active subscriptions, not independently owned producer execution. OP-21 extension: accept either variadic inputs or one auxiliary input array; argsOrArgArray normalizes a sole array into a list and calls raceWith(...inputs). This is a distinct wrapper, not an exact function-reference alias. raceWith([a,b]) treats the array as one ObservableInput emitting a and b as values, while race([a,b]) races the streams themselves; use from(array) to race array values explicitly. Empty list and no extras return identity. Early completion/error before any next terminates the race. Scope: Default fixed-source, unscheduled, variadic profile; optional legacy parameterization qualified separately. Ordinary non-reentrant behavior; no implicit sharing. Root static function excluded.

**Select when:** Race a fixed set of sources and mirror the first source to notify, without switching later. accept either variadic inputs or one auxiliary input array; argsOrArgArray normalizes a sole array into a list and calls raceWith(...inputs). This is a distinct wrapper, not an exact function-reference alias. raceWith([a,b]) treats the array as one ObservableInput emitting a and b as values, while race([a,b]) races the streams themselves; use from(array) to race array values explicitly. Empty list and no extras return identity. Early completion/error before any next terminates the race.

**Exclude when:** Use a different strategy for the first successful value despite earlier failures, later switching or all input values. Use rxjs:race when the call supplies every contender.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `any-source-completes-before-winner-or-winner-completes` |
| **Action** | `propagate-and-release-racers` |
| **Knowledge** | `race-ended-without-winner-or-winner-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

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
| **Parameterization capability** | `legacy-list-normalization` |

[OP-21 pipeable combination analysis](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/OP-21.md).

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Redundant data providers | race competing sources once | Primary and backup request descriptions | First observed next selects winner, cancels losers; an earlier error or empty completion terminates rather than falling back. |

## Related behavior

- [raceWith](raceWith.md) — extends-parameterization. Same default coordination policy; distinguish the public argument contract and optional capabilities. Not a same-function-reference alias.
- [mergeWith](mergeWith.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.
- [switchMap](switchMap.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.
- [rxjs:race](source-race.md) — contrast. The legacy pipeable race takes the first contender from the pipeline. The root call takes them all explicitly.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `operator.race`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/race.ts) — implementation blob `efa8cd94cb37a91d1860df3cb9814d478f83e159`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/raceWith-spec.ts).
- **Validation note:** The pinned 7.8.2 pipeable race delegates to raceWith for the reviewed scope. The shared upstream spec and the OP-21 cases in test/reactive.test.ts passed in the SRC-05 run. See source.race for the root function.

[← Catalog](README.md) · [RKU project](../README.md)
