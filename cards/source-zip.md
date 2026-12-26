# Pair the next unused value from every input

**Reactive Knowledge Unit** · `source.zip`

> Match values by their position in each supplied input, consuming each matched value once.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Static coordination — Pair the next unused value from every input |
| **Transformation** | Consume the oldest unmatched value from each input to form one tuple. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | A fixed ordered list of input sequences. |
| **Output** | Zero or more ordered tuples or projected values. A single input still yields one-element tuples by default. |
| **Control** | The value that fills the last empty queue allows one pair or tuple. |
| **Time dependency** | Input order fixes the tuple positions. Arrival times can differ. No scheduling is added. |
| **Internal state** | Each input has a queue and a completion flag. A fast producer can build an unbounded backlog. |
| **Sharing** | Each subscriber owns its queues. The inputs may themselves be shared. No sharing or replay is added. |
| **Cancellation** | Closing drops unmatched values and detaches active peers without a terminal signal. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** If A and B arrive before X and Y, the result pairs A with X and B with Y. Once used, a value leaves the queue.

**Decision:** Choose positional pairing when matching by occurrence matters more than simultaneous arrival.

**Completion:** Drain buffered values from completed inputs while matches remain possible. Finish when any completed queue is empty, including immediate empty completion. Zero inputs also complete without a tuple.

**Failure:** An input or selector failure errors the result and detaches peers. Synchronous closure skips later input connections. Feedback during selection can reorder or suppress results.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Static combinator** | `rxjs:zip` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Pair |
| **Variant** | Pair the next unused value from every input |
| **Parameterization** | zip([a, b]) or zip(a, b), with an optional final positional result selector. A sole array lists inputs. Use zip([[1, 2]]) to read 1 and 2 as a single sequence. No dictionary or scheduler overload. |
| **Reviewed scope** | Fixed, nonempty set of ObservableInput arguments. Each subscription starts its own coordination. No implicit sharing or scheduling. Default positional tuples, no selector or synchronous feedback into the inputs. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect in argument order while the output remains open. Queue each incoming value. When every queue is nonempty, remove one oldest value per input and emit the ordered tuple. Mark each completed input and finish as soon as any completed queue runs dry. With no inputs, complete without a tuple.

**Qualification:** Unmatched values may grow without bound. A selector result is one value. Nested synchronous feedback inside selection can reverse delivery or suppress the older result when the nested pair completes the output. zip([1, 2]) type-checks via the rest overload but fails because 1 and 2 are interpreted as individual inputs. An error closes peers. Cancellation drops queues.

**Select when:** Match values by their position in each supplied input, consuming each matched value once.

**Exclude when:** Use combineLatest to reuse latest values, merge to forward individual values or forkJoin to report only final values.

## Static coordination

The call supplies all inputs. The subscription policy determines when each input connects. An input can already be producing values before it connects.

| Dimension | Description |
| --- | --- |
| **Input set** | `fixed-static-inputs` |
| **Readiness** | `all-input-queues-nonempty` |
| **Emission trigger** | `next-completes-positional-tuple` |
| **Value retention** | `fifo-per-input` |
| **Subscription order** | `argument-order-overlap-allowed` |
| **Parameterization capability** | `static-positional-list-selector` |
| **Empty input policy** | `complete-without-output` |
| **Single array argument** | `input-list` |
| **Cancellation policy** | `close-active-inputs-and-discard-state` |

[Static coordination and verification](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/SRC-04.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/test/static-zip.test.ts) · [Five-way comparison](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/test/static-coordination.test.ts).

## Completion profile

An input can finish while the output stays open. The coordination rule determines whether to keep waiting, advance to another input or finish the output. Cancellation is silent.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `input-completion-and-buffer-exhaustion` |
| **Action** | `mark-completed-and-check-queue-exhaustion` |
| **Knowledge** | `no-further-complete-tuple-when-exhausted` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Calibration | Pair each reading with its matching reference | The reader sends A then B and finishes. The reference later sends X then Y. | [A, X] then [B, Y]. The second pair exhausts the reader and closes the reference. |

## Related behavior

- [rxjs:combineLatest](source-combineLatest.md) — contrast. A snapshot can reuse a value, while a positional match consumes it.
- [rxjs:forkJoin](source-forkJoin.md) — contrast. A final report waits for every completion. Positional pairing can stop at the first exhausted input.
- [rxjs/operators:zip](zip.md) — contrast. The legacy pipeable function takes its first input from the pipeline. The root call receives every input explicitly.
- [zipWith](zipWith.md) — contrast. Use the With form for a primary sequence already in a pipeline. The static form has no implicit primary sequence.
- [rxjs:concat](source-concat.md) — contrast. Positional pairing needs concurrent observation. Sequential forwarding has one active input.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/4ef0f08a53e87cd101058b2a17bc86cd276a2c61/knowledge/rkus.json) — record `source.zip`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/zip.ts) — implementation blob `d6d2adf56aa8c2bf01dfcde75c2cc68ae90d7d0e`.
- [src/internal/util/args.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/args.ts) · `0ce104bf2d2a80d50134fe36f8e26b968f71d6aa`
- [src/internal/util/argsOrArgArray.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/argsOrArgArray.ts) · `b0096ce6ec64d0bb90166e2da37781f832215d26`
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [src/internal/observable/empty.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/empty.ts) · `8f59e45a04a68aa9b848f6469b7c7b2a7ffa4e9b`
- [src/internal/operators/OperatorSubscriber.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/OperatorSubscriber.ts) · `593b937bdd0c9c9cfd6b96f8cb424f8464674ee1`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/zip-spec.ts).
- **Validation note:** SRC-04 checks scoped behavior in RxJS 7.8.2. The imported profile is indexed by name only. The imported implementation node is for rxjs/operators:zip. The static record uses the shared coordination strategy with no claimed implementation edge.

[← Catalog](README.md) · [RKU project](../README.md)
