# Allow overlap

**Reactive Knowledge Unit** · `operator.mergeMap`

> Start new work while earlier work may still be active.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Concurrency |
| **Transformation** | Shape — flatten projected inner workflows into values; projection can change value/type. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — incoming requests or values, plus completion/failure signals. |
| **Output** | R* — values produced by admitted inner workflows. |
| **Control** | Projection T → Workflow<R>; concurrency capacity (unbounded by default). |
| **Time dependency** | Outer value, outer termination, active inner value or termination. No scheduling introduced; reactions follow incoming events. |
| **Internal state** | Active inner connections, active count, pending queue at finite capacity, projection index and outer-completion flag. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Closing the downstream connection closes the outer and all active inner connections, abandoning pending work. Physical cancellation depends on their teardown. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Admit and start work when capacity permits; otherwise queue the input. Forward values from all active inner workflows as they arrive; release capacity and start pending work when an inner completes.

**Decision:** Admission on outer arrival or released capacity; output on inner value. No global source-order guarantee.

**Completion:** After outer normal completion and all admitted work has drained.

**Failure:** Unhandled outer/inner or projection failure terminates execution and tears down active connections.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `mergeMap` |
| **Version** | 7.8.2 |
| **Semantic family** | CON |
| **Strategy** | CON.Overlap |
| **Variant** | Allow overlap (default concurrency) |
| **Parameterization** | project required; default concurrent Infinity; finite concurrent changes capacity; deprecated result selector excluded. |
| **Reviewed scope** | Default concurrent Infinity; no deprecated resultSelector |
| **Validation status** | reviewed |


**Exact historical API aliases:**
- [`flatMap`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/flatMap.ts) — same function reference as `mergeMap` in RxJS 7.8.2; canonical RKU `operator.mergeMap`. Deprecated API binding, not a second semantic behavior.

**Canonical behavior:** Project accepted outer values, subscribe to inners and forward their emissions. At a finite concurrency cap, queue outer values until capacity is available.

**Qualification:** Default concurrency only for the vector. mergeMap(project, 1) is a valid serial realization. No source-order guarantee. Queues may grow at a finite cap. Completion profile (0.8.0): Outer completion stops new arrivals but does not cancel admitted work. Each normal inner completion releases its active slot; a finite concurrency cap can then admit queued outer values. Complete only after outer completion, no active inner and no queued work. Default unlimited concurrency has no capacity-induced queue. Higher-order profile (0.10.0): project is invoked at admission; finite capacity queues outer values and defers project; unlimited is the default vector.

**Select when:** Use when overlapping inner subscriptions are permitted; finite capacity may queue.

**Exclude when:** Only latest, strict serial execution without overlap, or ignore-while-busy is required.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `outer-and-inner` |
| **Condition** | `inner-completion-or-outer-completion-with-drain-check` |
| **Action** | `release-capacity-and-check-drain` |
| **Knowledge** | `work-finished-or-outer-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/aee5517a7901b081aa0d4d7166a6558057cb4119/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Projection parameterization profile

The projection mechanism and role of its result are independent of the selected execution policy. A fixed ObservableInput does not imply shared execution.

| Dimension | Description |
| --- | --- |
| **Projection mode** | `user-function` |
| **Output role** | `inner-input-to-connect` |
| **Legacy result selector** | `legacy-optional-excluded-from-default-vector` |

[OP-18 specialization analysis](https://github.com/hansschenker/rxjs-rag/blob/aee5517a7901b081aa0d4d7166a6558057cb4119/docs/OP-18.md) — generalization, fixed projection and migration qualifications.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| HTTP | Fetch independent details concurrently | Product IDs | Interleaved results as each request emits |
| Jobs | Process all tasks with bounded concurrency | Jobs | Start when capacity permits; forward results |

## Related behavior

- [switchMap](switchMap.md) — alternative strategy or behavior variant. Project outer values to inner ObservableInputs and flatten emissions
- [concatMap](concatMap.md) — alternative strategy or behavior variant. Project outer values to inner ObservableInputs and flatten emissions
- [exhaustMap](exhaustMap.md) — alternative strategy or behavior variant. Project outer values to inner ObservableInputs and flatten emissions
- [mergeMapTo](mergeMapTo.md) — generalizes. Same strategy with specialized projection parameterization.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/aee5517a7901b081aa0d4d7166a6558057cb4119/knowledge/rkus.json) — record `operator.mergeMap`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeMap.ts) — implementation blob `5b698ea48497b0b7b28ddfb0acff8046b46b40ea`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/mergeMap-spec.ts).
- **Validation note:** Pinned operator implementation inspected; upstream tests linked, not executed in this session. Curated behavioral scope, not complete formal verification.

[← Catalog](README.md) · [RKU project](../README.md)
