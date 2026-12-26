# Collect values in scheduled time batches

**Reactive Knowledge Unit** · `operator.bufferTime`

> Collect values into batches governed by time, with optional early release by size.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Boundary — Time |
| **Transformation** | Batch construction — scheduled duration and optional maximum count. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — data values; duration, optional creation interval, size cap and scheduler. |
| **Output** | (T[])* — emitted ordered arrays; zero or more batches. |
| **Control** | Scheduled duration or size threshold closes each active buffer. Default opening on release; optional independent periodic opening. |
| **Time dependency** | Initial allocation before Data Source; scheduler provides duration and interval actions. A full buffer closes on data next. Same-frame ordering follows scheduler. |
| **Internal state** | Active ordered arrays and per-buffer scheduled handles; optional independent opening action. |
| **Sharing** | No introduced sharing or replay; each subscription owns its own collections. Payload references are not deep-cloned. |
| **Cancellation** | Discard pending arrays and cancel owned scheduled opening and closing actions. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Open a collection immediately and schedule its release. Append each data value to every active collection. On duration or size cap release and remove it; restart in default mode.

**Decision:** Independent interval can overlap or leave gaps; early size release can also leave a gap. Allocated empty buffers may be emitted.

**Completion:** Flush every still active array including empty, complete and release scheduled work. No active buffer means no final array.

**Failure:** Source error propagates without flushing pending arrays; owned scheduled work is released.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `bufferTime` |
| **Version** | 7.8.2 |
| **Semantic family** | BND |
| **Strategy** | BND.Time |
| **Variant** | batchTime — Collect values in scheduled time batches |
| **Parameterization** | bufferTimeSpan; optional bufferCreationInterval (null/omitted for restart on emit), maxBufferSize (omitted = Infinity), scheduler (default asyncScheduler). |
| **Reviewed scope** | Positive duration, positive creation interval when specified, positive integer maxBufferSize when specified; asyncScheduler default or ordinary virtual scheduler. No reentrant source/output delivery or zero-time scheduling in scope. |
| **Validation status** | reviewed |

**Canonical behavior:** Allocate initial buffer before source connection. Each buffer owns scheduled duration work. Default restart mode opens replacement after each duration or size-triggered emission; independent creation interval schedules openings regardless of closings. Add data next to every active buffer; max-size releases that buffer immediately and cancels its timer. Interval less than span can overlap, interval greater than span can leave gaps; early max-size release can also create gaps in independent-opening mode. Scheduled empty buffers may emit empty arrays. Source complete flushes all active buffers including empty, then completes and cancels scheduled work; error/cancel discards active buffers and cancels timers. Same-frame ordering depends on scheduler queue order. No implicit sharing or replay.

**Qualification:** Allocate initial buffer before source connection. Each buffer owns scheduled duration work. Default restart mode opens replacement after each duration or size-triggered emission; independent creation interval schedules openings regardless of closings. Add data next to every active buffer; max-size releases that buffer immediately and cancels its timer. Interval less than span can overlap, interval greater than span can leave gaps; early max-size release can also create gaps in independent-opening mode. Scheduled empty buffers may emit empty arrays. Source complete flushes all active buffers including empty, then completes and cancels scheduled work; error/cancel discards active buffers and cancels timers. Same-frame ordering depends on scheduler queue order. No implicit sharing or replay. Scope: Positive duration, positive creation interval when specified, positive integer maxBufferSize when specified; asyncScheduler default or ordinary virtual scheduler. No reentrant source/output delivery or zero-time scheduling in scope. Completion profile: normal Data Source completion establishes finality of the active collections; flush only allocated buffers. Control completion is not a release trigger.

**Select when:** Release accumulated values after a scheduled duration, with optional independent creation interval and maximum size. Allocate initial buffer before source connection. Each buffer owns scheduled duration work. Default restart mode opens replacement after each duration or size-triggered emission; independent creation interval schedules openings regardless of closings. Add data next to every active buffer; max-size releases that buffer immediately and cancels its timer. Interval less than span can overlap, interval greater than span can leave gaps; early max-size release can also create gaps in independent-opening mode. Scheduled empty buffers may emit empty arrays. Source complete flushes all active buffers including empty, then completes and cancels scheduled work; error/cancel discards active buffers and cancels timers. Same-frame ordering depends on scheduler queue order. No implicit sharing or replay. Scope: Positive duration, positive creation interval when specified, positive integer maxBufferSize when specified; asyncScheduler default or ordinary virtual scheduler. No reentrant source/output delivery or zero-time scheduling in scope. Completion profile: normal Data Source completion establishes finality of the active collections; flush only allocated buffers. Control completion is not a release trigger.

**Exclude when:** Need count-only control, a business signal to close, or no scheduler-introduced work.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `flush-active-buffers-and-complete` |
| **Knowledge** | `data-ended-active-batches-final` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Telemetry | batch values by elapsed time | Sensor readings and virtual 5-second boundaries | Periodic arrays including empty batches; final active arrays on normal completion. |

## Related behavior

- [buffer](buffer.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [bufferCount](bufferCount.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [bufferToggle](bufferToggle.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [bufferWhen](bufferWhen.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [toArray](toArray.md) — terminal aggregate contrast. Collect data into arrays; distinguish opening, release, membership and final flush.
- [windowTime](windowTime.md) — corresponding live Chunk boundary strategy. Same canonical boundary strategy, but output representation, opening timing and terminal policies may differ.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `operator.bufferTime`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferTime.ts) — implementation blob `43a7b13669803dd746e4b27dab29e1d3da00b2e0`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/bufferTime-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation inspected and upstream test inventory reviewed; scoped OP-11 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
