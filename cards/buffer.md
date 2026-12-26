# Collect until an external release signal

**Reactive Knowledge Unit** · `operator.buffer`

> Batch values whenever an external control signal arrives.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Boundary — Signal |
| **Transformation** | Batch construction — accumulate ordered values and release arrays. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — data values; persistent closing Control Source. |
| **Output** | (T[])* — emitted ordered arrays; zero or more batches. |
| **Control** | Every closing next releases the current array and opens another; payload irrelevant. Data Source connected first. |
| **Time dependency** | Data next collects. Closing next releases, not closing complete. No introduced scheduler. |
| **Internal state** | One current array and persistent closing connection; memory grows without a release. |
| **Sharing** | No introduced sharing or replay; each subscription owns its own collections. Payload references are not deep-cloned. |
| **Cancellation** | Discard pending values; close owned Data and Control Source connections. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Allocate a collection on connection. Append each data value. Replace the current array before delivering it on each closing next.

**Decision:** One active collection; even an empty array is emitted on release. The same closing connection is reused.

**Completion:** Normal data completion flushes the active array even if empty, then completes. Closing complete alone is ignored.

**Failure:** Data or control failure propagates without flushing.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `buffer` |
| **Version** | 7.8.2 |
| **Semantic family** | BND |
| **Strategy** | BND.Signal |
| **Variant** | batchSignal — Collect until an external release signal |
| **Parameterization** | closingNotifier: ObservableInput; next payload is irrelevant; source is connected first. |
| **Reviewed scope** | Ordinary non-reentrant delivery; one persistent closing ObservableInput; source-first connection; no scheduler introduced. |
| **Validation status** | reviewed |

**Canonical behavior:** Allocate one empty buffer per subscription. Connect Data Source first, append each data next. On each closing Control Source next, detach the current array, replace it with a new empty array before emitting the old one. Closing completion is ignored; it does not flush or complete output. On source complete emit the current array even when empty, then complete. Source or control error fails without flushing; cancellation discards pending values and closes owned connections. A synchronously completing data source can finish before the notifier connects; do not assume a notifier-first ordering or absence of a late subscription attempt. No scheduler, sharing or replay introduced.

**Qualification:** Allocate one empty buffer per subscription. Connect Data Source first, append each data next. On each closing Control Source next, detach the current array, replace it with a new empty array before emitting the old one. Closing completion is ignored; it does not flush or complete output. On source complete emit the current array even when empty, then complete. Source or control error fails without flushing; cancellation discards pending values and closes owned connections. A synchronously completing data source can finish before the notifier connects; do not assume a notifier-first ordering or absence of a late subscription attempt. No scheduler, sharing or replay introduced. Scope: Ordinary non-reentrant delivery; one persistent closing ObservableInput; source-first connection; no scheduler introduced. Completion profile: normal Data Source completion establishes finality of the active collections; flush only allocated buffers. Control completion is not a release trigger.

**Select when:** Batch incoming values whenever an external control signal arrives. Allocate one empty buffer per subscription. Connect Data Source first, append each data next. On each closing Control Source next, detach the current array, replace it with a new empty array before emitting the old one. Closing completion is ignored; it does not flush or complete output. On source complete emit the current array even when empty, then complete. Source or control error fails without flushing; cancellation discards pending values and closes owned connections. A synchronously completing data source can finish before the notifier connects; do not assume a notifier-first ordering or absence of a late subscription attempt. No scheduler, sharing or replay introduced. Scope: Ordinary non-reentrant delivery; one persistent closing ObservableInput; source-first connection; no scheduler introduced. Completion profile: normal Data Source completion establishes finality of the active collections; flush only allocated buffers. Control completion is not a release trigger.

**Exclude when:** Need fixed count, independent open signals, scheduler timing or a newly selected closing input after each release.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `data-completes-control-completion-ignored` |
| **Action** | `flush-active-buffers-and-complete` |
| **Knowledge** | `data-ended-active-batches-final` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Autosave | batch values on an external signal | Edits and save-click signal | Every click emits accumulated edits (possibly empty); final normal completion flushes the current array. |

## Related behavior

- [bufferCount](bufferCount.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [bufferTime](bufferTime.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [bufferToggle](bufferToggle.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [bufferWhen](bufferWhen.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [toArray](toArray.md) — terminal aggregate contrast. Collect data into arrays; distinguish opening, release, membership and final flush.
- [window](window.md) — corresponding live Chunk boundary strategy. Same canonical boundary strategy, but output representation, opening timing and terminal policies may differ.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/knowledge/rkus.json) — record `operator.buffer`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/buffer.ts) — implementation blob `2ca2fdecd1990e4d686e4fe761e9cb7d54f88c83`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/buffer-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation inspected and upstream test inventory reviewed; scoped OP-11 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
