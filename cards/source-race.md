# Follow the first input to send a value

**Reactive Knowledge Unit** · `source.race`

> Choose one input by arrival time and follow it for the rest of the connection.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Coordination — Follow the first input to send a value |
| **Transformation** | Select one sequence and preserve its values in order. |
| **Topology** | N → 1 external data-flow ports |
| **Input** | A fixed list of competing sequences. |
| **Output** | The first value and every later value from the same input. An earlier completion or error can end the result without a value. |
| **Control** | The first value selects the winner. Close the other active connections before delivering that value. |
| **Time dependency** | Connect in list order. A synchronous response can prevent later connections. Delivery order breaks ties. No scheduling is added. |
| **Internal state** | Track active connections until selection, then keep only the winning connection. No values are buffered. |
| **Sharing** | Each consumer makes its own selection. Consumers arriving at different times can follow different live inputs. |
| **Cancellation** | Closing silently detaches every remaining input. A producer shared elsewhere may keep running. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** If B sends X before A sends its first reading, the consumer sees X and stays with B, even if A later becomes faster.

**Decision:** Use this when the first response decides the entire sequence and an early failure should end the wait.

**Completion:** Before selection, any completion ends the result. After selection, only the winner can complete it. An empty list stays open silently.

**Failure:** An error before the first value ends the whole result. After selection, forward only the winner’s error.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Static combinator** | `rxjs:race` |
| **Version** | 7.8.2 |
| **Semantic family** | COO |
| **Strategy** | COO.Race |
| **Variant** | Follow the first input to send a value |
| **Parameterization** | race(a, b, …) or race([a, b, …]). A single array is a list of contenders. To compete with one array as data, wrap it in an outer list. |
| **Reviewed scope** | Two or more valid contenders supplied together. Each subscription runs its own competition with no scheduler, replay or sharing added. |
| **Validation status** | reviewed |

**Canonical behavior:** Connect in argument order until a synchronous decision stops admission. The first next disconnects active losers before delivery. Forward that value and all further values or terminal signals from the winner. Before any next, a completion or error ends the entire result immediately.

**Qualification:** With no contenders the result stays open and silent. One input goes directly through innerFrom at construction. With several, conversion happens at admission. Ties follow actual notification order. Cancellation closes all remaining subscriptions silently.

**Select when:** Supply every contender together and keep following the first one to send a value.

**Exclude when:** Use merge to keep every feed. To keep only one value, end the winning sequence separately.

## Static coordination

The call supplies all inputs. The subscription policy determines when each input connects. An input can already be producing values before it connects.

| Dimension | Description |
| --- | --- |
| **Input set** | `fixed-static-inputs` |
| **Readiness** | `no-global-barrier` |
| **Emission trigger** | `first-notification-then-winner-next` |
| **Value retention** | `no-payload-buffer` |
| **Subscription order** | `argument-order-until-winner-or-terminal` |
| **Parameterization capability** | `static-list-or-variadic` |
| **Empty input policy** | `complete-if-still-racing` |
| **Single array argument** | `input-list` |
| **Cancellation policy** | `cancel-losing-sources` |

[Static coordination and verification](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/SRC-05.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/test/static-routing.test.ts).

## Completion profile

An input that completes before the first value ends the race immediately. Once a value wins, only the winner can finish the result. An empty list stays open.

| Dimension | Description |
| --- | --- |
| **Origin** | `multiple-data-sources` |
| **Condition** | `any-source-completes-before-winner-or-winner-completes` |
| **Action** | `propagate-and-release-racers` |
| **Knowledge** | `race-ended-without-winner-or-winner-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Temporal behavior profile

Scoped classifications derived from the time-value Sensitivity axis and occurrence preservation distinction; neither implies payload invertibility or immunity to cancellation.

| Dimension | Description |
| --- | --- |
| **Behavior** | `source-race` |
| **Pending delivery** | `none` |
| **Value sensitivity** | `no` |
| **Time sensitivity** | `yes` |
| **Occurrence preservation** | `potentially-lossy` |

[Reactive Semantic Matrix — Sensitivity and lossiness](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/README.md). Read the qualified behavior for parameter and completion conditions.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Redundant sensors | Keep all readings from the first responding sensor | A would send at 4. B sends x at 2 and y at 5 then fails at 7. C would fail at 3. | Disconnect A and C at 2. Deliver x at 2 and y at 5, then B’s error at 7. |

## Related behavior

- [rxjs:merge](source-merge.md) — contrast. Both admit competing inputs. Only race closes peers on the first value.
- [rxjs/operators:race](race.md) — contrast. The legacy pipeable race takes the first contender from the pipeline. The root call takes them all explicitly.
- [raceWith](raceWith.md) — contrast. Use raceWith when the first contender already flows through a pipeline.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `source.race`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/race.ts) — implementation blob `d87293fda355b4afe15066dfbf990e901a693f9f`.
- [src/internal/util/argsOrArgArray.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/argsOrArgArray.ts) · `b0096ce6ec64d0bb90166e2da37781f832215d26`
- [src/internal/observable/innerFrom.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/innerFrom.ts) · `c3852c15e468818680e8be2e551705f21fe2a186`
- [src/internal/operators/OperatorSubscriber.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/OperatorSubscriber.ts) · `593b937bdd0c9c9cfd6b96f8cb424f8464674ee1`
- [src/internal/Subscription.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Subscription.ts) · `97f7b338420c51581fc1f4d6e7f4dccccf63e7e7`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/race-spec.ts).
- **Validation note:** SRC-05 checks scoped behavior in RxJS 7.8.2. The same-name implementation in the imported graph belongs to rxjs/operators. No root implementation edge is claimed. The legacy profile matches by name only.

[← Catalog](README.md) · [RKU project](../README.md)
