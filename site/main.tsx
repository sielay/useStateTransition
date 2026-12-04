import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useStateTransition } from 'usestatetransition';
import type { StateTransitionFlow } from 'usestatetransition';
import './style.css';

type Door = 'open' | 'closed' | 'locked';

const CODE = '1234';
const DOOR_STATES: Door[] = ['open', 'closed', 'locked'];
const ACTIONS: { label: string; to: Door }[] = [
  { label: 'Open', to: 'open' },
  { label: 'Close', to: 'closed' },
  { label: 'Lock', to: 'locked' }
];

function DoorDemo() {
  const [code, setCode] = useState('');
  const [hint, setHint] = useState<string>();
  const [history, setHistory] = useState<Door[]>([]);

  const flows = useMemo<StateTransitionFlow<Door>[]>(
    () => [
      { from: 'closed', to: ['open', 'locked'] },
      { from: 'open', to: 'closed' },
      {
        from: 'locked',
        to: 'closed',
        on: (to, setState, data) => {
          if (data === CODE) {
            setHint(undefined);
            setState(to);
          } else {
            setHint('The guard refused: wrong code. The door stays locked.');
          }
        }
      }
    ],
    []
  );

  const { state, dispatch, error } = useStateTransition<Door>({ initial: 'closed', flows });

  useEffect(() => {
    // Strict Mode runs effects twice in development; skip repeats.
    setHistory((previous) => (previous[previous.length - 1] === state ? previous : [...previous, state].slice(-8)));
  }, [state]);

  const request = (to: Door, data?: unknown) => {
    setHint(undefined);
    dispatch(to, data);
  };

  return (
    <div className="door">
      <div className="door-state" aria-live="polite">
        <span className={`door-icon door-${state}`} aria-hidden="true" />
        <p>
          The door is <strong>{state}</strong>.
        </p>
      </div>

      <div className="door-actions">
        {ACTIONS.map(({ label, to }) => (
          <button key={to} type="button" onClick={() => request(to)}>
            {label}
          </button>
        ))}
      </div>

      <form
        className="door-unlock"
        onSubmit={(event) => {
          event.preventDefault();
          request('closed', code);
        }}
      >
        <label htmlFor="door-code">Code</label>
        <input
          id="door-code"
          inputMode="numeric"
          autoComplete="off"
          value={code}
          placeholder={CODE}
          onChange={(event) => setCode(event.target.value)}
        />
        <button type="submit">Unlock</button>
      </form>

      <div className="door-messages" aria-live="polite">
        {error && <p className="door-error">error: {error.message}</p>}
        {hint && <p className="door-hint">{hint}</p>}
      </div>

      <table className="door-flows">
        <caption>Allowed transitions. Rows that start from the current state are highlighted.</caption>
        <thead>
          <tr>
            <th>From</th>
            <th>To</th>
            <th>Guard</th>
          </tr>
        </thead>
        <tbody>
          {DOOR_STATES.flatMap((from) =>
            flows
              .filter((flow) => ([] as Door[]).concat(flow.from).includes(from))
              .map((flow) => (
                <tr key={`${from}-${String(flow.to)}`} className={from === state ? 'active' : undefined}>
                  <td>{from}</td>
                  <td>{([] as Door[]).concat(flow.to).join(', ')}</td>
                  <td>{flow.on ? 'needs the code' : 'none'}</td>
                </tr>
              ))
          )}
        </tbody>
      </table>

      <p className="door-history">
        <span>History:</span> {history.join(' → ')}
      </p>
    </div>
  );
}

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <React.StrictMode>
      <DoorDemo />
    </React.StrictMode>
  );
}
