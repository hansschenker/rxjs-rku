# Pair adjacent values

**Reactive Knowledge Unit** · `operator.pairwise`

> Expose each adjacent previous/current pair starting with the second source value.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Accumulation |
| **Transformation** | Shape and cardinality — overlapping previous/current tuples; first input alone yields no output. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | [T, T]* — ordered pairs of adjacent source values. |
| **Control** | Fixed adjacency policy; no user parameters. |
| **Time dependency** | Each source next after the first produces a pair immediately; no scheduling introduced. |
| **Internal state** | Previous incoming value/reference and presence flag; constant number of retained references. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Downstream cancellation releases upstream; no partial pair or final flush. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Remember first value. On later next, capture previous, update stored previous, emit a new tuple [previous,current]. Repeated values are included.

**Decision:** Each source value after the first forms a pair; pairs overlap by one value. No comparator or equality suppression.

**Completion:** Normal source completion, including empty or single-value source, with no extra output.

**Failure:** Source failure propagates.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `pairwise` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Accumulate |
| **Variant** | Pair adjacent values |
| **Parameterization** | No parameters; fixed adjacent-pair policy. |
| **Reviewed scope** | Standard adjacent pairs, including repeated equal values and downstream reentrant next; values retained by reference. |
| **Validation status** | reviewed |

**Canonical behavior:** Keep the previous incoming value and a presence flag; for each source next, capture old previous and replace it with current. Once initialized, emit a new two-element tuple [previous,current], including repeated equal values. No output on first next. No final flush.

**Qualification:** Stores one previous input/reference and presence flag; each successful output is a new two-element array containing original references. First value initializes, every later input forms an overlapping pair. Update previous before downstream next. Source error propagates; no scheduling or implicit sharing. Completion profile (0.8.0): Forward source completion without constructing a new pair from an unmatched last or first value.

**Select when:** Expose each adjacent previous/current pair starting with the second source value. Stores one previous input/reference and presence flag; each successful output is a new two-element array containing original references. First value initializes, every later input forms an overlapping pair. Update previous before downstream next. Source error propagates; no scheduling or implicit sharing.

**Exclude when:** Need all historical values, deduplication, disjoint batches, or a single Boolean sequence comparison.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Pointer telemetry | combine previous and current values | Pointer positions | Emit adjacent position pairs for downstream distance calculation. |

## Related behavior

- [distinctUntilChanged](distinctUntilChanged.md) — related memory, selection or comparison strategy. Uses remembered arrivals or keys; distinguish previous source input, last emitted reference and paired output.
- [distinctUntilKeyChanged](distinctUntilKeyChanged.md) — related memory, selection or comparison strategy. Uses remembered arrivals or keys; distinguish previous source input, last emitted reference and paired output.
- [scan](scan.md) — related memory, selection or comparison strategy. Uses remembered arrivals or keys; distinguish previous source input, last emitted reference and paired output.
- [skipLast](skipLast.md) — related memory, selection or comparison strategy. Uses remembered arrivals or keys; distinguish previous source input, last emitted reference and paired output.
- [sequenceEqual](sequenceEqual.md) — related memory, selection or comparison strategy. Uses remembered arrivals or keys; distinguish previous source input, last emitted reference and paired output.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `operator.pairwise`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/pairwise.ts) — implementation blob `e2b0eba00d6409aac4d5436c62f63522cbecc516`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/pairwise-spec.ts).
- **Validation note:** Pinned implementation inspected and upstream test cases reviewed; scoped OP-04 runtime tests authored. Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy profile contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
