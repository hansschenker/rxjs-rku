# Reactive Knowledge Unit catalog

**21 canonical RKUs · RxJS 7.8.2 · registry 0.4.0**

Reviewed behavioral descriptions, not a claim of runtime verification. Each card separates the behavior from the concrete implementation binding.

Canonical snapshot: [rkus.json](https://github.com/hansschenker/rxjs-rag/blob/6fc2fa638fee65eaebb4299e13b4d931de69383d/knowledge/rkus.json) · [source manifest](../data/source.json).

| Behavior | RxJS binding | RKU ID | Status |
| --- | --- | --- | --- |
| [Queue](concatMap.md) | `concatMap` | `operator.concatMap` | reviewed |
| [Select a positional value](elementAt.md) | `elementAt` | `operator.elementAt` | reviewed |
| [Ignore while busy](exhaustMap.md) | `exhaustMap` | `operator.exhaustMap` | reviewed |
| [Select matching values](filter.md) | `filter` | `operator.filter` | reviewed |
| [Observe every teardown](finalize.md) | `finalize` | `operator.finalize` | reviewed |
| [Select the first eligible value](first.md) | `first` | `operator.first` | reviewed |
| [Suppress all values](ignoreElements.md) | `ignoreElements` | `operator.ignoreElements` | reviewed |
| [Project each value](map.md) | `map` | `operator.map` | reviewed |
| [Allow overlap](mergeMap.md) | `mergeMap` | `operator.mergeMap` | reviewed |
| [Terminal accumulation](reduce.md) | `reduce` | `operator.reduce` | reviewed |
| [Incremental accumulation](scan.md) | `scan` | `operator.scan` | reviewed |
| [Skip a prefix](skip.md) | `skip` | `operator.skip` | reviewed |
| [Skip a suffix](skipLast.md) | `skipLast` | `operator.skipLast` | reviewed |
| [Skip until a signal](skipUntil.md) | `skipUntil` | `operator.skipUntil` | reviewed |
| [Skip while a condition holds](skipWhile.md) | `skipWhile` | `operator.skipWhile` | reviewed |
| [Only latest](switchMap.md) | `switchMap` | `operator.switchMap` | reviewed |
| [Take a prefix](take.md) | `take` | `operator.take` | reviewed |
| [Take a suffix](takeLast.md) | `takeLast` | `operator.takeLast` | reviewed |
| [Take until a signal](takeUntil.md) | `takeUntil` | `operator.takeUntil` | reviewed |
| [Take while a condition holds](takeWhile.md) | `takeWhile` | `operator.takeWhile` | reviewed |
| [Observe without replacing](tap.md) | `tap` | `operator.tap` | reviewed |

[Project overview](../README.md)
