# useStateTransition

A React hook for state machines that guard transitions, not states. You list
the moves that are allowed, and the hook refuses the rest.

[![npm](https://img.shields.io/npm/v/usestatetransition)](https://www.npmjs.com/package/usestatetransition)
[![test](https://github.com/sielay/useStateTransition/actions/workflows/test.yml/badge.svg)](https://github.com/sielay/useStateTransition/actions/workflows/test.yml)

Try the [live demo and docs](https://sielay.github.io/useStateTransition/).

## What problem it solves

Many UI flows are a set of states with rules about how to move between them.
An editor loads, opens, gets modified, saves, and closes. A door is open,
closed, or locked. With plain `useState`, any code can set any state, and
the rules live in scattered `if` statements.

Most state machine hooks attach logic to states, with enter and leave
handlers. `useStateTransition` attaches logic to transitions:

- You declare which moves are allowed, from one or more states to one or more
  states.
- A move that is not declared does not happen. The hook reports it in
  `error`.
- A move can have a guard. The guard decides what state to set, if any, and
  receives any data you sent with the request.

The hook is small, has no runtime dependencies, and works with React 17, 18,
and 19.

## Install

```sh
npm install usestatetransition
```

## Example

A door that you can open, close, and lock. Unlocking needs a code.

```tsx
import { useStateTransition } from 'usestatetransition';

type Door = 'open' | 'closed' | 'locked';

function DoorControls() {
  const { state, dispatch, error } = useStateTransition<Door>({
    initial: 'closed',
    flows: [
      { from: 'closed', to: ['open', 'locked'] },
      { from: 'open', to: 'closed' },
      {
        from: 'locked',
        to: 'closed',
        // A guard: unlock only with the right code.
        on: (to, setState, code) => {
          if (code === '1234') setState(to);
        }
      }
    ]
  });

  return (
    <div>
      <p>The door is {state}.</p>
      <button onClick={() => dispatch('open')}>Open</button>
      <button onClick={() => dispatch('closed')}>Close</button>
      <button onClick={() => dispatch('locked')}>Lock</button>
      <button onClick={() => dispatch('closed', '1234')}>Unlock with 1234</button>
      {error && <p role="alert">{error.message}</p>}
    </div>
  );
}
```

- **Lock** while the door is open sets `error` to
  `Undefined transition from open to locked`. The state stays `open`.
- **Unlock** without the right code calls the guard, which sets nothing. The
  door stays locked.

For a longer example, see the
[editor lifecycle example](./src/__tests__/example/useEditor.ts) and its
[context version](./src/__tests__/example/context.tsx).

## API

```ts
const { state, dispatch, dispatchFn, error } = useStateTransition<StateType>(options);
```

`StateType` is a union of strings or numbers, or an enum.

### Options

| Field     | Type                    | Description                     |
| --------- | ----------------------- | ------------------------------- |
| `initial` | `StateType`             | The first state.                |
| `flows`   | `StateTransitionFlow[]` | The transitions that you allow. |

### Flow

```ts
interface StateTransitionFlow<StateType> {
  from: StateType | StateType[];
  to: StateType | StateType[];
  on?: (requestedState: StateType, setState: (state: StateType) => void, data?: unknown) => void;
}
```

- `from` is the state, or list of states, that the transition starts from.
- `to` is the state, or list of states, that the transition ends in.
- `on` is an optional guard:
  - Without `on`, the hook moves to the requested state.
  - With `on`, the hook calls it and does not change the state itself. Call
    `setState` to move to the requested state, to another state, or not at
    all. You can call `setState` later, for example after a request.
  - `setState` does not check the flows. It sets the state you pass.
  - `data` is the value you passed to `dispatch`.

Each pair of `from` and `to` states can appear in only one flow. A duplicate
pair throws `Duplicate state transition from <from> to <to>` during render.

### Result

| Field        | Type                                                         | Description                                              |
| ------------ | ------------------------------------------------------------ | -------------------------------------------------------- |
| `state`      | `StateType`                                                  | The current state.                                       |
| `dispatch`   | `(requestedState: StateType, data?: unknown) => void`        | Requests a transition to `requestedState`.               |
| `dispatchFn` | `(mapFunction: DispatchMapFunction, data?: unknown) => void` | Requests a transition that depends on the current state. |
| `error`      | `Error \| undefined`                                         | The error from the latest request, if any.               |

#### `dispatch`

- A request for the current state does nothing and clears `error`.
- A request for a transition that no flow allows sets `error` to
  `Undefined transition from <from> to <to>` and keeps the state.
- An allowed request clears `error`, then moves to the state or calls the
  guard.

`dispatch` keeps the same identity between renders, so you can pass it to
`useCallback`, `useEffect`, and context.

#### `dispatchFn`

A callback that you create once can see an old `state`. `dispatchFn` takes a
function that receives the current state and returns the request:

```ts
dispatchFn((currentState, data) => {
  if (currentState === 'open') {
    return { to: 'closed', data };
  }
  return { to: 'open' };
});
```

The function must return an object with `to`. It can also return `data`, which
the guard receives.

### Timing

The hook applies a request in an effect, after the render that follows
`dispatch`. Read the new `state` on the next render, not straight after you
call `dispatch`.

### Types

The package exports its types, including `StateTransitionFlow`,
`UseStateTransitionOptions`, `UseStateTransitionResult`, `Dispatch`,
`DispatchFunction`, and `DispatchMapFunction`.

```ts
import type { DispatchMapFunction } from 'usestatetransition';
```

## Compatibility

- React 17, 18, and 19, as a peer dependency.
- Node.js 18 or later, for server rendering and tests.
- ES module and CommonJS builds, with types for both.

## Similar projects

If you want a classic state machine with enter and leave handlers, try
[cassiozen/useStateMachine](https://github.com/cassiozen/useStateMachine).

## Changelog

See [CHANGELOG.md](./CHANGELOG.md).

## Made by

Made by [Lukasz Sielski](https://sielay.com). I build small products and help
businesses run themselves. See what else I make at
[sielay.com](https://sielay.com).

If the hook saves you time, you can
[support me on Ko-fi](https://ko-fi.com/K3E32BRVZQ).

## Licence

MIT. See [LICENSE](./LICENSE).
