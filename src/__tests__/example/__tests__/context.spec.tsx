import { act, fireEvent, render, renderHook, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { EditorState } from '../types';
import { useEditor, EditorProvider, Editor } from '../context';

describe('context example', () => {
  it('it is a function', () => {
    expect(useEditor).toBeInstanceOf(Function);
    expect(EditorProvider).toBeInstanceOf(Function);
  });
  it('throws without a context', () => {
    // React logs the render error; keep the test output quiet.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => renderHook(useEditor)).toThrow('outside of its provider');
    consoleError.mockRestore();
  });
  it('start with a context', () => {
    const { result } = renderHook(useEditor, { wrapper: EditorProvider });
    expect(result.current.state).toEqual(EditorState.INIT);
  });
});

describe('Editor', () => {
  it('supports new content lifecycle', async () => {
    const screen = render(
      <EditorProvider scenario="new">
        <Editor />
      </EditorProvider>
    );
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

    // Saving resets `modified` and closes the editor in one render, so the
    // provider replaces the editor before `modified` reads 'false'.
    await waitFor(() => expect(queryByTestId('state')).not.toBeInTheDocument());
  });

  it('supports loaded content lifecycle', async () => {
    const screen = render(
      <EditorProvider scenario="load">
        <Editor />
      </EditorProvider>
    );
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
