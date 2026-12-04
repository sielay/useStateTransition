# Changelog

## 0.4.0

- A website with a live demo, install notes, and an API summary, at
  https://sielay.github.io/useStateTransition/
- Works with React 17, 18, and 19. React is now a peer dependency, so your
  app's copy of React is the one the hook uses
- Ships ES module and CommonJS builds with type definitions for both
- Exports the types, such as `DispatchMapFunction` and
  `UseStateTransitionResult`, from the package root
- Needs Node.js 18 or later
- Drops the `debug` dependency. The hook no longer writes logs under the
  `useStateTransition` debug namespace, and it has no runtime dependencies
- Deep imports such as `usestatetransition/build/index.js` no longer work.
  Import from `usestatetransition`
- Tests run on React 18 and 19, and CI checks the packed build on Node.js 18
  with React 17, 18, and 19

## 0.3.3

- Lists React 18 as a dependency. The hook code is the same as 0.2.3

## 0.2.3

- Conditional dispatch: `dispatchFn` takes a function that picks the next
  state from the current one
- Ships type definitions
