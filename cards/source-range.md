# Count consecutive integers

**Reactive Knowledge Unit** · `source.range`

> Emit a fixed number of consecutive integers from a chosen start.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Count consecutive integers |
| **Transformation** | A start and count define an increasing sequence. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | No incoming sequence. Supply a count and optionally a start. |
| **Output** | For a positive count, deliver that many integers unless cancelled. A nonpositive count yields no values. |
| **Control** | Increase by one until the exclusive end. |
| **Time dependency** | Synchronous by default. Scheduled positive ranges advance on the scheduler. |
| **Internal state** | Each connection holds a cursor and uses the same exclusive end. |
| **Sharing** | Each connection starts again at the requested start. |
| **Cancellation** | Closing stops further increments from reaching the consumer and cancels scheduled work. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Deliver the current integer and advance by one.

**Decision:** Produce while the cursor is below the exclusive end.

**Completion:** Complete after the requested count. A nonpositive count completes immediately, even with a scheduler.

**Failure:** There is no failure branch for ordinary safe integers under the default policy.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:range` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.Count |
| **Variant** | count-up |
| **Parameterization** | range(count) starts at zero. range(start, count) starts at start. A third scheduler argument is deprecated. |
| **Reviewed scope** | Safe integer start, count and exclusive end. The scheduled variant is tested separately. Fractional counts and precision loss are outside scope. |
| **Validation status** | reviewed |

**Canonical behavior:** On each connection count upward by one until reaching start + count. A nonpositive count returns EMPTY before the scheduler is considered.

**Qualification:** The second number specifies how many values to produce. For example, range(5, 3) ends after 7. A single argument of 3 produces 0, 1 and 2.

**Select when:** Emit a fixed number of consecutive integers from a chosen start.

**Exclude when:** Use generate for a different step, a dynamic condition or a custom projection.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `count-up` |
| **State lifetime** | `per-subscription` |
| **Cancellation policy** | `stop-production` |

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/SRC-01.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/test/sources.test.ts).

## Completion profile

A producer can reach its own stopping condition or relay the end of an adapted input. Closing a connection sends no completion notification.

| Dimension | Description |
| --- | --- |
| **Origin** | `producer` |
| **Condition** | `count-exhausted` |
| **Action** | `complete-output` |
| **Knowledge** | `iteration-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Pagination | Produce three page numbers starting at five | range(5, 3) | 5, 6, 7, then complete. No page request is made by range. |

## Related behavior

- [rxjs:generate](source-generate.md) — contrast. A fixed ascending sequence specializes iteration to a unit step and a count.
- [rxjs:interval](source-interval.md) — contrast. A range stops after its count. A periodic counter continues until closed.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `source.range`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/range.ts) — implementation blob `cfc82cff29e171a9b0bd388cf3b640848891153e`.
- [src/internal/observable/empty.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/empty.ts) · `8f59e45a04a68aa9b848f6469b7c7b2a7ffa4e9b`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/range-spec.ts).
- **Validation note:** SRC-01 covers the selected RxJS 7.8.2 traces in test/sources.test.ts. The SRC family and strategy are local to this registry. The imported graph has no implementation node for this source.

[← Catalog](README.md) · [RKU project](../README.md)
