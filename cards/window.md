# Expose live chunks separated by an external signal

**Reactive Knowledge Unit** · `operator.window`

> Observe successive live segments separated by external signals.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Boundary — Signal |
| **Transformation** | Chunk construction — expose a live stream at opening; forward values until its boundary. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source and persistent closing Control Source. |
| **Output** | (T*)* — live inner streams exposed at opening, possibly empty. |
| **Control** | Persistent closing signal; payload irrelevant. |
| **Time dependency** | Initial descriptor before Data Source connection; data connects before control. Closing next completes current chunk and opens replacement. |
| **Internal state** | Current live connector and closing subscription; no payload history. |
| **Sharing** | Live chunk-local multicast through a Subject. Independent outer subscriptions allocate independent chunks/source connections. No default replay; subscribe during the observation lifetime. |
| **Cancellation** | Outer cancellation stops source and control and disposes active Subject without terminal notification to independent inner observers. Late subscription may throw ObjectUnsubscribedError. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Create and expose an initial live chunk; forward data next to it. Closing next completes current chunk and creates a fresh live chunk.

**Decision:** Closing complete alone is ignored. A late subscriber misses earlier values. Initial descriptor is asObservable(); later descriptors are raw Subjects in 7.8.2.

**Completion:** Data Source completion completes active chunk then outer. No extra descriptor at data completion.

**Failure:** Source/control error reaches current chunk and outer. Cancellation is not completion.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `window` |
| **Version** | 7.8.2 |
| **Semantic family** | BND |
| **Strategy** | BND.Signal |
| **Variant** | chunkSignal — Expose live chunks separated by an external signal |
| **Parameterization** | windowBoundaries: ObservableInput; payload ignored. Persistent Control Source, no introduced scheduler. No implicit whole-workflow sharing; each exposed chunk shares its live Subject. |
| **Reviewed scope** | Ordinary non-reentrant delivery, one persistent closing Control Source; independently observed window lifetime and pinned cancellation behavior qualified. |
| **Validation status** | reviewed |

**Canonical behavior:** Allocate a Subject per chunk and expose the initial Observable before connecting Data Source, then connect the persistent closing Control Source. Data next is forwarded immediately to the current Subject; no history/replay. Closing next completes the current chunk and emits the replacement Subject (the initial descriptor is asObservable(), later descriptors are Subjects in pinned 7.8.2). Closing completion is ignored. Data completion completes current chunk then outer; data/control error errors current chunk then outer. Explicit outer cancellation disconnects source/control and unsubscribes active Subject without notifying independently subscribed inner observers of completion or error; late subscription to that disposed chunk can throw ObjectUnsubscribedError. Separate outer connections allocate independent Subjects; observing a chunk does not keep the source alive. Source-first order means a synchronous source may finish before control is connected.

**Qualification:** Allocate a Subject per chunk and expose the initial Observable before connecting Data Source, then connect the persistent closing Control Source. Data next is forwarded immediately to the current Subject; no history/replay. Closing next completes the current chunk and emits the replacement Subject (the initial descriptor is asObservable(), later descriptors are Subjects in pinned 7.8.2). Closing completion is ignored. Data completion completes current chunk then outer; data/control error errors current chunk then outer. Explicit outer cancellation disconnects source/control and unsubscribes active Subject without notifying independently subscribed inner observers of completion or error; late subscription to that disposed chunk can throw ObjectUnsubscribedError. Separate outer connections allocate independent Subjects; observing a chunk does not keep the source alive. Source-first order means a synchronous source may finish before control is connected. Scope: Ordinary non-reentrant delivery, one persistent closing Control Source; independently observed window lifetime and pinned cancellation behavior qualified. Completion profile (0.14.0): Control next closes one chunk and opens the next; control complete does not close either. Normal Data Source completion completes the active chunk then outer.

**Select when:** Open one live sequence segment immediately and replace it whenever an external closing signal arrives. Allocate a Subject per chunk and expose the initial Observable before connecting Data Source, then connect the persistent closing Control Source. Data next is forwarded immediately to the current Subject; no history/replay. Closing next completes the current chunk and emits the replacement Subject (the initial descriptor is asObservable(), later descriptors are Subjects in pinned 7.8.2). Closing completion is ignored. Data completion completes current chunk then outer; data/control error errors current chunk then outer. Explicit outer cancellation disconnects source/control and unsubscribes active Subject without notifying independently subscribed inner observers of completion or error; late subscription to that disposed chunk can throw ObjectUnsubscribedError. Separate outer connections allocate independent Subjects; observing a chunk does not keep the source alive. Source-first order means a synchronous source may finish before control is connected. Scope: Ordinary non-reentrant delivery, one persistent closing Control Source; independently observed window lifetime and pinned cancellation behavior qualified. Completion profile (0.14.0): Control next closes one chunk and opens the next; control complete does not close either. Normal Data Source completion completes the active chunk then outer.

**Exclude when:** Need arrays released at closure, replay for late listeners, independently opened chunks, or regenerated closing sources.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `data-completes-control-completion-ignored` |
| **Action** | `complete-active-windows-and-outer` |
| **Knowledge** | `data-ended-active-chunks-final` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Session segmentation | expose live chunks separated by an external signal | Live readings and a segment boundary signal | Expose an initial chunk; each signal completes it and exposes another, with live readings forwarded. |

## Related behavior

- [buffer](buffer.md) — corresponding Batch boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [windowCount](windowCount.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [windowTime](windowTime.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [windowToggle](windowToggle.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [windowWhen](windowWhen.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [groupBy](groupBy.md) — contrast keyed distribution and outer lifetime. Compare segment representation, opening, closing, membership and lifetimes.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/knowledge/rkus.json) — record `operator.window`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/window.ts) — implementation blob `b8250cbc2ef8fc92c2e8f7697d5c05a7f0ab8683`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/window-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios inspected; scoped OP-12 native tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
