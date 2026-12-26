# Expose live chunks by count and starting stride

**Reactive Knowledge Unit** · `operator.windowCount`

> Observe live segments governed by number of arrivals.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Boundary — Count |
| **Transformation** | Chunk construction — expose count-bounded live segments; configurable overlap or gaps. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — ordered incoming values. |
| **Output** | (T*)* — live count-bounded chunks, including possible empty initial/trailing chunk. |
| **Control** | Positive count size and starting stride; default stride equals size. |
| **Time dependency** | Open initial chunk on connection; forward each next to active chunks, close by size, then open after each starting stride. |
| **Internal state** | Active connectors and source count; no retained payload history. |
| **Sharing** | Live chunk-local multicast through a Subject. Independent outer subscriptions allocate independent chunks/source connections. No default replay; subscribe during the observation lifetime. |
| **Cancellation** | Outer cancellation disconnects source and drops internal references; independently subscribed active chunks remain silent and open. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Forward each value to all active chunks. Close a chunk at size; open another when stride reached.

**Decision:** Size and stride determine overlap/gaps. Initial chunk is exposed even for empty source; exact final stride can leave an empty trailing chunk, unlike bufferCount.

**Completion:** Data complete completes active chunks then outer; no new chunk solely on completion.

**Failure:** Source error errors active chunks then outer.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `windowCount` |
| **Version** | 7.8.2 |
| **Semantic family** | BND |
| **Strategy** | BND.Count |
| **Variant** | chunkCount — Expose live chunks by count and starting stride |
| **Parameterization** | windowSize positive integer; startWindowEvery positive integer if specified; default 0 (nonpositive stride uses size in implementation). No scheduler. Positive-size/stride scope; arbitrary numeric arguments excluded. |
| **Reviewed scope** | Ordinary non-reentrant delivery, positive integer size/stride; default adjacent and finite overlap/gap variants tested; live local multicast without replay. |
| **Validation status** | reviewed |

**Canonical behavior:** Create initial Subject and emit its Observable at connection, before source next. For each source next, forward to every active window, close the oldest when its count threshold is reached, then increment source index and open a new chunk after each configured stride. In positive integer scope, equal size/stride gives adjacent segments; smaller stride overlaps; larger stride leaves gaps. Unlike bufferCount, the initial descriptor exists even for empty source, and a descriptor opened at an exact final stride can be an empty trailing chunk. Source completion completes active chunks in opening order then outer; error errors active chunks then outer. Explicit outer cancellation releases source and drops internal references, but does not complete/error or unsubscribe active Subjects themselves: retained independently subscribed chunks remain silent and open. No history or scheduler introduced.

**Qualification:** Create initial Subject and emit its Observable at connection, before source next. For each source next, forward to every active window, close the oldest when its count threshold is reached, then increment source index and open a new chunk after each configured stride. In positive integer scope, equal size/stride gives adjacent segments; smaller stride overlaps; larger stride leaves gaps. Unlike bufferCount, the initial descriptor exists even for empty source, and a descriptor opened at an exact final stride can be an empty trailing chunk. Source completion completes active chunks in opening order then outer; error errors active chunks then outer. Explicit outer cancellation releases source and drops internal references, but does not complete/error or unsubscribe active Subjects themselves: retained independently subscribed chunks remain silent and open. No history or scheduler introduced. Scope: Ordinary non-reentrant delivery, positive integer size/stride; default adjacent and finite overlap/gap variants tested; live local multicast without replay. Completion profile (0.14.0): Count threshold completes each admitted chunk; Data Source completion completes all remaining chunks (possibly empty). No additional descriptor allocated solely by complete.

**Select when:** Expose live sequence segments of up to a configured number of values, opening on connection and after each starting stride. Create initial Subject and emit its Observable at connection, before source next. For each source next, forward to every active window, close the oldest when its count threshold is reached, then increment source index and open a new chunk after each configured stride. In positive integer scope, equal size/stride gives adjacent segments; smaller stride overlaps; larger stride leaves gaps. Unlike bufferCount, the initial descriptor exists even for empty source, and a descriptor opened at an exact final stride can be an empty trailing chunk. Source completion completes active chunks in opening order then outer; error errors active chunks then outer. Explicit outer cancellation releases source and drops internal references, but does not complete/error or unsubscribe active Subjects themselves: retained independently subscribed chunks remain silent and open. No history or scheduler introduced. Scope: Ordinary non-reentrant delivery, positive integer size/stride; default adjacent and finite overlap/gap variants tested; live local multicast without replay. Completion profile (0.14.0): Count threshold completes each admitted chunk; Data Source completion completes all remaining chunks (possibly empty). No additional descriptor allocated solely by complete.

**Exclude when:** Need only nonempty arrays, fixed temporal boundaries, or no trailing empty descriptor after exact stride.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `complete-active-windows-and-outer` |
| **Knowledge** | `data-ended-active-chunks-final` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Incremental record processing | expose live chunks by count | Ordered incoming records | Live chunks of configured size/stride; observe values immediately; final partial or empty chunk can complete. |

## Related behavior

- [bufferCount](bufferCount.md) — corresponding Batch boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [window](window.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [windowTime](windowTime.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [windowToggle](windowToggle.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [windowWhen](windowWhen.md) — alternative Chunk boundary strategy. Compare segment representation, opening, closing, membership and lifetimes.
- [groupBy](groupBy.md) — contrast keyed distribution and outer lifetime. Compare segment representation, opening, closing, membership and lifetimes.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/knowledge/rkus.json) — record `operator.windowCount`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/windowCount.ts) — implementation blob `cf24e1bb1ba67c19ecea25ffcc794e13620e1542`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/windowCount-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios inspected; scoped OP-12 native tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
