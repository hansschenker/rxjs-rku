# Measure elapsed time on each animation frame

**Reactive Knowledge Unit** · `source.animationFrames`

> Follow display frames and measure elapsed time from each connection.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Source creation — Measure elapsed time on each animation frame |
| **Transformation** | Pair the time of each frame with the time since this connection began. |
| **Topology** | 0 → 1 external data-flow ports |
| **Input** | A host frame request facility and an optional clock. |
| **Output** | One timestamp and elapsed-time pair per delivered frame. |
| **Control** | The display decides when to invoke a pending frame request. |
| **Time dependency** | No fixed period. The clock used for measurement can change independently of the frame cadence. |
| **Internal state** | Remember a start reading and one outstanding request identifier per connection. |
| **Sharing** | Each consumer starts its own loop. Explicit sharing can give overlapping consumers one clock origin and one loop. |
| **Cancellation** | Closing cancels a pending nonzero request. Closing inside delivery prevents the next request. No completion follows. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** A frame timestamp can precede the current time read during delivery. Elapsed time uses that current reading. A custom clock supplies both readings.

**Decision:** Choose frame-driven updates when the display should set the pace.

**Completion:** A pause in frames leaves the sequence open. There is no natural completion.

**Failure:** A missing host or a throwing clock at setup can fail the connection. A later clock failure in a host callback can escape without terminating the subscription.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Source** | `rxjs:animationFrames` |
| **Version** | 7.8.2 |
| **Semantic family** | SRC |
| **Strategy** | SRC.FrameClock |
| **Variant** | measure-animation-frames |
| **Parameterization** | animationFrames(timestampProvider?) takes an optional object with now(). The host provides requestAnimationFrame and cancelAnimationFrame. Changing this clock leaves the host in charge of frame requests. |
| **Reviewed scope** | One frame loop per subscription, with ordinary nonzero pending request IDs. The default call reuses a description. Test frames are simulated, with no fixed refresh rate assumed. |
| **Validation status** | reviewed |

**Canonical behavior:** Read the starting clock on subscription and request a frame. By default timestamp is the host frame timestamp and elapsed is performance.now() at delivery minus the starting reading. With a custom clock, timestamp is its current reading and elapsed is that reading minus its start.

**Qualification:** Request the next frame after delivery only while open. A custom clock may go backwards. A pending ID of zero bypasses the 7.8.2 cancellation guard. A later throwing clock escapes the host callback and can leave the subscription open with no new request. Setup throws reach the subscriber.

**Select when:** Follow display frames and measure elapsed time from each connection.

**Exclude when:** Use interval for a fixed period. The animationFrameScheduler schedules other work and does not itself create this pair of time values.

## Source production

| Dimension | Description |
| --- | --- |
| **Production policy** | `measure-animation-frames` |
| **First due time** | `next-host-frame` |
| **Repeat capability** | `request-next-frame` |
| **Scheduled work** | `host-frame-request` |
| **State lifetime** | `per-subscription` |
| **Cancellation policy** | `cancel-pending-frame` |

The SRC family and strategies belong to the local registry. [Source comparisons and verification](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/SRC-03.md) · [Executable cases](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/test/animation-frames.test.ts).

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
| Motion | Measure progress since a panel opened | Custom clock reads 100 on connection, then 116 and 135 on successive frames. | Two pairs { timestamp: 116, elapsed: 16 } and { timestamp: 135, elapsed: 35 }. |

## Related behavior

- [rxjs:interval](source-interval.md) — contrast. Both produce repeated updates. A periodic counter follows a scheduler instead of a display.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `source.animationFrames`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/dom/animationFrames.ts) — implementation blob `38b338bfc451d929f886655b2408fe6f78f64e5d`.
- [src/internal/scheduler/animationFrameProvider.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduler/animationFrameProvider.ts) · `610093b31c6b74ae40c2bd33416b46456b04f100`
- [src/internal/scheduler/performanceTimestampProvider.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/scheduler/performanceTimestampProvider.ts) · `873e71b8433e1efae702e0e13fa60148d6470d95`
- [src/internal/Observable.ts](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/Observable.ts) · `2da026f44d69e6d2e0640dd789d937047914f570`
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/observables/dom/animationFrames-spec.ts).
- **Validation note:** SRC-03 covers selected RxJS 7.8.2 traces. The SRC family and strategy are local to this registry. The imported graph has no implementation node for this source. The imported profiles also omit this API.

[← Catalog](README.md) · [RKU project](../README.md)
