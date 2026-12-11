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

**Qualification:** Index starts at zero for each subscription; increments per source next. Observable-valued returns remain ordinary values. No scheduling/sharing introduced.

**Select when:** Use when each source next should be projected to one result; domain logic is supplied in project, not the operator.

**Exclude when:** Use filter for selecting original values, tap for observation, or a flattening strategy when an inner ObservableInput must be subscribed and flattened.

## Domain examples

| Domain | Intention | Input | Expected output |
| --- | --- | --- | --- |
| Temperature telemetry | Convert Celsius readings to Fahrenheit | Celsius readings | One projected Fahrenheit reading at each input next |

## Related behavior

- [filter](filter.md) — contrast or alternative within related behavior. Both act on source next; projection differs from predicate gating.
- [tap](tap.md) — contrast or alternative within related behavior. Both normally emit once per source next; projection differs from observation.

## Provenance

- [Canonical RKU JSON](https://github.com/hansschenker/rxjs-rag/blob/727085b48363ad46b98b81be1ae80c123a8ad4e1/knowledge/rkus.json) — record `operator.map`, schema 0.2.0.
- [Semantic template](https://github.com/hansschenker/rxjs-ops/blob/main/templates/operator-semantic-template.md) — template blob `72f7fafdb9cb069f4dcb3103d902d5d92ded4aee`.
- [Pinned implementation](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/map.ts) — implementation blob `fa7305daf15088e8438c8d4fd7262ad3f9b6ac96`.
- [Upstream test reference](https://github.com/ReactiveX/rxjs/blob/7.8.2/spec/operators/map-spec.ts).
- **Validation note:** Pinned implementation and upstream test cases reviewed. Runtime tests authored but not executed: npm registry DNS unavailable. Legacy profile is contextual evidence only.

[← Catalog](README.md) · [RKU project](../README.md)
