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
| **Cancellation** | A new outer value closes the previous inner connection. Downstream cancellation closes the outer and current inner; external work stops only if its teardown supports that. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** On a new input, close the previous inner connection, project and connect the new inner. Forward values only from the currently active inner.

**Decision:** Supersede on each outer value; output only from the current inner. Values already delivered are not retracted.

**Completion:** After outer normal completion and completion of the last active inner.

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
| **Reviewed scope** | Standard project form; no deprecated resultSelector |
| **Validation status** | reviewed |

**Canonical behavior:** Unsubscribe the previous inner before projecting and connecting the new inner. Forward only the active inner's values.

**Qualification:** Unsubscription prevents subsequent delivery through that inner. Physical cancellation depends on the source teardown; writes may have already taken effect.

**Select when:** Use when a new outer event must supersede the active inner subscription.

**Exclude when:** All accepted operations must finish, be queued, or new events must be ignored while busy.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Live search | Display results for latest query | Search terms | Supersede previous query subscription |
| Navigation | Load the latest selected item | Selected IDs | Stop delivery from superseded inner subscriptions |

## Related behavior

- [mergeMap](mergeMap.md) — alternative strategy or behavior variant. Project outer values to inner ObservableInputs and flatten emissions
- [concatMap](concatMap.md) — alternative strategy or behavior variant. Project outer values to inner ObservableInputs and flatten emissions
- [exhaustMap](exhaustMap.md) — alternative strategy or behavior variant. Project outer values to inner ObservableInputs and flatten emissions

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/3f3090304eb626ef5cf37eee7e508e8ca1f09880/knowledge/rkus.json) — record `operator.switchMap`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/main/templates/operator-semantic-template.md) — template blob `72f7fafdb9cb069f4dcb3103d902d5d92ded4aee`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchMap.ts) — implementation blob `0ded7ba9fd788249045b40abd6aa5b61f2bfc703`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/switchMap-spec.ts).
- **Validation note:** Pinned operator implementation inspected; upstream tests linked, not executed in this session. Curated behavioral scope, not complete formal verification.

[← Catalog](README.md) · [RKU project](../README.md)
