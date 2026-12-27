# Connect one input after another

**Reactive Knowledge Unit** · `source.concat`

> Finish each supplied sequence before connecting to the next.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Static coordination — Connect one input after another |
| **Transformation** | Forward one complete input sequence before starting another. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | Inputs in the required order, supplied as separate arguments. |
| **Output** | One output for each value received from the active input. |
| **Control** | A value passes through. A normal completion admits the next waiting input. |
| **Time dependency** | The current input controls delivery. A live input may have produced values before its turn to connect. |
| **Internal state** | At most one active input and a queue of remaining descriptions. No history of delivered values. |
| **Sharing** | Each consumer starts its own traversal. Supplied producers may already share work. |
| **Cancellation** | Silently disconnect the active input, cancel pending enumeration and skip all waiting inputs. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** B starts only after A finishes normally. A live B can lose early readings. A fresh on-demand B begins at its own first value.

**Decision:** Use this when the next connection must wait for completion. A waiting producer may still be active elsewhere.

**Completion:** Advance past empty inputs. Finish after the last input and enumeration end. A silent input that never completes blocks all later connections.

**Failure:** An error ends the sequence immediately and prevents later inputs from connecting.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Static combinator** | `rxjs:concat` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Sequential |
| **Variant** | Connect one input after another |
| **Parameterization** | concat(a, b, ..., scheduler?). The final scheduler overload is present without a deprecation annotation in the 7.8.2 declaration. A sole array is one input. Use concat(...inputs) to connect its members in order. |
| **Reviewed scope** | Fixed, nonempty set of ObservableInput arguments. Each subscription starts its own coordination. No implicit sharing or scheduling. Variadic inputs. One active input at a time. No admission scheduler by default. |
| **Validation status** | reviewed |

**Canonical behavior:** Enumerate the supplied inputs in argument order and connect to at most one at a time. Forward each value immediately. Only normal completion advances the queue. An empty input advances immediately. A never-ending input prevents all later connections. Complete once enumeration and all inputs have finished.

**Qualification:** An optional scheduler controls input-list enumeration. A queued input can start immediately when the active one completes. A live source may lose earlier values while waiting. Zero inputs complete, with timing set by enumeration. Error or silent cancellation closes active work and discards pending descriptions. No output sharing is added.

**Select when:** Finish each supplied sequence before connecting to the next.

**Exclude when:** Use merge when inputs must overlap. Use zip for corresponding positions across concurrently observed inputs.

## Static coordination

The call supplies all inputs. The subscription policy determines when each input connects. An input can already be producing values before it connects.

| Dimension | Description |
| --- | --- |
| **Input set** | `fixed-static-inputs` |
| **Readiness** | `no-global-barrier` |
| **Emission trigger** | `active-input-next` |
| **Value retention** | `no-payload-buffer` |
| **Subscription order** | `one-at-a-time-in-argument-order` |
| **Parameterization capability** | `static-variadic-admission-scheduler` |
| **Empty input policy** | `advance-to-next-input` |
| **Single array argument** | `single-input` |
| **Cancellation policy** | `close-active-and-drop-pending` |

[Static coordination and verification](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/SRC-04.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/test/static-flatten.test.ts) · [Five-way comparison](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/test/static-coordination.test.ts).

## Completion profile

An input can finish while the output stays open. The coordination rule determines whether to keep waiting, advance to another input or finish the output. Cancellation is silent.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `active-input-completes-advance-until-drained` |
| **Action** | `connect-next-input-or-complete` |
| **Knowledge** | `current-input-ended-or-all-drained` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Playback | Play two recordings in full order | A lasts 8 units. B starts producing on connection and sends its first value after 2 units. | Connect B at 8. Its first value arrives at 10. |

## Related behavior

- [rxjs:merge](source-merge.md) — contrast. Both forward values. Overlap lets later inputs start before an earlier input finishes.
- [rxjs:zip](source-zip.md) — contrast. Positional pairing needs concurrent observation. Sequential forwarding has one active input.
- [rxjs/operators:concat](concat.md) — contrast. The legacy pipeable function takes its first input from the pipeline. The root call receives every input explicitly.
- [concatWith](concatWith.md) — contrast. Use the With form for a primary sequence already in a pipeline. The static form has no implicit primary sequence.
- [rxjs:onErrorResumeNext](source-onErrorResumeNext.md) — contrast. Both advance after completion. An input failure stops concat and advances onErrorResumeNext.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `source.concat`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/concat.ts) — implementation blob `edbaa31de9e0bc0738244535e4ef59ba46379baa`.
- [src/internal/util/args.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/args.ts) · `0ce104bf2d2a80d50134fe36f8e26b968f71d6aa`
- [src/internal/observable/from.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/from.ts) · `42e1a42dac182c4e1990177583613dd414d17f05`
- [src/internal/operators/concatAll.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatAll.ts) · `05be4fc9c941d6bc31cd657ac645efab7d65a81f`
- [src/internal/operators/mergeAll.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeAll.ts) · `51f28fddf7b874502a638f0dcb0f5cf293628ba4`
- [src/internal/operators/mergeMap.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeMap.ts) · `5b698ea48497b0b7b28ddfb0acff8046b46b40ea`
- [src/internal/operators/mergeInternals.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeInternals.ts) · `dab3a2b4dbf63f6ee6c6f8ac140ecbbc21958cac`
- [src/internal/scheduled/scheduleArray.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduled/scheduleArray.ts) · `ea8fa24220a7ccbb88f1790c876ce3e3d808af99`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/concat-spec.ts).
- **Validation note:** SRC-04 checks scoped behavior in RxJS 7.8.2. The imported profile is indexed by name only. The imported implementation node is for rxjs/operators:concat. The static record uses the shared coordination strategy with no claimed implementation edge.

[← Catalog](README.md) · [RKU project](../README.md)
