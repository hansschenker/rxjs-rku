# Expose live chunks with regenerated closing controls

**Reactive Knowledge Unit** · `operator.windowWhen`

> Choose a fresh closing control for each live segment.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Boundary — Closing |
| **Transformation** | Chunk construction — sequentially renew live observation scopes. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source and closing selector producing fresh Control Sources. |
| **Output** | (T*)* — sequential live chunks, possibly empty. |
| **Control** | Closing selector invoked at each opening; closing next OR complete renews. |
| **Time dependency** | Emit initial chunk, select/connect closer before data. Closing next or complete completes current chunk and creates replacement. |
| **Internal state** | Current live connector and regenerated closing subscription; no payload history. |
| **Sharing** | Live chunk-local multicast through a Subject. Independent outer subscriptions allocate independent chunks/source connections. No default replay; subscribe during the observation lifetime. |
| **Cancellation** | Outer cancellation disconnects data/closer without terminal notification to independently subscribed active chunk; retained chunk remains silent/open. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Expose each chunk immediately. A closing next or complete completes current chunk, exposes another, and chooses its closer.

**Decision:** Unlike bufferWhen, EMPTY closer renews; repeated synchronous closure can recur without bound. Late subscribers miss earlier values.

**Completion:** Data completion closes current chunk then outer; control completion closes and renews chunk, not outer.

**Failure:** Data/control/selector error reaches current chunk and outer. Unbounded synchronous closure hazard source-inspected; bounded renewal tested.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `windowWhen` |
| **Version** | 7.8.2 |
| **Semantic family** | BND |
| **Strategy** | BND.Closing |
| **Variant** | chunkWhen — Expose live chunks with regenerated closing controls |
| **Parameterization** | closingSelector(): ObservableInput, invoked initially and on each renewal. next and complete both trigger; no scheduler. Bounded synchronous renewals or asynchronous/event-driven closers. |
| **Reviewed scope** | Ordinary non-reentrant delivery; finite synchronous renewal or asynchronous closers; perpetually synchronous next/complete excluded. Live multicast within outer connection, no default replay. |
| **Validation status** | reviewed |

**Canonical behavior:** Initially create and expose a Subject-backed chunk before selecting and connecting closer, then connect Data Source. Each closing next OR closing complete unsubscribes old closer, completes current chunk, exposes new chunk, calls selector and connects fresh closer. No closing payload needed. Data next forwarded live to current chunk. Data completion completes current chunk then outer. Source/control error or selector/conversion failure errors current chunk and outer. Explicit outer cancellation disconnects source and closer, drops references without terminally notifying independently subscribed active chunk; it remains silent/open. No replay or scheduling. Contrast bufferWhen: EMPTY closer triggers renewal here, rather than leaving the current scope open. Repeated synchronous next or complete can recursively renew indefinitely before Data Source connects; unbounded recursion hazard source-inspected, not stress tested. Use a control that does not synchronously close on every renewal. Selector may run in same stack after outer closes during descriptor emission; scope excludes reentrant cases.

**Qualification:** Initially create and expose a Subject-backed chunk before selecting and connecting closer, then connect Data Source. Each closing next OR closing complete unsubscribes old closer, completes current chunk, exposes new chunk, calls selector and connects fresh closer. No closing payload needed. Data next forwarded live to current chunk. Data completion completes current chunk then outer. Source/control error or selector/conversion failure errors current chunk and outer. Explicit outer cancellation disconnects source and closer, drops references without terminally notifying independently subscribed active chunk; it remains silent/open. No replay or scheduling. Contrast bufferWhen: EMPTY closer triggers renewal here, rather than leaving the current scope open. Repeated synchronous next or complete can recursively renew indefinitely before Data Source connects; unbounded recursion hazard source-inspected, not stress tested. Use a control that does not synchronously close on every renewal. Selector may run in same stack after outer closes during descriptor emission; scope excludes reentrant cases. Scope: Ordinary non-reentrant delivery; finite synchronous renewal or asynchronous closers; perpetually synchronous next/complete excluded. Live multicast within outer connection, no default replay. Completion profile (0.14.0): Closing next or complete completes current chunk and opens another; Data Source complete completes current chunk and outer without renewal. Control completion establishes a chunk boundary, not Data Source finality.

**Select when:** Open a live chunk and choose a fresh closing input each time the current chunk closes. Initially create and expose a Subject-backed chunk before selecting and connecting closer, then connect Data Source. Each closing next OR closing complete unsubscribes old closer, completes current chunk, exposes new chunk, calls selector and connects fresh closer. No closing payload needed. Data next forwarded live to current chunk. Data completion completes current chunk then outer. Source/control error or selector/conversion failure errors current chunk and outer. Explicit outer cancellation disconnects source and closer, drops references without terminally notifying independently subscribed active chunk; it remains silent/open. No replay or scheduling. Contrast bufferWhen: EMPTY closer triggers renewal here, rather than leaving the current scope open. Repeated synchronous next or complete can recursively renew indefinitely before Data Source connects; unbounded recursion hazard source-inspected, not stress tested. Use a control that does not synchronously close on every renewal. Selector may run in same stack after outer closes during descriptor emission; scope excludes reentrant cases. Scope: Ordinary non-reentrant delivery; finite synchronous renewal or asynchronous closers; perpetually synchronous next/complete excluded. Live multicast within outer connection, no default replay. Completion profile (0.14.0): Closing next or complete completes current chunk and opens another; Data Source complete completes current chunk and outer without renewal. Control completion establishes a chunk boundary, not Data Source finality.

**Exclude when:** Need a persistent closer, arrays at release, ignoring control completion, or a perpetually synchronous closing factory.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `data-completes-or-regenerated-control-completes` |
| **Action** | `renew-window-on-control-complete-or-complete-all-on-data` |
| **Knowledge** | `control-ended-chunk-boundary-or-data-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Adaptive observation | expose live chunks with regenerated closing controls | Readings and a selector for each next observation boundary | Live chunk followed by fresh chunk on every closing next or complete; normal data completion ends all. |

## Related behavior

- [bufferWhen](bufferWhen.md) — corresponding Batch boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [window](window.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [windowCount](windowCount.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [windowTime](windowTime.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [windowToggle](windowToggle.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [groupBy](groupBy.md) — contrast keyed distribution and outer lifetime. Compare segment representation, opening, closing, membership and lifetimes.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/26e0a4fbf3dc7d97d0cc8c09d8cd85080447a8a0/knowledge/rkus.json) — record `operator.windowWhen`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowWhen.ts) — implementation blob `ec31be01f019f05ebc75d1164bbdbfec1efac554`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/windowWhen-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios inspected; scoped OP-12 native tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
