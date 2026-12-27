# Encode protocol notifications as data

**Reactive Knowledge Unit** · `operator.materialize`

> Make observed protocol notifications available as data for inspection, storage or transformation.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Protocol — Encode |
| **Transformation** | Represent next, error and complete as ordinary notification-shaped values. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and actual terminal protocol. |
| **Output** | Notification<T>* — encoded next records and, on observed termination, one terminal record followed by actual completion. |
| **Control** | Incoming notification kind, not the content of ordinary source values. |
| **Time dependency** | No introduced clock or scheduler; encode at observed notification time. |
| **Internal state** | No retained domain state or history required. |
| **Sharing** | None introduced; per connection. |
| **Cancellation** | Unsubscribe from upstream; do not emit a cancellation or completion record. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Encode next as N; encode error as E or completion as C, then actually complete output.

**Decision:** Encoded E is ordinary data, not a downstream error. No timestamps, subscription events or teardown records added.

**Completion:** Emit encoded C then actual completion, including empty source.

**Failure:** Emit encoded E then actual completion, rather than propagating source error as error.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `materialize` |
| **Version** | 7.8.2 |
| **Semantic family** | PRO |
| **Strategy** | PRO.Encode |
| **Variant** | encodeNotifications |
| **Parameterization** | No parameters. RxJS output type Notification<T> & ObservableNotification<T>. |
| **Reviewed scope** | Valid ordinary source protocol and downstream remains connected through terminal encoding; no encoding of connection, teardown, elapsed time or observer-side errors. |
| **Validation status** | reviewed |

**Canonical behavior:** On source next emit Notification.createNext(value). On source complete emit Notification.createComplete() as a next value then actually complete output. On source error emit Notification.createError(error) as a next value then actually complete output; error becomes data, not downstream error. No introduced scheduling, sharing, replay or timestamp. Explicit unsubscription simply tears down source, not an encoded terminal event. Subscription, unsubscription and teardown are not materialized. Empty source emits C then complete; NEVER emits nothing and stays open. Notification values can be transformed, stored or delayed by subsequent operators; round-trip only under a compatible preserved notification sequence.

**Qualification:** On source next emit Notification.createNext(value). On source complete emit Notification.createComplete() as a next value then actually complete output. On source error emit Notification.createError(error) as a next value then actually complete output; error becomes data, not downstream error. No introduced scheduling, sharing, replay or timestamp. Explicit unsubscription simply tears down source, not an encoded terminal event. Subscription, unsubscription and teardown are not materialized. Empty source emits C then complete; NEVER emits nothing and stays open. Notification values can be transformed, stored or delayed by subsequent operators; round-trip only under a compatible preserved notification sequence. Scope: Valid ordinary source protocol and downstream remains connected through terminal encoding; no encoding of connection, teardown, elapsed time or observer-side errors.

**Select when:** Represent next, error and complete notifications as ordinary data values for inspection or transformation. On source next emit Notification.createNext(value). On source complete emit Notification.createComplete() as a next value then actually complete output. On source error emit Notification.createError(error) as a next value then actually complete output; error becomes data, not downstream error. No introduced scheduling, sharing, replay or timestamp. Explicit unsubscription simply tears down source, not an encoded terminal event. Subscription, unsubscription and teardown are not materialized. Empty source emits C then complete; NEVER emits nothing and stays open. Notification values can be transformed, stored or delayed by subsequent operators; round-trip only under a compatible preserved notification sequence. Scope: Valid ordinary source protocol and downstream remains connected through terminal encoding; no encoding of connection, teardown, elapsed time or observer-side errors.

**Exclude when:** Need an error-triggered replacement, actual error propagation, or cancellation logging rather than notification values.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `encode-complete-then-complete` |
| **Knowledge** | `source-ended-encoded-as-data` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Notification representation profile

| Dimension | Description |
| --- | --- |
| **Representation** | `encode-notification-as-data` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `no` |
| **Occurrence preservation** | `non-lossy-on-normal-drain` |

[OP-17 notification analysis](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/OP-17.md) — protocol, data and terminal semantics.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Diagnostics | Represent next, error and complete notifications as ordinary data values for inspection or transformation. | Stream of values, possibly ending with error | Each data value is wrapped in an N notification; terminal E or C becomes a final ordinary value followed by actual completion. |

## Related behavior

- [dematerialize](dematerialize.md) — contrast encoding and decoding direction. Represent and interpret protocol notifications.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `operator.materialize`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/materialize.ts) — implementation blob `5f9a629c17afac228d7264c5fe9bebc3c88fc6a3`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/materialize-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream tests reviewed. OP-17 native tests authored; Scoped tests passed in the 2026-12-26 RxJS 7.8.2 run. Legacy fingerprints contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
