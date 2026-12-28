# Expose independently opened and closed live chunks

**Reactive Knowledge Unit** · `operator.windowToggle`

> Expose live observation scopes between independent opening and closing signals.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Boundary — Toggle |
| **Transformation** | Chunk construction — independently controlled live observation scopes. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source, opening Control Source and closing selector. |
| **Output** | (T*)* — zero or more live chunks, possibly overlapping, empty or gapped. |
| **Control** | Opening next creates chunk; closing selector chooses per-chunk Control Source. |
| **Time dependency** | Connect openings before data. Select closer before exposing descriptor, then connect closer; closing next closes associated chunk. |
| **Internal state** | Active Subjects and per-chunk control subscriptions; no payload history. |
| **Sharing** | Live chunk-local multicast through a Subject. Independent outer subscriptions allocate independent chunks/source connections. No default replay; subscribe during the observation lifetime. |
| **Cancellation** | Outer cancel disconnects controls/source and disposes active Subjects without inner terminal notification. Late subscription may throw. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Create chunk on opening, forward data to active chunks, complete each on its closing next.

**Decision:** Opening or closing complete alone does not close active chunks. With no active chunk, data is not delivered.

**Completion:** Data completion completes all active chunks then outer.

**Failure:** Data/closer/selector errors reach active chunks and outer. Opening Observable error uses default outer-only forwarding; with established data connection, active Subjects are disposed without inner terminal notification.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `windowToggle` |
| **Version** | 7.8.2 |
| **Semantic family** | BND |
| **Strategy** | BND.Toggle |
| **Variant** | chunkToggle — Expose independently opened and closed live chunks |
| **Parameterization** | openings ObservableInput<O>; closingSelector(openValue): ObservableInput. Opening payload selects closer; closing payload ignored. No scheduler. |
| **Reviewed scope** | Ordinary non-reentrant delivery; default Subject connectors, external openings and associated closers. Opening-error difference characterized with established source connection; synchronous finite closers supported. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect opening Control Source before Data Source. On each opening next allocate Subject and register it, invoke closingSelector(openValue) and convert to Observable, emit chunk descriptor, then subscribe to associated closing input. First closing next removes and completes that chunk, cancels closer. Opening/closing complete alone is ignored; opening completion prevents new windows. Data next goes to every active chunk (snapshot of array); with no active window value is not delivered. Source normal completion completes all active chunks then outer. Source error, closing error and selector/conversion exception propagate to active chunks and outer. Important 7.8.2 distinction: opening Observable error uses default outer error forwarding, not handleError; active chunk Subjects are disposed by source finalizer without inner error or complete if source connection exists. Outer cancellation likewise disposes active Subjects without inner terminal notification and late subscription can throw ObjectUnsubscribedError. No scheduler introduced; no history; each window multicast only within outer connection. Synchronous closing next may complete empty window before data connection; synchronous selector failure can prevent descriptor exposure.

**Qualification:** Connect opening Control Source before Data Source. On each opening next allocate Subject and register it, invoke closingSelector(openValue) and convert to Observable, emit chunk descriptor, then subscribe to associated closing input. First closing next removes and completes that chunk, cancels closer. Opening/closing complete alone is ignored; opening completion prevents new windows. Data next goes to every active chunk (snapshot of array); with no active window value is not delivered. Source normal completion completes all active chunks then outer. Source error, closing error and selector/conversion exception propagate to active chunks and outer. Important 7.8.2 distinction: opening Observable error uses default outer error forwarding, not handleError; active chunk Subjects are disposed by source finalizer without inner error or complete if source connection exists. Outer cancellation likewise disposes active Subjects without inner terminal notification and late subscription can throw ObjectUnsubscribedError. No scheduler introduced; no history; each window multicast only within outer connection. Synchronous closing next may complete empty window before data connection; synchronous selector failure can prevent descriptor exposure. Scope: Ordinary non-reentrant delivery; default Subject connectors, external openings and associated closers. Opening-error difference characterized with established source connection; synchronous finite closers supported. Completion profile (0.14.0): Opening and closing complete alone do not close chunks. Closing next completes its associated window. Data complete completes remaining windows then outer.

**Select when:** Expose a new live chunk for each opening signal and complete it on its associated closing signal. Connect opening Control Source before Data Source. On each opening next allocate Subject and register it, invoke closingSelector(openValue) and convert to Observable, emit chunk descriptor, then subscribe to associated closing input. First closing next removes and completes that chunk, cancels closer. Opening/closing complete alone is ignored; opening completion prevents new windows. Data next goes to every active chunk (snapshot of array); with no active window value is not delivered. Source normal completion completes all active chunks then outer. Source error, closing error and selector/conversion exception propagate to active chunks and outer. Important 7.8.2 distinction: opening Observable error uses default outer error forwarding, not handleError; active chunk Subjects are disposed by source finalizer without inner error or complete if source connection exists. Outer cancellation likewise disposes active Subjects without inner terminal notification and late subscription can throw ObjectUnsubscribedError. No scheduler introduced; no history; each window multicast only within outer connection. Synchronous closing next may complete empty window before data connection; synchronous selector failure can prevent descriptor exposure. Scope: Ordinary non-reentrant delivery; default Subject connectors, external openings and associated closers. Opening-error difference characterized with established source connection; synchronous finite closers supported. Completion profile (0.14.0): Opening and closing complete alone do not close chunks. Closing next completes its associated window. Data complete completes remaining windows then outer.

**Exclude when:** Need fixed adjacent windows, arrays at release, closing complete as a boundary or uniform error delivery from all controls.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `data-completes-control-completion-ignored` |
| **Action** | `complete-active-windows-and-outer` |
| **Knowledge** | `data-ended-active-chunks-final` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Interaction scopes | expose independently opened and closed live chunks | Pointer events with independent start/stop signals | One live chunk per opening; forward during scope; independently close each chunk. |

## Related behavior

- [bufferToggle](bufferToggle.md) — corresponding Batch boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [window](window.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [windowCount](windowCount.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [windowTime](windowTime.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [windowWhen](windowWhen.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [groupBy](groupBy.md) — contrast keyed distribution and outer lifetime. Compare segment representation, opening, closing, membership and lifetimes.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `operator.windowToggle`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowToggle.ts) — implementation blob `a17bef5fa66986ed7224a665ce48c3057b36b0b6`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/windowToggle-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios inspected; scoped OP-12 native tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
