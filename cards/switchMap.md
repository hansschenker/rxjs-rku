# Only latest

**Reactive Knowledge Unit** · `operator.switchMap`

> Let each new request supersede the previously active request.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Concurrency |
| **Transformation** | Shape — flatten only the currently active projected workflow; projection can change value/type. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — incoming requests or values, plus completion/failure signals. |
| **Output** | R* — values produced by admitted inner workflows. |
| **Control** | Projection T → Workflow<R>; supersede the previous inner on each new input. |
| **Time dependency** | Outer value, outer termination, active inner value or termination. No scheduling introduced; reactions follow incoming events. |
| **Internal state** | Current active inner connection, projection index and outer-completion flag. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | A new ordinary arrival closes the previous branch. Downstream cancellation closes the outer source and all owned branches. External work stops only when its teardown supports that. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** For ordinary arrivals, close the previous branch, project the new input and connect its branch. Only that branch delivers values.

**Decision:** If projecting A sends B back into the source before returning, B can connect before A and both can deliver. Keep projection and teardown free of synchronous feedback when only the latest request should win.

**Completion:** Ordinarily, wait for the outer source and current branch to finish. In the nested A and B example, B finishing after the outer source can also tear down A.

**Failure:** Unhandled outer/active-inner or projection failure terminates execution and tears down connections.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `switchMap` |
| **Version** | 7.8.2 |
| **Semantic family** | CON |
| **Strategy** | CON.Latest |
| **Variant** | Only latest |
| **Parameterization** | project required; deprecated result selector excluded. |
| **Reviewed scope** | Standard project form without the deprecated result selector. The only-latest guarantee assumes no synchronous re-entry into the outer source during projection or teardown. |
| **Validation status** | reviewed |

**Canonical behavior:** For ordinary non-reentrant outer arrivals, close the previous branch before projecting the next input. Connect the new branch and forward only its values. Outer completion waits for the active branch, if any.

**Qualification:** Supersession closes a subscription. Physical cancellation depends on teardown and previously delivered results remain in effect. RxJS 7.8.2 evaluates project before assigning the new branch subscription. If projecting A synchronously sends B back to the same outer source, B can connect first, then A. Both branches can deliver. Once the outer source has completed, completion of B can close the result and tear down A. This trace characterizes re-entry during projection, outside the ordinary latest-only policy.

**Select when:** Choose the latest branch when a new outer input should supersede earlier work and the projection and teardown do not synchronously feed back to the source.

**Exclude when:** All accepted operations must finish, be queued, or new events must be ignored while busy.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `outer-and-inner` |
| **Condition** | `inner-completion-or-outer-completion-with-drain-check` |
| **Action** | `clear-active-inner-and-check-drain` |
| **Knowledge** | `work-finished-or-outer-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/7d3285217a4b6885c03c8449cc73b0ff7767653f/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Projection parameterization profile

The projection mechanism and role of its result are independent of the selected execution policy. A fixed ObservableInput does not imply shared execution.

| Dimension | Description |
| --- | --- |
| **Projection mode** | `user-function` |
| **Output role** | `inner-input-to-connect` |
| **Legacy result selector** | `legacy-optional-excluded-from-default-vector` |

[OP-18 specialization analysis](https://github.com/hansschenker/rxjs-rag/blob/7d3285217a4b6885c03c8449cc73b0ff7767653f/docs/OP-18.md) — generalization, fixed projection and migration qualifications.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Live search | Display results for latest query | Search terms | Supersede previous query subscription |
| Navigation | Load the latest selected item | Selected IDs | Stop delivery from superseded inner subscriptions |

## Related behavior

- [mergeMap](mergeMap.md) — alternative strategy or behavior variant. Project outer values to inner ObservableInputs and flatten emissions
- [concatMap](concatMap.md) — alternative strategy or behavior variant. Project outer values to inner ObservableInputs and flatten emissions
- [exhaustMap](exhaustMap.md) — alternative strategy or behavior variant. Project outer values to inner ObservableInputs and flatten emissions
- [raceWith](raceWith.md) — contrast temporal measurement, delivery, connection or source-selection policy. Compare explicit timing responsibility, occurrence preservation, termination and cancellation.
- [switchMapTo](switchMapTo.md) — generalizes. Same strategy with specialized projection parameterization.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/7d3285217a4b6885c03c8449cc73b0ff7767653f/knowledge/rkus.json) — record `operator.switchMap`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchMap.ts) — implementation blob `0ded7ba9fd788249045b40abd6aa5b61f2bfc703`.
- [RxJS 7.8.2 characterization tests](https://github.com/hansschenker/rxjs-rag/blob/7d3285217a4b6885c03c8449cc73b0ff7767653f/test/reactive.test.ts).
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/switchMap-spec.ts).
- **Validation note:** The 2026-12-26 RxJS 7.8.2 tests in test/reactive.test.ts cover the ordinary scope and the documented lifetime or synchronous edge case.

[← Catalog](README.md) · [RKU project](../README.md)
