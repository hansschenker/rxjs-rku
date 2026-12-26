# Collect values in count-based batches

**Reactive Knowledge Unit** · `operator.bufferCount`

> Collect values into batches of a specified count.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Boundary — Count |
| **Transformation** | Batch construction — count-based ordered collections, with optional overlapping or gapped membership. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — data values; configured positive integer size and stride. |
| **Output** | (T[])* — emitted ordered arrays; zero or more batches. |
| **Control** | Allocate on first source value and every stride; release at configured size. Default stride equals size. |
| **Time dependency** | Source next drives both index and size; no introduced scheduler. |
| **Internal state** | Source index and active arrays. In positive finite size/stride scope, pending membership is bounded by those parameters. |
| **Sharing** | No introduced sharing or replay; each subscription owns its own collections. Payload references are not deep-cloned. |
| **Cancellation** | Discard unfinished collections and disconnect data. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Open at indices divisible by stride, append to every active collection, release and remove each full collection.

**Decision:** Stride equal to size partitions; smaller stride overlaps; larger stride leaves gaps. No empty array is manufactured.

**Completion:** Flush all remaining active partial arrays in opening order; empty source and exact full-batch ending produce no extra empty array.

**Failure:** Source error propagates without releasing partial collections.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `bufferCount` |
| **Version** | 7.8.2 |
| **Semantic family** | BND |
| **Strategy** | BND.Count |
| **Variant** | batchCount — Collect values in count-based batches |
| **Parameterization** | bufferSize > 0 and startBufferEvery > 0, both integers; null/omitted stride = bufferSize. Other numbers not classified. |
| **Reviewed scope** | Positive integer bufferSize and startBufferEvery; default stride equals size. Ordinary non-reentrant delivery. |
| **Validation status** | reviewed |

**Canonical behavior:** At source index 0 and each stride thereafter allocate an empty buffer before adding that value. Append the arriving value to every active buffer; emit and remove buffers reaching size. Stride equal to size partitions values; smaller stride overlaps, larger stride drops values between active buffers. Normal source completion emits all remaining active partial buffers in opening order, then completes; empty source or exact full-batch ending produces no extra empty batch. Errors and cancellation discard unreleased buffers. Count comes from data arrivals, not wall-clock time. No introduced scheduler, sharing or replay.

**Qualification:** At source index 0 and each stride thereafter allocate an empty buffer before adding that value. Append the arriving value to every active buffer; emit and remove buffers reaching size. Stride equal to size partitions values; smaller stride overlaps, larger stride drops values between active buffers. Normal source completion emits all remaining active partial buffers in opening order, then completes; empty source or exact full-batch ending produces no extra empty batch. Errors and cancellation discard unreleased buffers. Count comes from data arrivals, not wall-clock time. No introduced scheduler, sharing or replay. Scope: Positive integer bufferSize and startBufferEvery; default stride equals size. Ordinary non-reentrant delivery. Completion profile: normal Data Source completion establishes finality of the active collections; flush only allocated buffers. Control completion is not a release trigger.

**Select when:** Batch values by a fixed number of arrivals with a configurable starting stride. At source index 0 and each stride thereafter allocate an empty buffer before adding that value. Append the arriving value to every active buffer; emit and remove buffers reaching size. Stride equal to size partitions values; smaller stride overlaps, larger stride drops values between active buffers. Normal source completion emits all remaining active partial buffers in opening order, then completes; empty source or exact full-batch ending produces no extra empty batch. Errors and cancellation discard unreleased buffers. Count comes from data arrivals, not wall-clock time. No introduced scheduler, sharing or replay. Scope: Positive integer bufferSize and startBufferEvery; default stride equals size. Ordinary non-reentrant delivery. Completion profile: normal Data Source completion establishes finality of the active collections; flush only allocated buffers. Control completion is not a release trigger.

**Exclude when:** Need time-based batching, independent opening signals, or only one final aggregate.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `flush-active-buffers-and-complete` |
| **Knowledge** | `data-ended-active-batches-final` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Order processing | batch values by count | Orders a,b,c,d,e; size 2 | [a,b], [c,d], [e] on successful completion. |

## Related behavior

- [buffer](buffer.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [bufferTime](bufferTime.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [bufferToggle](bufferToggle.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [bufferWhen](bufferWhen.md) — alternative batch boundary policy. Collect data into arrays; distinguish opening, release, membership and final flush.
- [toArray](toArray.md) — terminal aggregate contrast. Collect data into arrays; distinguish opening, release, membership and final flush.
- [windowCount](windowCount.md) — corresponding live Chunk boundary strategy. Same canonical boundary strategy, but output representation, opening timing and terminal policies may differ.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/knowledge/rkus.json) — record `operator.bufferCount`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/bufferCount.ts) — implementation blob `1d82d2c213fd381bfa8301fdfb0331a955b5181e`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/bufferCount-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation inspected and upstream test inventory reviewed; scoped OP-11 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
