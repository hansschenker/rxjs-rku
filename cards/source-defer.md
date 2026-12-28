# Choose an input at connection

**Reactive Knowledge Unit** · `source.defer`

> Invoke a factory once per connection and observe the input it returns.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Choose an input at connection |
| **Transformation** | Choose a sequence on demand and forward its occurrences. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | No incoming sequence. Supply a factory. |
| **Output** | Whatever the selected input delivers, including an empty sequence. |
| **Control** | The connection invokes the factory exactly once. |
| **Time dependency** | Selection runs immediately on connection. The returned input supplies subsequent timing. |
| **Internal state** | No cross-connection cache. A factory can capture external state. |
| **Sharing** | Fresh selection does not guarantee fresh work if the factory returns an existing shared input. |
| **Cancellation** | Close the selected connection. Already performed factory effects remain. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Select independently each time a consumer connects.

**Decision:** The factory chooses the input before any of its values are forwarded.

**Completion:** Follow the selected input to normal completion, if it completes.

**Failure:** A factory exception, an invalid result or a selected input error is delivered through the error channel.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:defer` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.Factory |
| **Variant** | call-factory |
| **Parameterization** | defer(factory) expects a zero-argument function returning an ObservableInput. No scheduler argument. |
| **Reviewed scope** | Synchronous factory call, followed by conversion and observation of the selected input. |
| **Validation status** | reviewed |

**Canonical behavior:** Wait for a subscription, call the factory, adapt its result with innerFrom and subscribe the same consumer to it. Each new connection calls the factory again.

**Qualification:** Returning the same live source preserves its sharing. Returning a new iterator allows a fresh traversal. In 7.8.2 a factory returning undefined delivers a TypeError, despite the empty-source wording in the source comment.

**Select when:** Invoke a factory once per connection and observe the input it returns.

**Exclude when:** Use from for an existing input. Use of to emit the returned object itself as an ordinary value.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `call-factory` |
| **State lifetime** | `per-subscription` |
| **Cancellation policy** | `release-selected-input` |

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-01.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/sources.test.ts).

## Completion profile

A producer can reach its own stopping condition or relay the end of an adapted input. Closing a connection sends no completion notification.

| Dimension | Description |
| --- | --- |
| **Origin** | `adapted-input` |
| **Condition** | `selected-input-ends` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Settings | Read the current language each time a view opens | defer(() => of(currentLanguage)) | A connection before a change receives en. A later connection receives de. Each completes. |

## Related behavior

- [rxjs:from](source-from.md) — contrast. Both adapt inputs. The factory postpones acquisition until connection.
- [rxjs:of](source-of.md) — contrast. A factory can read a changed value on a later connection.
- [rxjs:using](source-using.md) — contrast. Both choose an input at connection. A resource with a separate release step calls for using.
- [rxjs:iif](source-iif.md) — contrast. A condition can choose one of two supplied inputs, while a factory can compute any input.
- [rxjs:pairs](source-pairs.md) — contrast. pairs captures now; defer can capture a fresh object snapshot per connection.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.defer`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/defer.ts) — implementation blob `2bd3db90bcd7bdcdff5e821946f5e9c602bc2718`.
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/defer-spec.ts).
- **Validation note:** SRC-01 covers the selected RxJS 7.8.2 traces in test/sources.test.ts. The SRC family and strategy are local to this registry. The imported graph supplies the Production link.

[← Catalog](README.md) · [RKU project](../README.md)
