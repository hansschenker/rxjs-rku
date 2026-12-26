# Enforce a temporal deadline

**Reactive Knowledge Unit** · `operator.timeout`

> Enforce a time budget for the required source notification.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Time — Deadline |
| **Transformation** | No value transformation in default error profile; optional replacement may widen type. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — original values and terminal signals. |
| **Output** | T* — timely values; error on expiry. With fallback R, (T \| R)*. |
| **Control** | Positive first and/or inter-next duration, optional absolute initial Date, scheduler and replacement factory. |
| **Time dependency** | Scheduler deadline races source next/terminal notifications. Reviewed default profile resets each gap; first-only and fallback variants qualified. |
| **Internal state** | Active timer handle, source subscription, seen count and last observed value slot (cleared on original teardown). |
| **Sharing** | No implicit sharing or replay; execution and operator-owned state are per connection. Supplied references may be shared. |
| **Cancellation** | Expiry closes original source before error/replacement; downstream cancellation releases active source and timer. Physical abort requires source teardown. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward timely arrivals and reset applicable timer. On expiry, close original source and fail or connect once to replacement.

**Decision:** Deadline expiry establishes only failure to meet a time budget, not empty normal completion.

**Completion:** Normal source completion cancels pending timer and propagates; replacement completion ends output in fallback variant.

**Failure:** Source failure propagates. Default expiry raises TimeoutError. In RxJS 7.8.2 ordinary teardown clears diagnostic lastValue before reporting even when seen is positive.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `timeout` |
| **Version** | 7.8.2 |
| **Semantic family** | TIM |
| **Strategy** | TIM.Deadline |
| **Variant** | Enforce a temporal deadline |
| **Parameterization** | Positive finite relative each duration (numeric overload or {each}), asyncScheduler or explicit compatible scheduler, default error vector. Optional first relative number or absolute Date, first-only disables inter-next checks; first+each allows distinct deadlines. Optional with(info) fallback, meta. Both first and each absent throws TypeError at construction. Nonpositive durations, invalid Dates, synchronous/custom scheduler reentrancy and exact-deadline tie ordering outside reviewed vector. |
| **Reviewed scope** | Ordinary non-reentrant delivery; positive finite relative each duration, default error outcome, compatible asynchronous or virtual scheduler. First, Date and with variants separately qualified/tested. TimeoutInfo.lastValue discrepancy under ordinary teardown; no guarantee of physical cancellation. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect original source and schedule initial deadline if no synchronous next has arrived. On each next cancel prior timer, increment seen, forward the value, and schedule a new each timer when each > 0. On timer expiry unsubscribe original source and invoke with factory (default throws TimeoutError). Optional fallback is connected once and is not monitored by the original timeout. Original source normal completion propagates and cancels pending timer on teardown; errors propagate and cancel timer. Cancellation closes source and timer. In ordinary teardown, 7.8.2 clears lastValue before building TimeoutInfo, so lastValue is null even after values were seen. This is a diagnostic discrepancy, not failure of the deadline policy.

**Qualification:** Connect original source and schedule initial deadline if no synchronous next has arrived. On each next cancel prior timer, increment seen, forward the value, and schedule a new each timer when each > 0. On timer expiry unsubscribe original source and invoke with factory (default throws TimeoutError). Optional fallback is connected once and is not monitored by the original timeout. Original source normal completion propagates and cancels pending timer on teardown; errors propagate and cancel timer. Cancellation closes source and timer. In ordinary teardown, 7.8.2 clears lastValue before building TimeoutInfo, so lastValue is null even after values were seen. This is a diagnostic discrepancy, not failure of the deadline policy. Ordinary non-reentrant delivery; positive finite relative each duration, default error outcome, compatible asynchronous or virtual scheduler. First, Date and with variants separately qualified/tested. TimeoutInfo.lastValue discrepancy under ordinary teardown; no guarantee of physical cancellation. Completion profile (0.9.0): Original normal completion cancels the deadline through teardown and propagates; timer expiry is not source complete. In fallback variant, fallback completion ends output after source replacement. No claim that expiry establishes original sequence emptiness.

**Select when:** Limit the time allowed before the first source value and between subsequent source values, terminating with a timeout error when the active deadline expires. Connect original source and schedule initial deadline if no synchronous next has arrived. On each next cancel prior timer, increment seen, forward the value, and schedule a new each timer when each > 0. On timer expiry unsubscribe original source and invoke with factory (default throws TimeoutError). Optional fallback is connected once and is not monitored by the original timeout. Original source normal completion propagates and cancels pending timer on teardown; errors propagate and cancel timer. Cancellation closes source and timer. In ordinary teardown, 7.8.2 clears lastValue before building TimeoutInfo, so lastValue is null even after values were seen. This is a diagnostic discrepancy, not failure of the deadline policy. Ordinary non-reentrant delivery; positive finite relative each duration, default error outcome, compatible asynchronous or virtual scheduler. First, Date and with variants separately qualified/tested. TimeoutInfo.lastValue discrepancy under ordinary teardown; no guarantee of physical cancellation. Completion profile (0.9.0): Original normal completion cancels the deadline through teardown and propagates; timer expiry is not source complete. In fallback variant, fallback completion ends output after source replacement. No claim that expiry establishes original sequence emptiness.

**Exclude when:** Need default only after empty normal completion, an absolute end-to-end deadline across all arrivals (each resets), or retry/repeat. Do not rely on lastValue diagnostics as a last-emitted-value record in 7.8.2.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `cancel-deadline-and-propagate` |
| **Knowledge** | `source-ended-before-deadline` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/7d3285217a4b6885c03c8449cc73b0ff7767653f/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Networking | enforce a temporal deadline | Request progress or response values | Forward timely arrivals; fail at the first expired deadline or switch to explicitly configured fallback. |

## Related behavior

- [defaultIfEmpty](defaultIfEmpty.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [throwIfEmpty](throwIfEmpty.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [takeUntil](takeUntil.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [every](every.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [switchMap](switchMap.md) — contrast boundary trigger, action and lifecycle. Distinguish subscription activation, normal completion, next, elapsed-time deadlines and teardown.
- [timeoutWith](timeoutWith.md) — contrast continuation trigger or permission. Switch once to a fixed replacement when the source misses its deadline.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/7d3285217a4b6885c03c8449cc73b0ff7767653f/knowledge/rkus.json) — record `operator.timeout`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/timeout.ts) — implementation blob `a2e1635e6fc18d6eff125f97cfc428591023cc41`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/timeout-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 source and upstream test scenarios reviewed; scoped OP-07 tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run; see OP-07 report. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
