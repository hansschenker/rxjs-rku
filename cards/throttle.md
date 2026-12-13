# Limit emissions with a selected suppression interval

**Reactive Knowledge Unit** · `operator.throttle`

> Restrict value delivery using a selected suppression interval.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Timing — Limit |
| **Transformation** | Temporal gating — leading or trailing selection within a nonrenewed suppression interval. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source and duration selector. |
| **Output** | T* — original values allowed by leading/trailing configuration. |
| **Control** | Dynamic duration selector; leading=true, trailing=false by default; all four flag variants qualified. |
| **Time dependency** | Default idle next emits and starts control; busy arrivals do not renew. Control next or complete clears active gate; only next can release trailing value. |
| **Internal state** | Active duration, presence/latest slot and source-completion flag. |
| **Sharing** | No introduced sharing or replay. Pending state, control connections and scheduled tasks are per subscription; supplied producers may themselves be shared. |
| **Cancellation** | Cancellation closes active data/control; no flush. Trailing send may rearm while data remains open. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Default emit first idle value and suppress later arrivals until gate opens. Trailing mode retains and releases latest on control next, and can start another duration from that emission.

**Decision:** Control completion without next clears gate without trailing emission. Leading/trailing flags change release and completion; vector is default leading-only.

**Completion:** Default complete immediately on data complete. Trailing waits only with pending active control; next releases and completes; control complete without next drops pending and completes.

**Failure:** Error or cancellation terminates without flushing. NEVER with pending trailing value may wait indefinitely.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `throttle` |
| **Version** | 7.8.2 |
| **Semantic family** | TIM |
| **Strategy** | TIM.Limit |
| **Variant** | Limit emissions with a selected suppression interval |
| **Parameterization** | durationSelector(value): ObservableInput; config {leading?:boolean,trailing?:boolean}, defaults true,false. Vector describes default leading-only. Other three combinations documented/tested, not silently equivalent to default. Control selection occurs on initial admission and on trailing emission when applicable. |
| **Reviewed scope** | Ordinary non-reentrant delivery; default leading-only semantic vector; all four leading/trailing combinations and control next/complete variants qualified. No introduced scheduling. |
| **Validation status** | reviewed |

**Canonical behavior:** Default leading=true,trailing=false. On idle data next remember value, emit it and invoke durationSelector(emittedValue) to connect control unless source completed. Busy arrivals replace internal latest slot without emitting or restarting duration. First active control next closes duration; normal control completion without next also clears active gate, without trailing release. Default Data Source completion ends immediately, discards pending suppressed value and cancels control. With trailing=true, retain latest suppressed value; on control next emit it if pending and, while data source still open, start another duration using that emitted value even without another data next. With leading=false, idle data next starts duration without immediate emission. Both false suppress all next. With trailing=true and pending value plus still-active control, source complete waits for control: next releases pending and completes; complete without next completes without release; NEVER can leave output open indefinitely. Without pending/active control, complete immediately. Error or cancellation ends without a pending flush. No introduced scheduler or sharing. Finite synchronous EMPTY clears gate, so default mirrors input; optional variants differ.

**Qualification:** Default leading=true,trailing=false. On idle data next remember value, emit it and invoke durationSelector(emittedValue) to connect control unless source completed. Busy arrivals replace internal latest slot without emitting or restarting duration. First active control next closes duration; normal control completion without next also clears active gate, without trailing release. Default Data Source completion ends immediately, discards pending suppressed value and cancels control. With trailing=true, retain latest suppressed value; on control next emit it if pending and, while data source still open, start another duration using that emitted value even without another data next. With leading=false, idle data next starts duration without immediate emission. Both false suppress all next. With trailing=true and pending value plus still-active control, source complete waits for control: next releases pending and completes; complete without next completes without release; NEVER can leave output open indefinitely. Without pending/active control, complete immediately. Error or cancellation ends without a pending flush. No introduced scheduler or sharing. Finite synchronous EMPTY clears gate, so default mirrors input; optional variants differ. Scope: Ordinary non-reentrant delivery; default leading-only semantic vector; all four leading/trailing combinations and control next/complete variants qualified. No introduced scheduling. Completion profile (0.15.0): Default: control complete reopens gate without trailing emission; Data Source complete ends output immediately. Trailing variants may wait with pending value and active control; a later next flushes, complete without next drops it and ends.

**Select when:** In the default configuration emit the first value when idle, then suppress later arrivals while the selected duration input remains active. Default leading=true,trailing=false. On idle data next remember value, emit it and invoke durationSelector(emittedValue) to connect control unless source completed. Busy arrivals replace internal latest slot without emitting or restarting duration. First active control next closes duration; normal control completion without next also clears active gate, without trailing release. Default Data Source completion ends immediately, discards pending suppressed value and cancels control. With trailing=true, retain latest suppressed value; on control next emit it if pending and, while data source still open, start another duration using that emitted value even without another data next. With leading=false, idle data next starts duration without immediate emission. Both false suppress all next. With trailing=true and pending value plus still-active control, source complete waits for control: next releases pending and completes; complete without next completes without release; NEVER can leave output open indefinitely. Without pending/active control, complete immediately. Error or cancellation ends without a pending flush. No introduced scheduler or sharing. Finite synchronous EMPTY clears gate, so default mirrors input; optional variants differ. Scope: Ordinary non-reentrant delivery; default leading-only semantic vector; all four leading/trailing combinations and control next/complete variants qualified. No introduced scheduling. Completion profile (0.15.0): Default: control complete reopens gate without trailing emission; Data Source complete ends output immediately. Trailing variants may wait with pending value and active control; a later next flushes, complete without next drops it and ends.

**Exclude when:** Need latest quiet-period emission, first-arrival interval trailing release without rearming from emission, or a fixed scheduler duration as the direct API.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `data-completes-or-control-completes` |
| **Action** | `reopen-gate-on-control-complete-or-complete-on-data` |
| **Knowledge** | `control-ended-not-release-or-data-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/aee5517a7901b081aa0d4d7166a6558057cb4119/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Temporal behavior profile

Scoped classifications derived from the time-value Sensitivity axis and occurrence preservation distinction; neither implies payload invertibility or immunity to cancellation.

| Dimension | Description |
| --- | --- |
| **Behavior** | `gating` |
| **Pending delivery** | `single-latest-slot` |
| **Value sensitivity** | `yes` |
| **Time sensitivity** | `yes` |
| **Occurrence preservation** | `potentially-lossy` |

[Reactive Semantic Matrix — Sensitivity and lossiness](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/README.md). Read the qualified behavior for parameter and completion conditions.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Interaction limiting | limit emissions with a selected suppression interval | Rapid user actions and duration selector | Default forwards first idle action, suppresses busy arrivals, and permits next idle action after control next/complete. |

## Related behavior

- [throttleTime](throttleTime.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [audit](audit.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [debounce](debounce.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.
- [debounceTime](debounceTime.md) — contrast control origin, renewal or emission policy. Compare duration initiation, busy arrivals, release triggers, control completion and termination.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/aee5517a7901b081aa0d4d7166a6558057cb4119/knowledge/rkus.json) — record `operator.throttle`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/throttle.ts) — implementation blob `8c53a1c4455af045763d25017592f79b7f839ec5`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/throttle-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios inspected; scoped OP-13 tests authored. CI pending at authoring; legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
