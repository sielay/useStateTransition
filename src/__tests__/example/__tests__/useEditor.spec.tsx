import { act, fireEvent, render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { Editor } from '../Editor';
import { EditorState } from '../types';
import { useEditor } from '../useEditor';

describe('useEditor example', () => {
  it('it is a function', () => {
    expect(useEditor).toBeInstanceOf(Function);
  });
});

describe('Editor', () => {
  it('supports new content lifecycle', async () => {
    const screen = render(<Editor scenario="new" />);
    const { queryByText, queryByTestId } = screen;
    const user = userEvent.setup();

    expect(queryByText('Invalid')).not.toBeInTheDocument();

    expect(queryByTestId('state')?.textContent).toEqual(EditorState.INIT);
    expect(queryByText('Load assets')).toBeInTheDocument();

    const loadAssets = queryByText('Load assets');
    if (loadAssets) await user.click(loadAssets);
    expect(queryByText('Fill with defaults')).toBeInTheDocument();
    expect(queryByTestId('state')?.textContent).toEqual(EditorState.NEW);

    const fillWithDefaults = queryByText('Fill with defaults');
    if (fillWithDefaults) await user.click(fillWithDefaults);
    expect(queryByText('Modify')).toBeInTheDocument();
    expect(queryByTestId('state')?.textContent).toEqual(EditorState.OPEN);

    const modify = queryByText('Modify');
    if (modify) await user.click(modify);
    const revert = queryByText('Revert');
    expect(revert).toBeInTheDocument();
    expect(queryByText('Save')).toBeInTheDocument();
    expect(queryByTestId('modified')?.textContent).toEqual('true');
    expect(queryByTestId('state')?.textContent).toEqual(EditorState.MODIFIED);

    if (revert) await user.click(revert);
    expect(revert).not.toBeInTheDocument();
    expect(queryByText('Modify')).toBeInTheDocument();
    expect(queryByTestId('state')?.textContent).toEqual(EditorState.OPEN);

    const modify2 = queryByText('Modify');
    if (modify2) await user.click(modify2);
    expect(queryByTestId('state')?.textContent).toEqual(EditorState.MODIFIED);

    // this should come from outside
    act(() => {
      fireEvent(window, new MessageEvent('message', { data: 'close' }));
    });
    expect(queryByText('Cancel')).toBeInTheDocument();
    expect(queryByTestId('modified')?.textContent).toEqual('true');
    expect(queryByText('Save')).toBeInTheDocument();
    expect(queryByTestId('state')?.textContent).toEqual(EditorState.CLOSE);

    const cancel = queryByText('Cancel');
    if (cancel) await user.click(cancel);
    expect(queryByText('Cancel')).not.toBeInTheDocument();
    expect(queryByText('Save')).toBeInTheDocument();
    expect(queryByTestId('state')?.textContent).toEqual(EditorState.MODIFIED);
    expect(queryByTestId('modified')?.textContent).toEqual('true');

    // this should come from outside
    act(() => {
      fireEvent(window, new MessageEvent('message', { data: 'close' }));
    });
    const save = queryByText('Save');
    if (save) await user.click(save);

    // The hook applies a transition in an effect, so the state can settle
    // one render after `modified`.
    await waitFor(() => {
      expect(queryByTestId('modified')?.textContent).toEqual('false');
      expect(queryByTestId('state')?.textContent).toEqual(EditorState.CLOSED);
    });
  });

  it('supports loaded content lifecycle', async () => {
    const screen = render(<Editor scenario="load" />);
    const { queryByText, queryByTestId } = screen;
    const user = userEvent.setup();

    expect(queryByText('Invalid')).not.toBeInTheDocument();

    expect(queryByTestId('state')?.textContent).toEqual(EditorState.INIT);
    expect(queryByText('Load assets')).toBeInTheDocument();

    const loadAssets = queryByText('Load assets');
    if (loadAssets) await user.click(loadAssets);
    expect(queryByText('Load from storage')).toBeInTheDocument();
    expect(queryByTestId('state')?.textContent).toEqual(EditorState.LOAD);

    const loadFromStorage = queryByText('Load from storage');
    if (loadFromStorage) await user.click(loadFromStorage);
    expect(queryByText('Modify')).toBeInTheDocument();
    expect(queryByTestId('state')?.textContent).toEqual(EditorState.OPEN);
  });
});
