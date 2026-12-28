# Read an existing input

**Reactive Knowledge Unit** · `source.from`

> Expose the occurrences of one existing input through a common sequence interface.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Read an existing input |
| **Transformation** | Adapt an input according to its own delivery protocol. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | No incoming pipeline port. One supplied input determines the sequence. |
| **Output** | Zero or more values. A fulfilled Promise yields one. |
| **Control** | The selected input controls availability, ordering and termination. |
| **Time dependency** | Arrays are read synchronously by default. Other inputs supply their own timing. |
| **Internal state** | A cursor belongs to the adapter or the input. A native sequence may need no adapter. |
| **Sharing** | No sharing is added. Live inputs, a single iterator and existing asynchronous work can retain their original ownership. |
| **Cancellation** | Stop delivery and release the input where supported. A closed iterator can run cleanup. Closing cannot abort a supplied Promise. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Read each available occurrence without recursively expanding its payload.

**Decision:** Use the input protocol to decide when to deliver the next value.

**Completion:** End on exhaustion or normal input completion. A live input may remain open.

**Failure:** Iteration failure, rejection or an input error ends delivery with an error.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:from` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.Adapt |
| **Variant** | adapt-input |
| **Parameterization** | from(input) accepts an ObservableInput. The optional scheduler argument is deprecated. The ordinary form dispatches through innerFrom. |
| **Reviewed scope** | Unscheduled arrays, iterators, native Observables and Promises. Scheduled arrays are tested separately. Other protocols depend on their adapters. |
| **Validation status** | reviewed |

**Canonical behavior:** Choose the adapter at construction. An RxJS Observable passes through unchanged. On connection an array yields its elements, an iterable supplies an iterator, and a Promise settles asynchronously.

**Qualification:** An invalid input such as undefined throws at construction. An existing Promise may already be running. A consumed generator object can be exhausted on the next connection. Async iterables, readable streams and interoperable Observables also have adapters.

**Select when:** Expose the occurrences of one existing input through a common sequence interface.

**Exclude when:** Use of to preserve the container as one value. Use defer to acquire a new input for every connection.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `adapt-input` |
| **State lifetime** | `input-dependent` |
| **Cancellation policy** | `release-adapted-input` |

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-01.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/sources.test.ts).

## Completion profile

A producer can reach its own stopping condition or relay the end of an adapted input. Closing a connection sends no completion notification.

| Dimension | Description |
| --- | --- |
| **Origin** | `adapted-input` |
| **Condition** | `adapted-input-ends` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Cart | Read product IDs one at a time | from([12, 13]) | Two next values, 12 then 13, followed by complete. |

## Related behavior

- [rxjs:of](source-of.md) — contrast. Reading an array produces its elements. Passing it as an ordinary argument preserves the array.
- [rxjs:defer](source-defer.md) — contrast. An existing input can retain work or state across connections.
- [rxjs:scheduled](source-scheduled.md) — contrast. Both adapt an input. The scheduled form requires a scheduler and uses protocol-specific timing.
- [rxjs/fetch:fromFetch](source-fromFetch.md) — contrast. Adapting an existing promise does not give RxJS ownership of the request that created it.
- [rxjs:pairs](source-pairs.md) — contrast. pairs captures object entries at call time; from adapts the supplied input protocol.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.from`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/from.ts) — implementation blob `42e1a42dac182c4e1990177583613dd414d17f05`.
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [src/internal/scheduled/scheduled.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduled/scheduled.ts) · `bb2e42574eb6586795460799400bf66d1a957896`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/from-spec.ts).
- **Validation note:** SRC-01 covers the selected RxJS 7.8.2 traces in test/sources.test.ts. The SRC family and strategy are local to this registry. The imported graph supplies the Production link.

[← Catalog](README.md) · [RKU project](../README.md)
