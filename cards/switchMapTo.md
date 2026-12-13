# Replace the active subscription with a fixed inner description

**Reactive Knowledge Unit** · `operator.switchMapTo`

> Restart observation of the same inner description whenever another trigger arrives.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Concurrency — Latest |
| **Transformation** | On each outer occurrence supersede the active inner subscription and connect to a fixed description. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — trigger source and fixed ObservableInput<R>. |
| **Output** | R* — observed values from the current inner subscription. |
| **Control** | Each outer next cancels prior inner and starts a new connection; no equality check. |
| **Time dependency** | Relative arrival and active inner progress determine which work survives; no introduced scheduler. |
| **Internal state** | Current inner subscription, outer completion flag and indices. |
| **Sharing** | None introduced; cold execution can restart, live or pre-started input need not. |
| **Cancellation** | Supersede previous inner on each trigger; output cancellation detaches all owned connections. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Unsubscribe previous inner before reconnecting to the fixed input; forward only current inner values.

**Decision:** Even repeated equal triggers reconnect. Already delivered values are not undone; underlying producer cancellation is not guaranteed.

**Completion:** Wait for the active inner after outer completion.

**Failure:** Propagate outer or active inner error and tear down.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `switchMapTo` |
| **Version** | 7.8.2 |
| **Semantic family** | CON |
| **Strategy** | CON.Latest |
| **Variant** | replaceWithFixedInner |
| **Parameterization** | Fixed ObservableInput<O>; optional deprecated resultSelector. Direct equivalent switchMap(() => innerInput). |
| **Reviewed scope** | Ordinary non-reentrant delivery, fixed input, default no resultSelector. Legacy selector qualified. Cancellation concerns subscription, not physical abort or rollback. |
| **Validation status** | reviewed |

**Canonical behavior:** Delegates to switchMap(() => innerInput), optionally with legacy resultSelector. On every outer next unsubscribe the previous inner first, then convert and subscribe to the same fixed input even if the outer values or input reference are identical. There is no equality test, debounce or distinct gate. Only the current inner's observed next values are forwarded; earlier delivered values are not rolled back. Outer completion waits for active inner completion; source or active inner error terminates and tears down. Output cancellation closes owned outer and current inner. No scheduler or sharing introduced. Cold inner execution can restart, but reconnecting to a live/shared source does not necessarily restart the producer; a fixed Promise may keep running and cannot be made fresh by switching subscriptions. Optional legacy resultSelector receives outer value, inner value, outer index and per-inner index (reset on each connection), so payload dependence is possible in that variant. Equivalent switchMap(() => innerInput), or switchMap((outer,i) => from(innerInput).pipe(map((inner,j) => selector(outer,inner,i,j)))) in ordinary execution.

**Qualification:** Delegates to switchMap(() => innerInput), optionally with legacy resultSelector. On every outer next unsubscribe the previous inner first, then convert and subscribe to the same fixed input even if the outer values or input reference are identical. There is no equality test, debounce or distinct gate. Only the current inner's observed next values are forwarded; earlier delivered values are not rolled back. Outer completion waits for active inner completion; source or active inner error terminates and tears down. Output cancellation closes owned outer and current inner. No scheduler or sharing introduced. Cold inner execution can restart, but reconnecting to a live/shared source does not necessarily restart the producer; a fixed Promise may keep running and cannot be made fresh by switching subscriptions. Optional legacy resultSelector receives outer value, inner value, outer index and per-inner index (reset on each connection), so payload dependence is possible in that variant. Equivalent switchMap(() => innerInput), or switchMap((outer,i) => from(innerInput).pipe(map((inner,j) => selector(outer,inner,i,j)))) in ordinary execution. Scope: Ordinary non-reentrant delivery, fixed input, default no resultSelector. Legacy selector qualified. Cancellation concerns subscription, not physical abort or rollback.

**Select when:** On each outer trigger replace the active subscription with a new subscription to the same inner description. Delegates to switchMap(() => innerInput), optionally with legacy resultSelector. On every outer next unsubscribe the previous inner first, then convert and subscribe to the same fixed input even if the outer values or input reference are identical. There is no equality test, debounce or distinct gate. Only the current inner's observed next values are forwarded; earlier delivered values are not rolled back. Outer completion waits for active inner completion; source or active inner error terminates and tears down. Output cancellation closes owned outer and current inner. No scheduler or sharing introduced. Cold inner execution can restart, but reconnecting to a live/shared source does not necessarily restart the producer; a fixed Promise may keep running and cannot be made fresh by switching subscriptions. Optional legacy resultSelector receives outer value, inner value, outer index and per-inner index (reset on each connection), so payload dependence is possible in that variant. Equivalent switchMap(() => innerInput), or switchMap((outer,i) => from(innerInput).pipe(map((inner,j) => selector(outer,inner,i,j)))) in ordinary execution. Scope: Ordinary non-reentrant delivery, fixed input, default no resultSelector. Legacy selector qualified. Cancellation concerns subscription, not physical abort or rollback.

**Exclude when:** Need each trigger's inner to drain, concurrent work, or payload-dependent inner description.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `outer-and-inner` |
| **Condition** | `inner-completion-or-outer-completion-with-drain-check` |
| **Action** | `clear-active-inner-and-check-drain` |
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
| Restartable animation | On each outer trigger replace the active subscription with a new subscription to the same inner description. | Restart events and fixed cold animation description | Cancel the previous subscription on every trigger and connect again to the same description. |

## Related behavior

- [switchMap](switchMap.md) — specializes. Same delegated strategy with restricted projection parameterization; not a simple alias.
- [concatMapTo](concatMapTo.md) — contrast projection or execution policy. Fixed inner description with different concurrency policy.
- [mergeMapTo](mergeMapTo.md) — contrast projection or execution policy. Fixed inner description with different concurrency policy.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6d5ce31fa8c00b5b6cdeabe71a2d2426f8ab48fc/knowledge/rkus.json) — record `operator.switchMapTo`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/switchMapTo.ts) — implementation blob `9819bdf1cc48e139f4308ff04ea115798b07f033`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/switchMapTo-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 wrapper, delegate and upstream tests reviewed. API deprecated but available; JSDoc planned removal v9. Native OP-18 tests authored; CI status recorded separately.

[← Catalog](README.md) · [RKU project](../README.md)
