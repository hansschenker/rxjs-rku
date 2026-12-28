# Forward each value from overlapping inputs

**Reactive Knowledge Unit** · `source.merge`

> Let supplied inputs overlap and forward every observed value as it arrives.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Static coordination — Forward each value from overlapping inputs |
| **Transformation** | Let several inputs feed one output without grouping their values. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | A fixed argument list of inputs and an optional active connection limit. |
| **Output** | One output per observed occurrence, preserving duplicates. |
| **Control** | Each active input can send independently. Normal completion can admit a waiting input. |
| **Time dependency** | Inputs control delivery time. Connection starts follow argument order, so synchronous work may finish before the next input starts. |
| **Internal state** | Count active connections and retain waiting descriptions in arrival order when capacity is limited. Payloads need no pairing buffer. |
| **Sharing** | Each consumer coordinates its own inputs. Existing live or shared producers can run independently. |
| **Cancellation** | Close active connections and discard queued descriptions. An already running external operation may continue. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** With two slots, start A and B. As soon as either finishes normally, start C. Any of the active inputs can supply the next output.

**Decision:** Choose overlap for independent events. A capacity limit controls connections, so a waiting live source can lose early events.

**Completion:** An empty input frees its slot. Finish after all work drains. An empty list completes immediately.

**Failure:** An input error closes active peers and drops pending work. Nonpositive or NaN capacity can leave a multi-input connection waiting indefinitely.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Static combinator** | `rxjs:merge` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Concurrent |
| **Variant** | Forward each value from overlapping inputs |
| **Parameterization** | merge(a, b, ..., concurrent?, scheduler?). The default limit is Infinity. Use a positive integer for a finite cap. Scheduler overloads are deprecated. A sole array is one input, so spread an array of sources to connect its members. |
| **Reviewed scope** | Fixed, nonempty set of ObservableInput arguments. Each subscription starts its own coordination. No implicit sharing or scheduling. Variadic inputs, default concurrency Infinity. Capacity and scheduler variants apply to multiple inputs. |
| **Validation status** | reviewed |

**Canonical behavior:** For multiple inputs, enumerate descriptions in argument order. Admit each while capacity remains. Queue the rest in order. Forward values immediately, including duplicates. Normal completion frees a slot. Finish when enumeration, active inputs and the queue are all done.

**Qualification:** Zero inputs return EMPTY. A single input goes through innerFrom and bypasses capacity and scheduling. An RxJS Observable is then returned by identity. With multiple inputs the scheduler controls enumeration. Inputs control their own deliveries. Limits of zero, negative numbers or NaN admit nothing and leave the result open. A limit of 1.5 admits two. Error or cancellation releases active subscriptions and discards the queue.

**Select when:** Let supplied inputs overlap and forward every observed value as it arrives.

**Exclude when:** Use concat for guaranteed sequential connections or combineLatest for one snapshot containing every current value.

## Static coordination

The call supplies all inputs. The subscription policy determines when each input connects. An input can already be producing values before it connects.

| Dimension | Description |
| --- | --- |
| **Input set** | `fixed-static-inputs` |
| **Readiness** | `no-global-barrier` |
| **Emission trigger** | `any-connected-input-next` |
| **Value retention** | `no-payload-buffer` |
| **Subscription order** | `argument-order-overlap-allowed` |
| **Parameterization capability** | `static-variadic-cap-scheduler` |
| **Empty input policy** | `free-capacity-and-continue` |
| **Single array argument** | `single-input` |
| **Cancellation policy** | `close-active-and-drop-pending` |

[Static coordination and verification](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/SRC-04.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/static-flatten.test.ts) · [Five-way comparison](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/test/static-coordination.test.ts).

## Completion profile

An input can finish while the output stays open. The coordination rule determines whether to keep waiting, advance to another input or finish the output. Cancellation is silent.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `each-input-completion-check-all` |
| **Action** | `decrement-active-and-check-all-complete` |
| **Knowledge** | `input-ended-or-all-inputs-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Activity log | Record events from both devices as they arrive | A sends a1 at 1 and a2 at 4. B sends b1 at 2 and b2 at 6. | a1, b1, a2, b2. Completion waits for both devices. |

## Related behavior

- [rxjs:concat](source-concat.md) — contrast. Both forward individual values. Sequential connection waits for the active input to finish.
- [rxjs:combineLatest](source-combineLatest.md) — contrast. Merging needs no first value from a peer. A snapshot waits for every slot.
- [rxjs/operators:merge](merge.md) — contrast. The legacy pipeable function takes its first input from the pipeline. The root call receives every input explicitly.
- [mergeWith](mergeWith.md) — contrast. Use the With form for a primary sequence already in a pipeline. The static form has no implicit primary sequence.
- [rxjs:race](source-race.md) — contrast. Both admit competing inputs. Only race closes peers on the first value.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/bf6d8b79b4426c8812b7b7c7250ba5a23584b9b6/knowledge/rkus.json) — record `source.merge`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/merge.ts) — implementation blob `de8ac13f3e1f9847509dade87b26a1d23282f560`.
- [src/internal/util/args.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/args.ts) · `0ce104bf2d2a80d50134fe36f8e26b968f71d6aa`
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [src/internal/observable/empty.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/empty.ts) · `8f59e45a04a68aa9b848f6469b7c7b2a7ffa4e9b`
- [src/internal/observable/from.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/from.ts) · `42e1a42dac182c4e1990177583613dd414d17f05`
- [src/internal/operators/mergeAll.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeAll.ts) · `51f28fddf7b874502a638f0dcb0f5cf293628ba4`
- [src/internal/operators/mergeMap.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeMap.ts) · `5b698ea48497b0b7b28ddfb0acff8046b46b40ea`
- [src/internal/operators/mergeInternals.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeInternals.ts) · `dab3a2b4dbf63f6ee6c6f8ac140ecbbc21958cac`
- [src/internal/scheduled/scheduleArray.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduled/scheduleArray.ts) · `ea8fa24220a7ccbb88f1790c876ce3e3d808af99`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/merge-spec.ts).
- **Validation note:** SRC-04 checks scoped behavior in RxJS 7.8.2. The imported profile is indexed by name only. The imported implementation node is for rxjs/operators:merge. The static record uses the shared coordination strategy with no claimed implementation edge.

[← Catalog](README.md) · [RKU project](../README.md)
