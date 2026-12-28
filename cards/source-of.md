# Emit the supplied values intact

**Reactive Knowledge Unit** · `source.of`

> Deliver each argument once, preserving order and identity.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Emit the supplied values intact |
| **Transformation** | A list of arguments becomes an ordered sequence. Each argument stays intact. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | No incoming sequence. The caller supplies zero or more values. |
| **Output** | One value per argument unless the connection closes early. |
| **Control** | Argument order and count. |
| **Time dependency** | Synchronous by default. A supplied scheduler can control delivery. |
| **Internal state** | Each connection keeps its own position. |
| **Sharing** | The position is independent. Referenced objects can be shared. |
| **Cancellation** | Closing stops traversal and cancels outstanding scheduled delivery. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Read one argument at a time, including duplicates, null and undefined.

**Decision:** Deliver the next available argument without inspecting its contents.

**Completion:** Complete after the last argument, immediately for an empty list under the default policy.

**Failure:** An error object supplied as a value remains ordinary data.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:of` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.Values |
| **Variant** | emit-arguments |
| **Parameterization** | of(...values) accepts zero or more values. A final scheduler-like argument selects the deprecated scheduling overload. |
| **Reviewed scope** | Ordinary arguments with synchronous delivery. The scheduler overload is tested separately. |
| **Validation status** | reviewed |

**Canonical behavior:** At connection, walk the arguments in order. An array, an Observable or a Promise occupies one position. Its contents are never traversed by of.

**Qualification:** of() completes without a value. of(undefined) emits one value. Objects are reused by reference. The legacy scheduler can delay even empty completion.

**Select when:** Deliver each argument once, preserving order and identity.

**Exclude when:** Choose from to read the elements of an input, or defer to compute the input at connection.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `emit-arguments` |
| **State lifetime** | `per-subscription` |
| **Cancellation policy** | `stop-production` |

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-01.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/sources.test.ts).

## Completion profile

A producer can reach its own stopping condition or relay the end of an adapted input. Closing a connection sends no completion notification.

| Dimension | Description |
| --- | --- |
| **Origin** | `producer` |
| **Condition** | `no-more-arguments` |
| **Action** | `complete-output` |
| **Knowledge** | `end-of-values` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Cart | Keep two product IDs together | of([12, 13]) | One next containing the original array, then complete. |

## Related behavior

- [rxjs:from](source-from.md) — contrast. An array can be one message or a source of messages.
- [rxjs:defer](source-defer.md) — contrast. A fixed value and a fresh selection have different lifetimes.
- [rxjs:throwError](source-throwError.md) — contrast. An Error passed to of is an ordinary next value. The error source sends a terminal notification instead.
- [rxjs:empty](source-empty.md) — contrast. An empty sequence sends no value. Passing undefined to of sends one value.
- [rxjs:pairs](source-pairs.md) — contrast. pairs emits captured entries individually; of(object) emits the entire object once.
- [rxjs:EMPTY](source-constant-empty.md) — contrast. EMPTY sends no value. of(undefined) sends one value before completion.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.of`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/of.ts) — implementation blob `a1c9357b17781d0e7a92dbaa00ebd671b04b3a48`.
- [src/internal/observable/from.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/from.ts) · `42e1a42dac182c4e1990177583613dd414d17f05`
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [src/internal/util/args.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/args.ts) · `0ce104bf2d2a80d50134fe36f8e26b968f71d6aa`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/of-spec.ts).
- **Validation note:** SRC-01 covers the selected RxJS 7.8.2 traces in test/sources.test.ts. The SRC family and strategy are local to this registry. The imported graph supplies the Production link.

[← Catalog](README.md) · [RKU project](../README.md)
