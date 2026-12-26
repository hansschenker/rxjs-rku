# Collect between independently signaled openings and closings

**Reactive Knowledge Unit** · `operator.bufferToggle`

> Collect values between independently signaled opening and closing boundaries.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Boundary — Toggle |
| **Transformation** | Batch construction — dynamic independent collection scopes; values may belong to zero, one or multiple arrays. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — data values; opening Control Source and per-opening closing selector. |
| **Output** | (T[])* — emitted ordered arrays; zero or more batches. |
| **Control** | Opening next creates a buffer and selects its closing input from the opening payload; associated closing next releases it. Openings connected first. |
| **Time dependency** | Driven by opening, data and closing notifications; no introduced scheduler. A synchronous closer can release an empty collection before data connects. |
| **Internal state** | Active ordered arrays and per-buffer closing connections; number and size can grow without bounds. |
| **Sharing** | No introduced sharing or replay; each subscription owns its own collections. Payload references are not deep-cloned. |
| **Cancellation** | Discard all pending collections and close owned data, opening and closing connections. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** On each opening next allocate a collection and connect the chosen closer. Append data to all active collections. Closing next removes and emits its associated collection.

**Decision:** There may be no active collection or overlapping collections. Closing releases only the associated array; closing next payload is irrelevant.

**Completion:** Opening complete prevents more openings; closing complete without next does not release. Data complete flushes all active arrays including empty, then completes; none active means no array.

**Failure:** Data, opening, closing or selector errors fail the workflow without flushing pending arrays.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `bufferToggle` |
| **Version** | 7.8.2 |
| **Semantic family** | BND |
| **Strategy** | BND.Toggle |
| **Variant** | batchToggle — Collect between independently signaled openings and closings |
| **Parameterization** | openings: ObservableInput<O>; closingSelector(openValue): ObservableInput; closing next payload irrelevant. |
| **Reviewed scope** | Ordinary non-reentrant delivery; opening ObservableInput and one closing ObservableInput per opening; synchronous finite closers allowed. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect openings before the Data Source. Each opening next allocates a new buffer and invokes closingSelector with the opening value. First associated closing next removes and emits that buffer (even empty) and releases that closing subscription. Opening or closing normal completion alone does not close buffers or output; completed opening stream prevents further openings. Data next goes into every active buffer; with none it is dropped. Source complete emits all remaining buffers in opening order, possibly empty, then completes; with no active buffers no array is emitted. Source, openings, closing or selector errors fail the workflow without flushing; downstream cancellation closes owned controls and drops pending buffers. No scheduler, sharing or replay introduced. Closing synchronously before source connection can emit an empty array.

**Qualification:** Connect openings before the Data Source. Each opening next allocates a new buffer and invokes closingSelector with the opening value. First associated closing next removes and emits that buffer (even empty) and releases that closing subscription. Opening or closing normal completion alone does not close buffers or output; completed opening stream prevents further openings. Data next goes into every active buffer; with none it is dropped. Source complete emits all remaining buffers in opening order, possibly empty, then completes; with no active buffers no array is emitted. Source, openings, closing or selector errors fail the workflow without flushing; downstream cancellation closes owned controls and drops pending buffers. No scheduler, sharing or replay introduced. Closing synchronously before source connection can emit an empty array. Scope: Ordinary non-reentrant delivery; opening ObservableInput and one closing ObservableInput per opening; synchronous finite closers allowed. Completion profile: normal Data Source completion establishes finality of the active collections; flush only allocated buffers. Control completion is not a release trigger.

**Select when:** Open a separate collection on each opening signal and close it using a control input selected for that opening. Connect openings before the Data Source. Each opening next allocates a new buffer and invokes closingSelector with the opening value. First associated closing next removes and emits that buffer (even empty) and releases that closing subscription. Opening or closing normal completion alone does not close buffers or output; completed opening stream prevents further openings. Data next goes into every active buffer; with none it is dropped. Source complete emits all remaining buffers in opening order, possibly empty, then completes; with no active buffers no array is emitted. Source, openings, closing or selector errors fail the workflow without flushing; downstream cancellation closes owned controls and drops pending buffers. No scheduler, sharing or replay introduced. Closing synchronously before source connection can emit an empty array. Scope: Ordinary non-reentrant delivery; opening ObservableInput and one closing ObservableInput per opening; synchronous finite closers allowed. Completion profile: normal Data Source completion establishes finality of the active collections; flush only allocated buffers. Control completion is not a release trigger.

**Exclude when:** Need exactly one always-active buffer, automatic time/count openings, or live inner streams rather than arrays.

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
| Session monitoring | collect between independently signaled openings and closings | Activity events; start and per-session end controls | One array for each closed session, with shared events in overlapping sessions; gaps excluded. |

## Related behavior

- [buffer](buffer.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [bufferCount](bufferCount.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [bufferTime](bufferTime.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [bufferWhen](bufferWhen.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [toArray](toArray.md) — terminal aggregate contrast. Collect data into arrays; distinguish opening, release, membership and final flush.
- [windowToggle](windowToggle.md) — corresponding live Chunk boundary strategy. Same canonical boundary strategy, but output representation, opening timing and terminal policies may differ.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/knowledge/rkus.json) — record `operator.bufferToggle`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferToggle.ts) — implementation blob `fabefbc539996074f528029c4406fd033885ac37`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/bufferToggle-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation inspected and upstream test inventory reviewed; scoped OP-11 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
