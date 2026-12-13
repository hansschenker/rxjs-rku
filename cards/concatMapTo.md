# Queue subscriptions to a fixed inner description

**Reactive Knowledge Unit** · `operator.concatMapTo`

> Execute the same cold workflow once per trigger, one connection at a time.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Concurrency — Queue |
| **Transformation** | Interpret each outer occurrence as a request to connect to a fixed inner input; serialize admitted executions. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — trigger source and one fixed ObservableInput<R>. |
| **Output** | R* — observed inner values from sequential connections. |
| **Control** | Every outer next enqueues work; normal active-inner completion releases one slot. |
| **Time dependency** | Admission depends on previous inner completion; no introduced scheduler. |
| **Internal state** | Active count, FIFO outer-value queue, index and outer completion flag. |
| **Sharing** | None introduced; reusing a description does not imply shared execution. |
| **Cancellation** | Detach outer and active inner; discard queued triggers without starting them. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Connect to the fixed inner when idle; otherwise queue incoming outer values until the previous inner completes.

**Decision:** Cold input starts independent work per connection; live input or already-started Promise need not restart. Queue can grow indefinitely. Optional legacy selector can inspect payload.

**Completion:** Complete after outer termination by completion and full drain of active and queued work.

**Failure:** Propagate source or inner error and tear down owned work.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `concatMapTo` |
| **Version** | 7.8.2 |
| **Semantic family** | CON |
| **Strategy** | CON.Queue |
| **Variant** | queueFixedInner |
| **Parameterization** | Fixed ObservableInput<O>; optional deprecated resultSelector(outer, inner, outerIndex, innerIndex). Equivalent concatMap(() => innerInput); no scheduler argument. |
| **Reviewed scope** | Ordinary non-reentrant delivery; fixed input; default no resultSelector. Legacy selector and non-Observable ObservableInput qualified; no guarantee of producer restart or physical abort. |
| **Validation status** | reviewed |

**Canonical behavior:** Delegates to concatMap(() => innerInput), which uses mergeMap with concurrency 1. First eligible outer next connects to the fixed ObservableInput. While one inner is active, subsequent outer values are queued FIFO, even if their payloads are unused by the constant projection. Normal inner completion releases capacity and admits the next queued value during finalization; outer completion waits for all queued and active work to drain. A never-completing inner blocks queued work and can grow memory. Outer or inner error ends output and releases owned subscriptions; cancellation drops queued work and closes active connection. No introduced scheduler or sharing. Reusing one input reference does not imply sharing or fresh production: cold Observables execute per subscription, live/shared sources retain their own policies, a pre-created Promise is already executing and reused. Optional legacy resultSelector receives outer value, inner value, outer admission index and per-inner index, so it may restore payload dependence; qualified outside default vector. The equivalent constant-project form with from(innerInput).pipe(map(...)) preserves the selector arguments under ordinary execution.

**Qualification:** Delegates to concatMap(() => innerInput), which uses mergeMap with concurrency 1. First eligible outer next connects to the fixed ObservableInput. While one inner is active, subsequent outer values are queued FIFO, even if their payloads are unused by the constant projection. Normal inner completion releases capacity and admits the next queued value during finalization; outer completion waits for all queued and active work to drain. A never-completing inner blocks queued work and can grow memory. Outer or inner error ends output and releases owned subscriptions; cancellation drops queued work and closes active connection. No introduced scheduler or sharing. Reusing one input reference does not imply sharing or fresh production: cold Observables execute per subscription, live/shared sources retain their own policies, a pre-created Promise is already executing and reused. Optional legacy resultSelector receives outer value, inner value, outer admission index and per-inner index, so it may restore payload dependence; qualified outside default vector. The equivalent constant-project form with from(innerInput).pipe(map(...)) preserves the selector arguments under ordinary execution. Scope: Ordinary non-reentrant delivery; fixed input; default no resultSelector. Legacy selector and non-Observable ObservableInput qualified; no guarantee of producer restart or physical abort.

**Select when:** Queue every outer trigger and connect to the same inner description one at a time. Delegates to concatMap(() => innerInput), which uses mergeMap with concurrency 1. First eligible outer next connects to the fixed ObservableInput. While one inner is active, subsequent outer values are queued FIFO, even if their payloads are unused by the constant projection. Normal inner completion releases capacity and admits the next queued value during finalization; outer completion waits for all queued and active work to drain. A never-completing inner blocks queued work and can grow memory. Outer or inner error ends output and releases owned subscriptions; cancellation drops queued work and closes active connection. No introduced scheduler or sharing. Reusing one input reference does not imply sharing or fresh production: cold Observables execute per subscription, live/shared sources retain their own policies, a pre-created Promise is already executing and reused. Optional legacy resultSelector receives outer value, inner value, outer admission index and per-inner index, so it may restore payload dependence; qualified outside default vector. The equivalent constant-project form with from(innerInput).pipe(map(...)) preserves the selector arguments under ordinary execution. Scope: Ordinary non-reentrant delivery; fixed input; default no resultSelector. Legacy selector and non-Observable ObservableInput qualified; no guarantee of producer restart or physical abort.

**Exclude when:** Need overlapping work, supersession, ignore while busy, or a different inner description selected by outer data.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `outer-and-inner` |
| **Condition** | `inner-completion-or-outer-completion-with-drain-check` |
| **Action** | `advance-queue-and-check-drain` |
| **Knowledge** | `work-finished-or-outer-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6d5ce31fa8c00b5b6cdeabe71a2d2426f8ab48fc/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Projection parameterization profile

The projection mechanism and role of its result are independent of the selected execution policy. A fixed ObservableInput does not imply shared execution.

| Dimension | Description |
| --- | --- |
| **Projection mode** | `constant-inner-input` |
| **Output role** | `inner-input-to-connect` |
| **Legacy result selector** | `legacy-optional-excluded-from-default-vector` |

[OP-18 specialization analysis](https://github.com/hansschenker/rxjs-rag/blob/6d5ce31fa8c00b5b6cdeabe71a2d2426f8ab48fc/docs/OP-18.md) — generalization, fixed projection and migration qualifications.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Save workflow | Queue every outer trigger and connect to the same inner description one at a time. | Save triggers and one cold save-operation description | Start one connection for each trigger, in arrival order; wait until the active inner completes. |

## Related behavior

- [concatMap](concatMap.md) — specializes. Same delegated strategy with restricted projection parameterization; not a simple alias.
- [mergeMapTo](mergeMapTo.md) — contrast projection or execution policy. Fixed inner description with different concurrency policy.
- [switchMapTo](switchMapTo.md) — contrast projection or execution policy. Fixed inner description with different concurrency policy.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6d5ce31fa8c00b5b6cdeabe71a2d2426f8ab48fc/knowledge/rkus.json) — record `operator.concatMapTo`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatMapTo.ts) — implementation blob `9c04b8e2009b59d3057712cd9a98bcbe6936c3dc`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/concatMapTo-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 wrapper, delegate and upstream tests reviewed. API deprecated but available; JSDoc planned removal v9. Native OP-18 tests authored; CI status recorded separately.

[← Catalog](README.md) · [RKU project](../README.md)
