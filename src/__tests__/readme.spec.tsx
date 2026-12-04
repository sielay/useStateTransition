import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { useStateTransition } from '..';

// The example from README.md. Keep the two in step.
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

describe('README example', () => {
  it('opens, refuses to lock an open door, and unlocks with the code', async () => {
    const user = userEvent.setup();
    render(<DoorControls />);
    expect(screen.getByText('The door is closed.')).toBeInTheDocument();

    await user.click(screen.getByText('Open'));
    expect(screen.getByText('The door is open.')).toBeInTheDocument();

    await user.click(screen.getByText('Lock'));
    expect(screen.getByRole('alert')).toHaveTextContent('Undefined transition from open to locked');
    expect(screen.getByText('The door is open.')).toBeInTheDocument();

    await user.click(screen.getByText('Close'));
    await user.click(screen.getByText('Lock'));
    expect(screen.getByText('The door is locked.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    // A guard that sets nothing keeps the state.
    await user.click(screen.getByText('Close'));
    expect(screen.getByText('The door is locked.')).toBeInTheDocument();

    await user.click(screen.getByText('Unlock with 1234'));
    expect(screen.getByText('The door is closed.')).toBeInTheDocument();
  });
});
