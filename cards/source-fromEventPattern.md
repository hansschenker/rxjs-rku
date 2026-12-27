# Register a handler with a custom API

**Reactive Knowledge Unit** · `source.fromEventPattern`

> Pair a custom registration with its matching removal operation and token.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Register a handler with a custom API |
| **Transformation** | Translate each invocation of a registered handler to a value. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | Custom registration and optional removal functions. |
| **Output** | Zero or more values per registration. |
| **Control** | The host may call the handler as soon as registration begins. |
| **Time dependency** | Delivery follows the host directly, including synchronous delivery during setup. |
| **Internal state** | Keep the exact handler and the returned token until teardown. |
| **Sharing** | Each consumer registers independently. A common host can notify multiple registrations. No replay. |
| **Cancellation** | A remover receives both the handler and token. Without it, closing stops delivery but can leave the host registration in place. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** With no arguments the handler emits `[]`. A single value stays intact. Several values arrive as one array before selection.

**Decision:** Use the registration contract to decide how the external listener must be removed.

**Completion:** Handler calls leave the sequence open. With synchronous `take(1)`, the consumer can finish before registration returns. Removal then runs with the returned token.

**Failure:** A registration throw can precede installation of teardown. A selector failure closes an established registration. A throwing remover on explicit close raises UnsubscriptionError.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:fromEventPattern` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.HandlerRegistration |
| **Variant** | register-handler |
| **Parameterization** | fromEventPattern(addHandler, removeHandler?, resultSelector?). The optional removeHandler receives the exact handler and the return value of addHandler. |
| **Reviewed scope** | A separate registration for each subscription. The add function may call the handler before returning its token. No scheduling or replay is added. |
| **Validation status** | reviewed |

**Canonical behavior:** Each handler call produces one value. Zero arguments produce [], one passes through and multiple arguments form one ordered array. Closing calls the supplied remover with the handler and token.

**Qualification:** Even a function-valued token is never invoked automatically. Without a remover the host may keep the handler. A synchronous take(1) can still trigger removal after registration returns. A registration throw can precede teardown installation. An optional selector spreads array values, including a single array payload.

**Select when:** Pair a custom registration with its matching removal operation and token.

**Exclude when:** Use fromEvent when a supported target and event name already express registration. Use a callback binder for one shared result.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `register-handler` |
| **Adapter kind** | `event` |
| **Zero-argument result** | `empty-array` |
| **State lifetime** | `per-subscription` |
| **Cancellation policy** | `invoke-optional-remover` |

With zero result arguments, the value before any result selector is an empty array (`[]`).

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/SRC-02.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/test/events.test.ts).

## Completion profile

A producer can reach its own stopping condition or relay the end of an adapted input. Closing a connection sends no completion notification.

| Dimension | Description |
| --- | --- |
| **Origin** | `notApplicable` |
| **Condition** | `notApplicable` |
| **Action** | `notApplicable` |
| **Knowledge** | `notApplicable` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Sensor hub | Disconnect exactly the active sensor listener | Registration emits 20 and returns ticket 7. A later update sends 21. | 20 then 21. Closing passes the handler and ticket 7 to the remover. |

## Related behavior

- [rxjs:fromEvent](source-fromEvent.md) — contrast. Both follow live occurrences. The named-event adapter can select a built-in registration pair.
- [rxjs:using](source-using.md) — contrast. Both tie setup to a connection. A resource can instead own a whole selected sequence.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `source.fromEventPattern`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/fromEventPattern.ts) — implementation blob `6e700b1862afbc4dfd2ba3ce2551a3aa339f0b67`.
- [src/internal/util/mapOneOrManyArgs.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/mapOneOrManyArgs.ts) · `ded142046e7fd6fc8776839cd319e7662ab1a022`
- [src/internal/operators/map.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/map.ts) · `fa7305daf15088e8438c8d4fd7262ad3f9b6ac96`
- [src/internal/Observable.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Observable.ts) · `2da026f44d69e6d2e0640dd789d937047914f570`
- [src/internal/Subscription.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Subscription.ts) · `97f7b338420c51581fc1f4d6e7f4dccccf63e7e7`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/fromEventPattern-spec.ts).
- **Validation note:** SRC-02 covers selected RxJS 7.8.2 traces. The SRC family and strategy are local to this registry. The imported graph has no implementation node for this source.

[← Catalog](README.md) · [RKU project](../README.md)
