# Reactive Knowledge Unit catalog

**41 canonical RKUs · RxJS 7.8.2 · registry 0.9.0**

Reviewed behavioral descriptions, not a claim of runtime verification. Each card separates the behavior from the concrete implementation binding.

Canonical snapshot: [rkus.json](https://github.com/hansschenker/rxjs-rag/blob/33422c1d22b469fceda09d25280781e6ebf534d0/knowledge/rkus.json) · [source manifest](../data/source.json).

| Behavior | RxJS binding | RKU ID | Status |
| --- | --- | --- | --- |
| [Queue](concatMap.md) | `concatMap` | `operator.concatMap` | reviewed |
| [Count eligible values](count.md) | `count` | `operator.count` | reviewed |
| [Supply a default on empty completion](defaultIfEmpty.md) | `defaultIfEmpty` | `operator.defaultIfEmpty` | reviewed |
| [Suppress previously seen keys](distinct.md) | `distinct` | `operator.distinct` | reviewed |
| [Suppress unchanged emitted keys](distinctUntilChanged.md) | `distinctUntilChanged` | `operator.distinctUntilChanged` | reviewed |
| [Suppress unchanged property values](distinctUntilKeyChanged.md) | `distinctUntilKeyChanged` | `operator.distinctUntilKeyChanged` | reviewed |
| [Select a positional value](elementAt.md) | `elementAt` | `operator.elementAt` | reviewed |
| [Append configured values after normal completion](endWith.md) | `endWith` | `operator.endWith` | reviewed |
| [Check whether every value satisfies a predicate](every.md) | `every` | `operator.every` | reviewed |
| [Ignore while busy](exhaustMap.md) | `exhaustMap` | `operator.exhaustMap` | reviewed |
| [Select matching values](filter.md) | `filter` | `operator.filter` | reviewed |
| [Observe every teardown](finalize.md) | `finalize` | `operator.finalize` | reviewed |
| [Find the first matching value](find.md) | `find` | `operator.find` | reviewed |
| [Find the position of the first match](findIndex.md) | `findIndex` | `operator.findIndex` | reviewed |
| [Select the first eligible value](first.md) | `first` | `operator.first` | reviewed |
| [Suppress all values](ignoreElements.md) | `ignoreElements` | `operator.ignoreElements` | reviewed |
| [Determine whether a sequence is empty](isEmpty.md) | `isEmpty` | `operator.isEmpty` | reviewed |
| [Select the last eligible value](last.md) | `last` | `operator.last` | reviewed |
| [Project each value](map.md) | `map` | `operator.map` | reviewed |
| [Determine the maximum value](max.md) | `max` | `operator.max` | reviewed |
| [Allow overlap](mergeMap.md) | `mergeMap` | `operator.mergeMap` | reviewed |
| [Determine the minimum value](min.md) | `min` | `operator.min` | reviewed |
| [Pair adjacent values](pairwise.md) | `pairwise` | `operator.pairwise` | reviewed |
| [Terminal accumulation](reduce.md) | `reduce` | `operator.reduce` | reviewed |
| [Incremental accumulation](scan.md) | `scan` | `operator.scan` | reviewed |
| [Compare ordered sequences](sequenceEqual.md) | `sequenceEqual` | `operator.sequenceEqual` | reviewed |
| [Require exactly one eligible value](single.md) | `single` | `operator.single` | reviewed |
| [Skip a prefix](skip.md) | `skip` | `operator.skip` | reviewed |
| [Skip a suffix](skipLast.md) | `skipLast` | `operator.skipLast` | reviewed |
| [Skip until a signal](skipUntil.md) | `skipUntil` | `operator.skipUntil` | reviewed |
| [Skip while a condition holds](skipWhile.md) | `skipWhile` | `operator.skipWhile` | reviewed |
| [Prepend configured values](startWith.md) | `startWith` | `operator.startWith` | reviewed |
| [Only latest](switchMap.md) | `switchMap` | `operator.switchMap` | reviewed |
| [Take a prefix](take.md) | `take` | `operator.take` | reviewed |
| [Take a suffix](takeLast.md) | `takeLast` | `operator.takeLast` | reviewed |
| [Take until a signal](takeUntil.md) | `takeUntil` | `operator.takeUntil` | reviewed |
| [Take while a condition holds](takeWhile.md) | `takeWhile` | `operator.takeWhile` | reviewed |
| [Observe without replacing](tap.md) | `tap` | `operator.tap` | reviewed |
| [Require a nonempty sequence](throwIfEmpty.md) | `throwIfEmpty` | `operator.throwIfEmpty` | reviewed |
| [Enforce a temporal deadline](timeout.md) | `timeout` | `operator.timeout` | reviewed |
| [Collect all values into one array](toArray.md) | `toArray` | `operator.toArray` | reviewed |

[Project overview](../README.md)
