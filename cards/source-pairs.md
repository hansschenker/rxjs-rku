# Deliver captured object entries

**Reactive Knowledge Unit** · `source.pairs`

> Capture the current fields of a configuration and send one key-value package at a time.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Deliver captured object entries |
| **Transformation** | Convert own enumerable string-keyed properties to two-element packages. Capture at description construction. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | No incoming pipeline port. One object supplies the entries. |
| **Output** | Zero or more [key, value] tuples in Object.entries order. |
| **Control** | Capture keys and values once at construction; subscription starts delivery. Optional scheduler controls delivery only. |
| **Time dependency** | Capture is eager. By default delivery and completion are synchronous on subscription. |
| **Internal state** | One retained shallow entry array and an independent cursor for each subscription. |
| **Sharing** | Each subscription reads the same captured array independently. Tuple and payload references can be reused; no sharing of execution is introduced. |
| **Cancellation** | Early close stops the cursor and cancels pending scheduled delivery; it cannot undo the earlier property reads. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Walk the captured entries in order without re-reading the input object.

**Decision:** Choose a captured snapshot, or construct a fresh snapshot per subscription when values may change.

**Completion:** Complete once after all captured entries have been delivered, including immediately if empty under default timing.

**Failure:** Property reads can throw during construction, before subscription. A factory called through defer instead reports its failure as an error notification.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:pairs` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.ObjectEntries |
| **Variant** | Emit captured key-value entries |
| **Parameterization** | Import pairs from rxjs. pairs(obj, scheduler?) is deprecated. Prefer from(Object.entries(obj)), or scheduled(Object.entries(obj), scheduler) with a scheduler. |
| **Reviewed scope** | Successful Object.entries capture at call time, then synchronous default delivery. Includes own enumerable string keys only; not Iterable protocol consumption. Optional scheduler and setup failure qualified separately. |
| **Validation status** | reviewed |

**Canonical behavior:** Evaluate Object.entries at the factory call. Each subscription walks the resulting array in order and emits its two-element tuple objects, then completes. The snapshot is shallow; tuple and payload references are reused.

**Qualification:** Object.entries reads getters at construction, even if nobody subscribes. A thrown getter, proxy trap or nullish input throws to the caller before an Observable is returned. defer(() => from(Object.entries(obj))) captures afresh per subscription and routes a factory throw to error. Integer-index keys precede other strings in Object.entries order; symbols, inherited and non-enumerable properties are excluded. Unsubscribing stops the cursor or cancels pending scheduled work. An optional scheduler controls delivery/completion, not capture; it may execute synchronously. Reference reuse is not multicast or deep cloning.

**Select when:** Capture an object’s own enumerable string-keyed entries now and deliver them on each connection.

**Exclude when:** Use from for the existing input protocol, defer for fresh capture per connection, or of to deliver the object as a single value.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `snapshot-object-entries` |
| **State lifetime** | `per-subscription` |
| **Cancellation policy** | `stop-production` |

The deprecated `pairs(obj, scheduler?)` captures `Object.entries(obj)` at the factory call, before subscription. Prefer `from(Object.entries(obj))`, or `scheduled(Object.entries(obj), scheduler)` for scheduled delivery. Use `defer(() => from(Object.entries(obj)))` to capture afresh per connection.

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-07.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/compatibility-sources.test.ts).

## Completion profile

After delivering all captured tuples, the producer completes. Empty input completes without a value. Closing before exhaustion stops delivery silently.

| Dimension | Description |
| --- | --- |
| **Origin** | `producer` |
| **Condition** | `no-more-entries` |
| **Action** | `complete-output` |
| **Knowledge** | `end-of-values` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Panel configuration | Take a snapshot of the current labels | const labels = { a: 1, b: 2 }; const entries$ = pairs(labels); labels.a = 9; subscribe twice. | Both subscriptions receive [a, 1], [b, 2], then completion. The scalar update does not change the captured tuples. |
| Live configuration | Read the latest configuration for every connection | defer(() => from(Object.entries(labels))) | Each subscriber captures the entries at its own connection; setup failure is delivered as error. |

## Related behavior

- [rxjs:from](source-from.md) — contrast. pairs captures object entries at call time; from adapts the supplied input protocol.
- [rxjs:defer](source-defer.md) — contrast. pairs captures now; defer can capture a fresh object snapshot per connection.
- [rxjs:of](source-of.md) — contrast. pairs emits captured entries individually; of(object) emits the entire object once.
- [rxjs:scheduled](source-scheduled.md) — contrast. pairs captures and delivers synchronously by default; scheduled explicitly controls input delivery.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.pairs`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/pairs.ts) — implementation blob `ca4d7f0ac92a83b71b1ed48874098cd50f1bf0b1`.
- [src/index.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/index.ts) · `1805341dfb6861b5aed6a04517705eac51173ba5`
- [src/internal/observable/from.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/from.ts) · `42e1a42dac182c4e1990177583613dd414d17f05`
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [src/internal/scheduled/scheduled.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduled/scheduled.ts) · `bb2e42574eb6586795460799400bf66d1a957896`
- [src/internal/scheduled/scheduleArray.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduled/scheduleArray.ts) · `ea8fa24220a7ccbb88f1790c876ce3e3d808af99`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/pairs-spec.ts).
- **Validation note:** No imported graph node or name-only fingerprint. Upstream tests exercise basic and empty objects. Local cases cover snapshot timing, shallow identity, key order, setup exceptions, scheduler and cancellation.

[← Catalog](README.md) · [RKU project](../README.md)
