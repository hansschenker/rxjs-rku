# Refresh a snapshot whenever any input changes

**Reactive Knowledge Unit** · `source.combineLatest`

> Keep the latest value from each supplied input and refresh the whole snapshot on every update once all are ready.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Static coordination — Refresh a snapshot whenever any input changes |
| **Transformation** | Replace a single slot and publish a fresh snapshot once all slots have a value. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | A fixed list or named collection of inputs. |
| **Output** | Zero or more ordered tuples or named snapshots. An optional projection can change the shape. |
| **Control** | Any input value can trigger a snapshot after every input has supplied a value. |
| **Time dependency** | Connect in the supplied order. The inputs set the pace. A scheduling option can change setup and the order of observations. |
| **Internal state** | Keep one value and a readiness flag per input, plus the number still active. |
| **Sharing** | Each consumer owns its slots. A shared input keeps its own sharing policy. There is no added replay. |
| **Cancellation** | Closing silently detaches active inputs and releases pending state. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** If the first input sends A and B before the second sends X, the first snapshot is [B, X]. A later Y gives [B, Y], even if the first input has finished.

**Decision:** Use a live snapshot when any update should refresh the whole display.

**Completion:** Wait for all inputs to complete. One empty input prevents a snapshot. With an empty input and a silent input that never ends, the result stays open. An empty list completes immediately by default.

**Failure:** An input or selector failure errors the result and closes active peers. During synchronous setup a later producer can still be entered with a closed subscriber.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Static combinator** | `rxjs:combineLatest` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Latest |
| **Variant** | Refresh a snapshot whenever any input changes |
| **Parameterization** | combineLatest([a, b]) or combineLatest({a, b}). Array inputs support a positional result selector. Rest-source and scheduler overloads are deprecated in 7.8.2. No scheduler is added by default. |
| **Reviewed scope** | Fixed, nonempty set of ObservableInput arguments. Each subscription starts its own coordination. No implicit sharing or scheduling. Default array snapshots, no selector. Every input must supply a value for a snapshot. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect in input order and replace one slot on each value. Once all slots have been filled, every input value triggers a fresh shallow array or keyed object, even for equal or undefined values. Completed inputs keep their last value. An empty input permanently blocks output but completion waits for all inputs. Zero inputs complete without a value.

**Qualification:** In default synchronous setup early values can be overwritten. A synchronous error can still be followed by later setup with a closed subscriber. A supplied scheduler schedules setup and input conversion and can change which values meet. The selector receives positional values and its result is emitted intact. Errors tear down active peers. Each consumer owns its slots.

**Select when:** Keep the latest value from each supplied input and refresh the whole snapshot on every update once all are ready.

**Exclude when:** Choose forkJoin for one final snapshot, zip to consume each value once or withLatestFrom to give one input exclusive control over emission.

## Static coordination

The call supplies all inputs. The subscription policy determines when each input connects. An input can already be producing values before it connects.

| Dimension | Description |
| --- | --- |
| **Input set** | `fixed-static-inputs` |
| **Readiness** | `all-inputs-have-first-value` |
| **Emission trigger** | `any-input-next-after-readiness` |
| **Value retention** | `latest-per-input` |
| **Subscription order** | `argument-order-overlap-allowed` |
| **Parameterization capability** | `static-latest-list-object-selector-scheduler` |
| **Empty input policy** | `wait-for-all-without-output` |
| **Single array argument** | `input-list` |
| **Cancellation policy** | `close-active-inputs-and-discard-state` |

[Static coordination and verification](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/SRC-04.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/test/latest-join.test.ts) · [Five-way comparison](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/test/static-coordination.test.ts).

## Completion profile

An input can finish while the output stays open. The coordination rule determines whether to keep waiting, advance to another input or finish the output. Cancellation is silent.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `each-input-completion-check-all` |
| **Action** | `retain-latest-and-check-all-complete` |
| **Knowledge** | `input-ended-or-all-inputs-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Dashboard | Recalculate a quote from the latest price and quantity | Price sends 10, then quantity sends 2, then price sends 12. | [10, 2] and [12, 2]. The quantity is reused. |

## Related behavior

- [rxjs:forkJoin](source-forkJoin.md) — contrast. Both keep one value per input. A completion join waits for every final value.
- [rxjs:zip](source-zip.md) — contrast. Pairing consumes values in order. A live snapshot can reuse one reading many times.
- [rxjs/operators:combineLatest](combineLatest.md) — contrast. The legacy pipeable function takes its first input from the pipeline. The root call receives every input explicitly.
- [combineLatestWith](combineLatestWith.md) — contrast. Use the With form for a primary sequence already in a pipeline. The static form has no implicit primary sequence.
- [rxjs:merge](source-merge.md) — contrast. Merging needs no first value from a peer. A snapshot waits for every slot.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/f1234b425ad63ad1e0b833098c95c63e11f19cda/knowledge/rkus.json) — record `source.combineLatest`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/combineLatest.ts) — implementation blob `9044060faa6fb4a50a0020cac92490d02fb96a89`.
- [src/internal/util/args.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/args.ts) · `0ce104bf2d2a80d50134fe36f8e26b968f71d6aa`
- [src/internal/util/argsArgArrayOrObject.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/argsArgArrayOrObject.ts) · `483bef9bd40d6d4aca322bfad06209f6c9277330`
- [src/internal/util/createObject.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/createObject.ts) · `0f79f92f272979f5d4d8f01765d1ccff74a3e397`
- [src/internal/util/mapOneOrManyArgs.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/mapOneOrManyArgs.ts) · `ded142046e7fd6fc8776839cd319e7662ab1a022`
- [src/internal/util/executeSchedule.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/executeSchedule.ts) · `1bcb9900ff969d2d403308dfd5d6d494d65211b2`
- [src/internal/observable/from.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/from.ts) · `42e1a42dac182c4e1990177583613dd414d17f05`
- [src/internal/scheduled/scheduled.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduled/scheduled.ts) · `bb2e42574eb6586795460799400bf66d1a957896`
- [src/internal/operators/OperatorSubscriber.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/OperatorSubscriber.ts) · `593b937bdd0c9c9cfd6b96f8cb424f8464674ee1`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/combineLatest-spec.ts).
- **Validation note:** SRC-04 checks scoped behavior in RxJS 7.8.2. The imported profile is indexed by name only. The imported implementation node is for rxjs/operators:combineLatest. The static record uses the shared coordination strategy with no claimed implementation edge.

[← Catalog](README.md) · [RKU project](../README.md)
