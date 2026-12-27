# Report final values when every input finishes

**Reactive Knowledge Unit** · `source.forkJoin`

> Emit one collection of final values after every supplied input has emitted and completed normally.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Static coordination — Report final values when every input finishes |
| **Transformation** | Retain only the last value from each input and publish the collection once. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | A fixed list or named collection of inputs. |
| **Output** | At most one tuple, keyed object or projected result. |
| **Control** | The last normal completion triggers delivery only when each input supplied a value. |
| **Time dependency** | Inputs can overlap. The last required completion determines the delivery time. No scheduling is added. |
| **Internal state** | Track last values, filled slots and unfinished inputs separately. |
| **Sharing** | Each consumer owns fresh slots. Supplied inputs may share work independently. |
| **Cancellation** | Close active inputs and discard incomplete results without emitting a partial collection or completion. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** An actual undefined value counts. Once every slot is filled, an input that stays open can still hold up the report.

**Decision:** Choose a single final report when every contributing sequence can finish.

**Completion:** The final report and completion occur together. An empty input ends the whole result immediately without a report. An empty input list also completes without a value.

**Failure:** A failing input or selector ends the result with an error. An early synchronous failure or empty completion can precede later setup with an already closed subscriber.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Static combinator** | `rxjs:forkJoin` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Join |
| **Variant** | Report final values when every input finishes |
| **Parameterization** | forkJoin([a, b]) or forkJoin({a, b}). An array can be followed by a positional selector. Variadic source overloads are deprecated. No scheduler option. The null and undefined overloads error on subscription in 7.8.2. |
| **Reviewed scope** | Fixed, nonempty set of ObservableInput arguments. Each subscription starts its own coordination. No implicit sharing or scheduling. Default array result, no selector. Every input must emit and complete for a result. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect in input order, keeping each last value and tracking which inputs emitted and completed. Only the last required completion can release a single ordered array or keyed object, immediately followed by completion. Zero inputs or any empty completion finish without a value.

**Qualification:** An undefined emission fills a slot. A valued input that never completes blocks success. An empty completion or failure releases active inputs. Later synchronous setup can still run with an already closed subscriber. A selector throw errors the result. Cancellation discards partial results.

**Select when:** Emit one collection of final values after every supplied input has emitted and completed normally.

**Exclude when:** Choose combineLatest for updates before completion, or zip for every matched position.

## Static coordination

The call supplies all inputs. The subscription policy determines when each input connects. An input can already be producing values before it connects.

| Dimension | Description |
| --- | --- |
| **Input set** | `fixed-static-inputs` |
| **Readiness** | `all-inputs-valued-and-complete` |
| **Emission trigger** | `last-completion-if-all-valued` |
| **Value retention** | `last-per-input` |
| **Subscription order** | `argument-order-overlap-allowed` |
| **Parameterization capability** | `static-final-list-object-selector` |
| **Empty input policy** | `complete-without-output` |
| **Single array argument** | `input-list` |
| **Cancellation policy** | `close-active-inputs-and-discard-state` |

[Static coordination and verification](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/SRC-04.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/test/latest-join.test.ts) · [Five-way comparison](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/test/static-coordination.test.ts).

## Completion profile

An input can finish while the output stays open. The coordination rule determines whether to keep waiting, advance to another input or finish the output. Cancellation is silent.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `empty-input-or-last-normal-completion` |
| **Action** | `complete-empty-or-emit-last-tuple-and-complete` |
| **Knowledge** | `missing-input-or-all-final-values` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Trip summary | Publish the final distance and cost together | Distance sends 4 then 9 and completes. Cost sends 12 and completes later. | One [9, 12] at the final completion, then complete. |

## Related behavior

- [rxjs:combineLatest](source-combineLatest.md) — contrast. Both keep the latest value. Only a live snapshot emits before all inputs have completed.
- [rxjs:zip](source-zip.md) — contrast. Positional pairs may arrive before completion and can ignore unmatched final values.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `source.forkJoin`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/forkJoin.ts) — implementation blob `ec9c418e619fadc389435f6819de63fab3fd3621`.
- [src/internal/util/args.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/args.ts) · `0ce104bf2d2a80d50134fe36f8e26b968f71d6aa`
- [src/internal/util/argsArgArrayOrObject.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/argsArgArrayOrObject.ts) · `483bef9bd40d6d4aca322bfad06209f6c9277330`
- [src/internal/util/createObject.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/createObject.ts) · `0f79f92f272979f5d4d8f01765d1ccff74a3e397`
- [src/internal/util/mapOneOrManyArgs.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/mapOneOrManyArgs.ts) · `ded142046e7fd6fc8776839cd319e7662ab1a022`
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [src/internal/operators/OperatorSubscriber.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/OperatorSubscriber.ts) · `593b937bdd0c9c9cfd6b96f8cb424f8464674ee1`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/forkJoin-spec.ts).
- **Validation note:** SRC-04 checks scoped behavior in RxJS 7.8.2. The imported profile is indexed by name only. The graph identifies forkJoin as a static combinator and links it to COO.Join.

[← Catalog](README.md) · [RKU project](../README.md)
