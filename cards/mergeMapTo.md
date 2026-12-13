# Overlap subscriptions to a fixed inner description

**Reactive Knowledge Unit** · `operator.mergeMapTo`

> Connect to the same description for every trigger, allowing overlapping work.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Concurrency — Overlap |
| **Transformation** | Interpret each outer occurrence as a request to connect to a fixed inner input; forward all admitted inner observations. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — trigger source, fixed ObservableInput<R>, optional concurrency cap. |
| **Output** | R* — interleaved observed inner values. |
| **Control** | Outer next admits work when capacity permits, otherwise queues FIFO; inner completion releases capacity. |
| **Time dependency** | Immediate admission with default unlimited overlap; optional cap makes admission depend on relative execution progress. |
| **Internal state** | Active count, outer-value queue, index and outer completion flag. |
| **Sharing** | None introduced; multiple observers of a live inner may observe one producer occurrence multiple times. |
| **Cancellation** | Detach outer and all active inner subscriptions; discard pending queue. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Subscribe for each trigger subject to capacity; forward every observed active inner next.

**Decision:** Default unlimited overlap, finite positive cap optional. Fixed input reference is reused; optional legacy selector may inspect payload.

**Completion:** Complete when outer has completed and active and queued work has drained.

**Failure:** Unhandled source or inner error tears down all owned subscriptions.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `mergeMapTo` |
| **Version** | 7.8.2 |
| **Semantic family** | CON |
| **Strategy** | CON.Overlap |
| **Variant** | overlapFixedInner |
| **Parameterization** | Fixed ObservableInput<O>; optional concurrent=Infinity or deprecated resultSelector plus concurrent. Direct equivalent mergeMap(() => innerInput, concurrent). |
| **Reviewed scope** | Ordinary non-reentrant delivery, default Infinity; positive integer capacity variant separately qualified, no resultSelector in default vector. Time/control sensitivity conditional on finite admission cap. No physical-abort guarantee. |
| **Validation status** | reviewed |

**Canonical behavior:** Delegates to mergeMap(() => innerInput, concurrent), or to its legacy result-selector overload. Default concurrent Infinity admits every trigger immediately and forwards all observed active inner next events. With a finite positive integer cap, buffer outer values FIFO while active count reaches cap; on normal inner completion release capacity and admit queued work. The fixed reference is reused at admission; there is no implicit cloning or multicasting. Outer completion waits until all buffered and active work drains; inner or outer error terminates and tears down owned connections. Cancellation drops pending triggers and closes active subscriptions. No scheduler or sharing introduced. A cold inner can start independent work, a live/shared inner may duplicate observations rather than independent production, and an already-created Promise is reused. Numeric second argument is capacity; default Infinity. Optional legacy resultSelector receives outer value and inner value with outer admission index and per-inner index; it is excluded from the default constant projection vector. Nonpositive caps can leave triggers buffered without admission; scope uses positive integers or Infinity.

**Qualification:** Delegates to mergeMap(() => innerInput, concurrent), or to its legacy result-selector overload. Default concurrent Infinity admits every trigger immediately and forwards all observed active inner next events. With a finite positive integer cap, buffer outer values FIFO while active count reaches cap; on normal inner completion release capacity and admit queued work. The fixed reference is reused at admission; there is no implicit cloning or multicasting. Outer completion waits until all buffered and active work drains; inner or outer error terminates and tears down owned connections. Cancellation drops pending triggers and closes active subscriptions. No scheduler or sharing introduced. A cold inner can start independent work, a live/shared inner may duplicate observations rather than independent production, and an already-created Promise is reused. Numeric second argument is capacity; default Infinity. Optional legacy resultSelector receives outer value and inner value with outer admission index and per-inner index; it is excluded from the default constant projection vector. Nonpositive caps can leave triggers buffered without admission; scope uses positive integers or Infinity. Scope: Ordinary non-reentrant delivery, default Infinity; positive integer capacity variant separately qualified, no resultSelector in default vector. Time/control sensitivity conditional on finite admission cap. No physical-abort guarantee.

**Select when:** Connect to the same inner description for each outer trigger, allowing overlap subject to optional capacity. Delegates to mergeMap(() => innerInput, concurrent), or to its legacy result-selector overload. Default concurrent Infinity admits every trigger immediately and forwards all observed active inner next events. With a finite positive integer cap, buffer outer values FIFO while active count reaches cap; on normal inner completion release capacity and admit queued work. The fixed reference is reused at admission; there is no implicit cloning or multicasting. Outer completion waits until all buffered and active work drains; inner or outer error terminates and tears down owned connections. Cancellation drops pending triggers and closes active subscriptions. No scheduler or sharing introduced. A cold inner can start independent work, a live/shared inner may duplicate observations rather than independent production, and an already-created Promise is reused. Numeric second argument is capacity; default Infinity. Optional legacy resultSelector receives outer value and inner value with outer admission index and per-inner index; it is excluded from the default constant projection vector. Nonpositive caps can leave triggers buffered without admission; scope uses positive integers or Infinity. Scope: Ordinary non-reentrant delivery, default Infinity; positive integer capacity variant separately qualified, no resultSelector in default vector. Time/control sensitivity conditional on finite admission cap. No physical-abort guarantee.

**Exclude when:** Need one-at-a-time execution, latest-only, ignore while busy, or an inner selected by payload.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `outer-and-inner` |
| **Condition** | `inner-completion-or-outer-completion-with-drain-check` |
| **Action** | `release-capacity-and-check-drain` |
| **Knowledge** | `work-finished-or-outer-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Projection parameterization profile

The projection mechanism and role of its result are independent of the selected execution policy. A fixed ObservableInput does not imply shared execution.

| Dimension | Description |
| --- | --- |
| **Projection mode** | `constant-inner-input` |
| **Output role** | `inner-input-to-connect` |
| **Legacy result selector** | `legacy-optional-excluded-from-default-vector` |

[OP-18 specialization analysis](https://github.com/hansschenker/rxjs-rag/blob/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd/docs/OP-18.md) — generalization, fixed projection and migration qualifications.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Repeated independent background work | Connect to the same inner description for each outer trigger, allowing overlap subject to optional capacity. | Trigger stream and one fixed cold request description | Each trigger starts an independent subscription when capacity permits; admitted results can interleave. |

## Related behavior

- [mergeMap](mergeMap.md) — specializes. Same delegated strategy with restricted projection parameterization; not a simple alias.
- [concatMapTo](concatMapTo.md) — contrast projection or execution policy. Fixed inner description with different concurrency policy.
- [switchMapTo](switchMapTo.md) — contrast projection or execution policy. Fixed inner description with different concurrency policy.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/e77815da4b61260789cc7cf0d3f53fc3a3bd49cd/knowledge/rkus.json) — record `operator.mergeMapTo`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeMapTo.ts) — implementation blob `bcc4654608e856c99c213bdccf9b02fc3f4e8f3e`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/mergeMapTo-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 wrapper, delegate and upstream tests reviewed. API deprecated but available; JSDoc planned removal v9. Native OP-18 tests authored; CI status recorded separately.

[← Catalog](README.md) · [RKU project](../README.md)
