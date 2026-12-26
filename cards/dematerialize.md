# Decode notification values into protocol signals

**Reactive Knowledge Unit** · `operator.dematerialize`

> Restore the notification protocol from a stream of valid notification-shaped data.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Protocol — Decode |
| **Transformation** | Interpret notification-shaped input values as actual next, error or complete. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | Notification<T>* — structurally valid N/E/C records. |
| **Output** | T* — payloads from N records until actual or decoded termination. |
| **Control** | Inspect input value's kind; E and C terminate downstream. |
| **Time dependency** | Interpret at delivery time; no introduced clock/scheduler and no restoration of original wall-clock time. |
| **Internal state** | No retained domain state required. |
| **Sharing** | None introduced; per connection. |
| **Cancellation** | Detach source on explicit cancellation or decoded terminal; later encoded records not observed. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Decode N into next(value), E into error(error), C into complete. Actual source terminal also propagates while open.

**Decision:** Plain valid records accepted. Pinned helper completes on any string kind other than N/E; missing or nonstring kind errors. Validate untrusted records explicitly.

**Completion:** Decoded C or actual source completion completes output and ends observation.

**Failure:** Decoded E or actual source error fails output; malformed input can throw.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `dematerialize` |
| **Version** | 7.8.2 |
| **Semantic family** | PRO |
| **Strategy** | PRO.Decode |
| **Variant** | decodeNotifications |
| **Parameterization** | No parameters. Input N extends ObservableNotification<any>; output ValueFromNotification<N>. |
| **Reviewed scope** | Valid N/E/C notification-shaped values in ordinary delivery, with malformed kind separately characterized; no promise of strict runtime schema validation. |
| **Validation status** | reviewed |

**Canonical behavior:** Interpret each input next via observeNotification. Valid kind N forwards value, E signals error(error), C completes. A decoded terminal immediately closes downstream and detaches upstream; later encoded values are not delivered. Actual input error/complete still propagate when output remains open. Plain objects of valid ObservableNotification shape work; Notification class is not required. Missing or nonstring kind throws TypeError, nullish input can throw during destructuring. In 7.8.2 the helper treats any string other than N or E as completion, including invalid unknown string kinds; it does not strictly validate C or required value/error fields. This is a source/runtime characterization outside valid typed input; validate untrusted records before decoding. No scheduler or sharing introduced. Cancellation detaches source. Materialize followed immediately by dematerialize restores ordinary next/error/complete semantics when no intermediate stage alters the encoding, but does not recreate subscription history or wall-clock timing.

**Qualification:** Interpret each input next via observeNotification. Valid kind N forwards value, E signals error(error), C completes. A decoded terminal immediately closes downstream and detaches upstream; later encoded values are not delivered. Actual input error/complete still propagate when output remains open. Plain objects of valid ObservableNotification shape work; Notification class is not required. Missing or nonstring kind throws TypeError, nullish input can throw during destructuring. In 7.8.2 the helper treats any string other than N or E as completion, including invalid unknown string kinds; it does not strictly validate C or required value/error fields. This is a source/runtime characterization outside valid typed input; validate untrusted records before decoding. No scheduler or sharing introduced. Cancellation detaches source. Materialize followed immediately by dematerialize restores ordinary next/error/complete semantics when no intermediate stage alters the encoding, but does not recreate subscription history or wall-clock timing. Scope: Valid N/E/C notification-shaped values in ordinary delivery, with malformed kind separately characterized; no promise of strict runtime schema validation.

**Select when:** Interpret notification-shaped values as actual next, error or completion notifications. Interpret each input next via observeNotification. Valid kind N forwards value, E signals error(error), C completes. A decoded terminal immediately closes downstream and detaches upstream; later encoded values are not delivered. Actual input error/complete still propagate when output remains open. Plain objects of valid ObservableNotification shape work; Notification class is not required. Missing or nonstring kind throws TypeError, nullish input can throw during destructuring. In 7.8.2 the helper treats any string other than N or E as completion, including invalid unknown string kinds; it does not strictly validate C or required value/error fields. This is a source/runtime characterization outside valid typed input; validate untrusted records before decoding. No scheduler or sharing introduced. Cancellation detaches source. Materialize followed immediately by dematerialize restores ordinary next/error/complete semantics when no intermediate stage alters the encoding, but does not recreate subscription history or wall-clock timing. Scope: Valid N/E/C notification-shaped values in ordinary delivery, with malformed kind separately characterized; no promise of strict runtime schema validation.

**Exclude when:** Need to retain notifications as data, ignore decoded terminal markers, or validate arbitrary untrusted payloads.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Notification representation profile

| Dimension | Description |
| --- | --- |
| **Representation** | `decode-data-as-notification` |
| **Value sensitivity** | `yes` |
| **Time sensitivity** | `no` |
| **Occurrence preservation** | `potentially-lossy` |

[OP-17 notification analysis](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/docs/OP-17.md) — protocol, data and terminal semantics.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Trace playback | Interpret notification-shaped values as actual next, error or completion notifications. | Stream of N/E/C notification-shaped records | N emits its payload, E errors with its error, C completes and stops consuming. |

## Related behavior

- [materialize](materialize.md) — contrast encoding and decoding direction. Represent and interpret protocol notifications.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/9f1cb059f213b4324b00b38931023d1af9b4321a/knowledge/rkus.json) — record `operator.dematerialize`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/dematerialize.ts) — implementation blob `3a4e17f28ce7d919cae2403c3224118cefa14f29`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/dematerialize-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream tests reviewed. OP-17 native tests authored; Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprints contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
