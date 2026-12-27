# Collect with a regenerated closing signal

**Reactive Knowledge Unit** · `operator.bufferWhen`

> Collect values using a freshly selected closing condition for each batch.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Boundary — Closing |
| **Transformation** | Batch construction — sequential collection scopes with regenerated closing controls. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — data values; zero-argument closing selector. |
| **Output** | (T[])* — emitted ordered arrays; zero or more batches. |
| **Control** | Select and connect a closing input initially and after each closing next; first closer connected before data. |
| **Time dependency** | Closing next renews the control and releases array. Completion without next is ignored. No introduced scheduler. |
| **Internal state** | One current array and current closing connection; selector invocation per renewal. |
| **Sharing** | No introduced sharing or replay; each subscription owns its own collections. Payload references are not deep-cloned. |
| **Cancellation** | Discard pending collection and release owned connections; selector may still execute on the current release call stack after downstream close. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Open first collection and select closer. On closing next disconnect old closer, allocate replacement, release previous array and select next closer.

**Decision:** One active collection; even empty arrays can be emitted. Empty closer leaves collection active. Repeated synchronous closing next can recursively renew before data connects and exhaust the stack.

**Completion:** Data complete flushes current array including empty, then completes. Control complete without next does not release or renew.

**Failure:** Selector, closing or data error fails the workflow without flushing pending data.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `bufferWhen` |
| **Version** | 7.8.2 |
| **Semantic family** | BND |
| **Strategy** | BND.Closing |
| **Variant** | batchWhen — Collect with a regenerated closing signal |
| **Parameterization** | closingSelector(): ObservableInput; invoked initially and on every closing next; no opening payload argument. |
| **Reviewed scope** | Ordinary non-reentrant delivery; closingSelector returns a control that does not synchronously emit on every recursive renewal. No introduced scheduler. |
| **Validation status** | reviewed |

**Canonical behavior:** Open the first buffer and connect the selected closing input before connecting data. A closing next unsubscribes its control, allocates a new empty buffer, emits the prior array, invokes selector and connects the new control. Control completion without next is ignored; EMPTY leaves the buffer collecting until source completion, not repeatedly reopened. Normal data completion emits current buffer (including empty), then completes. Selector/control/source failure propagates without flushing; cancellation releases owned controls and discards pending buffer. Repeated synchronous closing next can recursively reopen before data connects and exhaust the stack; do not use perpetually synchronous emission as a safe periodic control. The selector can also be invoked on the same stack after downstream closes during a release; no blanket guarantee of physical interruption. No scheduler, sharing or replay introduced.

**Qualification:** Open the first buffer and connect the selected closing input before connecting data. A closing next unsubscribes its control, allocates a new empty buffer, emits the prior array, invokes selector and connects the new control. Control completion without next is ignored; EMPTY leaves the buffer collecting until source completion, not repeatedly reopened. Normal data completion emits current buffer (including empty), then completes. Selector/control/source failure propagates without flushing; cancellation releases owned controls and discards pending buffer. Repeated synchronous closing next can recursively reopen before data connects and exhaust the stack; do not use perpetually synchronous emission as a safe periodic control. The selector can also be invoked on the same stack after downstream closes during a release; no blanket guarantee of physical interruption. No scheduler, sharing or replay introduced. Scope: Ordinary non-reentrant delivery; closingSelector returns a control that does not synchronously emit on every recursive renewal. No introduced scheduler. Completion profile: normal Data Source completion establishes finality of the active collections; flush only allocated buffers. Control completion is not a release trigger.

**Select when:** Maintain one collection and select a fresh closing input each time it is opened. Open the first buffer and connect the selected closing input before connecting data. A closing next unsubscribes its control, allocates a new empty buffer, emits the prior array, invokes selector and connects the new control. Control completion without next is ignored; EMPTY leaves the buffer collecting until source completion, not repeatedly reopened. Normal data completion emits current buffer (including empty), then completes. Selector/control/source failure propagates without flushing; cancellation releases owned controls and discards pending buffer. Repeated synchronous closing next can recursively reopen before data connects and exhaust the stack; do not use perpetually synchronous emission as a safe periodic control. The selector can also be invoked on the same stack after downstream closes during a release; no blanket guarantee of physical interruption. No scheduler, sharing or replay introduced. Scope: Ordinary non-reentrant delivery; closingSelector returns a control that does not synchronously emit on every recursive renewal. No introduced scheduler. Completion profile: normal Data Source completion establishes finality of the active collections; flush only allocated buffers. Control completion is not a release trigger.

**Exclude when:** Need one persistent notifier subscription, independent open signals, or a selector repeatedly emitting synchronously.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `data-completes-control-completion-ignored` |
| **Action** | `flush-active-buffers-and-complete` |
| **Knowledge** | `data-ended-active-batches-final` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Adaptive batching | collect with a regenerated closing signal | Messages and a newly computed closing condition per batch | One array per closing signal; next batch selects its own closing input. |

## Related behavior

- [buffer](buffer.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [bufferCount](bufferCount.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [bufferTime](bufferTime.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [bufferToggle](bufferToggle.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [toArray](toArray.md) — terminal aggregate contrast. Collect data into arrays; distinguish opening, release, membership and final flush.
- [windowWhen](windowWhen.md) — corresponding live Chunk boundary strategy. Same canonical boundary strategy, but output representation, opening timing and terminal policies may differ.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `operator.bufferWhen`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferWhen.ts) — implementation blob `ee644020f1a58b8cdc00398f6c30d9946254d5bb`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/bufferWhen-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation inspected and upstream test inventory reviewed; scoped OP-11 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
