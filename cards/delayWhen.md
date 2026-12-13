# Release each occurrence on its selected Control Source

**Reactive Knowledge Unit** · `operator.delayWhen`

> Wait for each value's own release signal while allowing independent waiting periods.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Timing — Delay |
| **Transformation** | Temporal shifting with control-dependent preservation; each arrival gets its own release permission. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — Data Source and value/index-to-Control-Source selector. |
| **Output** | T* — original values whose own controls emit a first next. |
| **Control** | Independent selected Control Source per data next; first next releases value, control payload ignored. |
| **Time dependency** | Overlapping waits are independent; release order may differ from data arrival order. No scheduler introduced. |
| **Internal state** | Captured pending values, active control lifetimes, source occurrence index, data-completion/drain state. |
| **Sharing** | No introduced sharing or replay; each output connection owns its waits. |
| **Cancellation** | Close source and all owned controls; drop all pending deliveries. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Select and connect a control for each arrival. First control next delivers original captured value and closes control. Control complete without next drops only that occurrence.

**Decision:** EMPTY drops, NEVER can remain pending; independent controls may reorder. Deprecated initial gate next or empty completion opens Data Source connection, unlike per-value release.

**Completion:** Data completion marks finality; output waits for all admitted waits to end, whether released or dropped. Empty input completes immediately.

**Failure:** Data, selector or control error ends output immediately and tears down all pending waits.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `delayWhen` |
| **Version** | 7.8.2 |
| **Semantic family** | TIM |
| **Strategy** | TIM.Delay |
| **Variant** | Release each occurrence on its selected Control Source |
| **Parameterization** | delayDurationSelector(value,index): ObservableInput; deprecated optional subscriptionDelay: Observable. First control next grants permission; control completion alone is not permission. Selector may ignore value. |
| **Reviewed scope** | Ordinary non-reentrant delivery; primary one-selector overload, deprecated subscription-delay overload qualified; finite synchronous/asynchronous ObservableInputs and EMPTY/NEVER considered. |
| **Validation status** | reviewed |

**Canonical behavior:** Implements mergeMap((value,index) => innerFrom(selector(value,index)).pipe(take(1), mapTo(value))). Every source next activates independent control immediately (no concurrency cap or supersession). Selector receives zero-based source occurrence index. First control next releases the captured original value, ignores control payload, and disconnects that control. Controls may resolve out of order, so input order is not guaranteed. Control complete without next drops its associated value and drains that wait; NEVER can leave output pending even after source complete. Data Source normal completion marks input finality, then waits until every admitted control has ended; zero waits completes immediately. Source/control/selector/conversion error immediately propagates and cancels owned waits; explicit cancellation also drops pending values without flush. No scheduling or sharing introduced. Deprecated subscriptionDelay overload concatenates a take(1), ignoreElements() gate before subscribing to the data workflow: its first next OR normal empty completion opens data connection; error fails, NEVER never connects data, cancellation closes the gate. Gate release does not emit a data value. The scalar vector describes default per-value release without initial subscription gate.

**Qualification:** Implements mergeMap((value,index) => innerFrom(selector(value,index)).pipe(take(1), mapTo(value))). Every source next activates independent control immediately (no concurrency cap or supersession). Selector receives zero-based source occurrence index. First control next releases the captured original value, ignores control payload, and disconnects that control. Controls may resolve out of order, so input order is not guaranteed. Control complete without next drops its associated value and drains that wait; NEVER can leave output pending even after source complete. Data Source normal completion marks input finality, then waits until every admitted control has ended; zero waits completes immediately. Source/control/selector/conversion error immediately propagates and cancels owned waits; explicit cancellation also drops pending values without flush. No scheduling or sharing introduced. Deprecated subscriptionDelay overload concatenates a take(1), ignoreElements() gate before subscribing to the data workflow: its first next OR normal empty completion opens data connection; error fails, NEVER never connects data, cancellation closes the gate. Gate release does not emit a data value. The scalar vector describes default per-value release without initial subscription gate. Scope: Ordinary non-reentrant delivery; primary one-selector overload, deprecated subscription-delay overload qualified; finite synchronous/asynchronous ObservableInputs and EMPTY/NEVER considered. Sensitivity/preservation classifications are scoped to this parameterization.

**Select when:** For every source value select a Control Source and release the original value on that control's first next, independently of other pending values. Implements mergeMap((value,index) => innerFrom(selector(value,index)).pipe(take(1), mapTo(value))). Every source next activates independent control immediately (no concurrency cap or supersession). Selector receives zero-based source occurrence index. First control next releases the captured original value, ignores control payload, and disconnects that control. Controls may resolve out of order, so input order is not guaranteed. Control complete without next drops its associated value and drains that wait; NEVER can leave output pending even after source complete. Data Source normal completion marks input finality, then waits until every admitted control has ended; zero waits completes immediately. Source/control/selector/conversion error immediately propagates and cancels owned waits; explicit cancellation also drops pending values without flush. No scheduling or sharing introduced. Deprecated subscriptionDelay overload concatenates a take(1), ignoreElements() gate before subscribing to the data workflow: its first next OR normal empty completion opens data connection; error fails, NEVER never connects data, cancellation closes the gate. Gate release does not emit a data value. The scalar vector describes default per-value release without initial subscription gate. Scope: Ordinary non-reentrant delivery; primary one-selector overload, deprecated subscription-delay overload qualified; finite synchronous/asynchronous ObservableInputs and EMPTY/NEVER considered. Sensitivity/preservation classifications are scoped to this parameterization.

**Exclude when:** Need guaranteed preservation without control-next obligations, preserve FIFO despite independent controls, or only latest pending work.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-and-control` |
| **Condition** | `data-completes-or-per-value-control-completes` |
| **Action** | `mark-data-ended-or-release-wait-and-check-drain` |
| **Knowledge** | `data-ended-or-value-wait-ended` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/a5b041a81f44b7fc632ec0a86329badb16f1ca78/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Temporal behavior profile

Scoped classifications derived from the time-value Sensitivity axis and occurrence preservation distinction; neither implies payload invertibility or immunity to cancellation.

| Dimension | Description |
| --- | --- |
| **Behavior** | `shifting` |
| **Pending delivery** | `independent-per-value-controls` |
| **Value sensitivity** | `yes` |
| **Time sensitivity** | `yes` |
| **Occurrence preservation** | `control-dependent` |

[Reactive Semantic Matrix — Sensitivity and lossiness](https://github.com/hansschenker/rxjs-rsm/blob/e45f3b8256e9f5c1db34e236e4a11fb1203a6410/README.md). Read the qualified behavior for parameter and completion conditions.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Workflow | delay each value until its own permission signal | Requests each paired with a separate readiness source | Emit each original request when its own readiness emits; later requests may be released first. |

## Related behavior

- [delay](delay.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [audit](audit.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [sample](sample.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.
- [mergeMap](mergeMap.md) — contrast temporal activation, pending state or release policy. Compare control activation, release permission, occurrence preservation, completion and cancellation.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/a5b041a81f44b7fc632ec0a86329badb16f1ca78/knowledge/rkus.json) — record `operator.delayWhen`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/delayWhen.ts) — implementation blob `0755507bee3531d8a03c151c500e44cb36027cc1`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/delayWhen-spec.ts).
- **Validation note:** Pinned RxJS 7.8.2 implementation and upstream test scenarios inspected; scoped OP-14 tests authored. Runtime CI status recorded separately in OP-14 report; legacy fingerprint contextual only.

[← Catalog](README.md) · [RKU project](../README.md)
