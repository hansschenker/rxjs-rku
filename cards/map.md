# Project each value

**Reactive Knowledge Unit** · `operator.map`

> Transform every incoming value into a result.

## Technology-neutral behavior

| Dimension | Description |
| --- | --- |
| **Primary family** | Value — Projection |
| **Transformation** | Value / shape / type — determined by the projection function. |
| **Topology** | 1 → 1 external data-flow ports |
| **Input** | T* — source values and terminal signals. |
| **Output** | R* — one returned result for each successfully projected input. |
| **Control** | Projection (T, index) → R. |
| **Time dependency** | Each incoming value; source completion or failure. No scheduling introduced; reactions follow incoming events. |
| **Internal state** | Zero-based source index per connection. |
| **Sharing** | No implicit sharing or replay; execution and retained state are per connection. |
| **Cancellation** | Closing the downstream connection tears down upstream and any retained work; no final result is implied by cancellation. |

Here `*` means zero or more values, `?` means zero or one; terminal signals are not ordinary values. The description concerns the reviewed behavioral scope, not arbitrary implementations.

## Behavioral contract

**Behavior:** Invoke projection and forward its returned value. A workflow-valued return remains a value; it is not automatically connected or flattened.

**Decision:** One projection result immediately upon successful function return; no selection or buffering.

**Completion:** Forward normal source completion.

**Failure:** Propagate unhandled failure and tear down the connection. User-supplied functions can fail.

## Implementation binding — RxJS

| Dimension | Description |
| --- | --- |
| **Operator** | `map` |
| **Version** | 7.8.2 |
| **Semantic family** | VAL |
| **Strategy** | VAL.Project |
| **Variant** | Project each value |
| **Parameterization** | Required project(value, index). The deprecated thisArg overload still exists in 7.8.2; prefer a closure. Operator is not deprecated; observable-valued results are not flattened. |
| **Reviewed scope** | Standard project function, no deprecated thisArg; synchronous operator action on each source next. |
| **Validation status** | reviewed |

**Canonical behavior:** For each source next, invoke project(value, zero-based source index) and emit its returned value if the function succeeds. Forward terminal notifications; a thrown projection error terminates the stream.

**Qualification:** Index starts at zero for each subscription; increments per source next. Observable-valued returns remain ordinary values. No scheduling/sharing introduced. Completion profile (0.8.0): Forward normal completion; no extra projection or result is triggered.

**Select when:** Use when each source next should be projected to one result; domain logic is supplied in project, not the operator.

**Exclude when:** Use filter for selecting original values, tap for observation, or a flattening strategy when an inner ObservableInput must be subscribed and flattened.

## Completion profile

The incoming normal completion event, its condition, action and knowledge are classified independently of error and cancellation. These are scoped retrieval categories, not a complete transition table.

| Dimension | Description |
| --- | --- |
| **Origin** | `data-source` |
| **Condition** | `source-completes` |
| **Action** | `propagate` |
| **Knowledge** | `end-of-input` |

[Reactive Completion Model](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/reactive-completion-model.md) — definitions, scope and examples. Read the qualification above for coupled origins and parameter variants.

## Projection parameterization profile

The projection mechanism and role of its result are independent of the selected execution policy. A fixed ObservableInput does not imply shared execution.

| Dimension | Description |
| --- | --- |
| **Projection mode** | `user-function` |
| **Output role** | `ordinary-next-value` |
| **Legacy result selector** | `notApplicable` |

[OP-18 specialization analysis](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/docs/OP-18.md) — generalization, fixed projection and migration qualifications.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Temperature telemetry | Convert Celsius readings to Fahrenheit | Celsius readings | One projected Fahrenheit reading at each input next |

## Related behavior

- [filter](filter.md) — contrast or alternative within related behavior. Both act on source next; projection differs from predicate gating.
- [tap](tap.md) — contrast or alternative within related behavior. Both normally emit once per source next; projection differs from observation.
- [mapTo](mapTo.md) — generalizes. Same strategy with specialized projection parameterization.
- [pluck](pluck.md) — generalizes. Same strategy with specialized projection parameterization.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/6c16dc836a2c3d349c9fad95ce66b8b3c129627e/knowledge/rkus.json) — record `operator.map`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/85c8649876f50bce1304187245bea064693fd314/templates/operator-semantic-template.md) — template blob `dbd24d38179a4a2bbf1fbb4547c41c7d0fdc5193`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/map.ts) — implementation blob `fa7305daf15088e8438c8d4fd7262ad3f9b6ac96`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/map-spec.ts).
- **Validation note:** Pinned implementation and upstream test cases reviewed. The [OP-01 rerun](https://github.com/hansschenker/rxjs-rag/actions/runs/48932642123) passed. Legacy profile is contextual evidence only.

[← Catalog](README.md) · [RKU project](../README.md)
