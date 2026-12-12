# Queue

**Reactive Knowledge Unit** · `operator.concatMap`

> Process requests one at a time in arrival order.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Concurrency |
| **Transformation** | Shape — flatten projected workflows in serial order; projection can change value/type. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — incoming requests or values, plus completion/failure signals. |
| **Output** | R* — values produced by admitted inner workflows. |
| **Control** | Projection T → Workflow<R>; capacity fixed to one. |
| **Time dependency** | Outer value, outer termination, active inner value or termination. No scheduling introduced; reactions follow incoming events. |
| **Internal state** | Active inner connection, pending FIFO queue, projection index and outer-completion flag. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Closing the downstream connection closes the outer and all active inner connections, abandoning pending work. Physical cancellation depends on their teardown. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Start immediately when idle; queue arrivals while busy. On inner completion, take the next queued input, project it and connect its workflow.

**Decision:** Admission from the queue on availability; output on active inner value. Pending work can accumulate without bound.

**Completion:** After outer normal completion and completion of the active inner and all queued work. A non-completing inner blocks the queue.

**Failure:** Unhandled outer/inner or projection failure ends execution, abandoning the queue.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `concatMap` |
| **Version** | 7.8.2 |
| **Semantic family** | CON |
| **Strategy** | CON.Queue |
| **Variant** | Queue |
| **Parameterization** | project required; deprecated result selector excluded; equivalent to mergeMap(project, 1). |
| **Reviewed scope** | Standard project form; no deprecated resultSelector |
| **Validation status** | reviewed |

**Canonical behavior:** Process outer values in arrival order, with at most one active inner; defer queued projections until capacity becomes available.

**Qualification:** Queue may grow without bound. A never-completing inner blocks subsequent work; an unhandled error terminates execution.

**Select when:** Use when all accepted outer values should be processed serially in arrival order.

**Exclude when:** New work must replace or be ignored during existing work, or work must overlap.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Order processing | Save changes sequentially | Order updates | Wait for each save to complete |
| Animation | Play animation sequences in order | Animation commands | One sequence starts after the previous completes |

## Related behavior

- [mergeMap](mergeMap.md) — alternative strategy or behavior variant. Project outer values to inner ObservableInputs and flatten emissions
- [switchMap](switchMap.md) — alternative strategy or behavior variant. Project outer values to inner ObservableInputs and flatten emissions
- [exhaustMap](exhaustMap.md) — alternative strategy or behavior variant. Project outer values to inner ObservableInputs and flatten emissions

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/92f9e9de717d053a8e126fbe17f474289ed2db77/knowledge/rkus.json) — record `operator.concatMap`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/main/templates/operator-semantic-template.md) — template blob `72f7fafdb9cb069f4dcb3103d902d5d92ded4aee`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatMap.ts) — implementation blob `1a6dc67104f894b1e4e73d3b87dc0d1f7fb955c9`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/concatMap-spec.ts).
- **Validation note:** Pinned operator implementation inspected; upstream tests linked, not executed in this session. Curated behavioral scope, not complete formal verification.

[← Catalog](README.md) · [RKU project](../README.md)
