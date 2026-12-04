// Checks the packed build in a project that has only React and a renderer.
// CI runs it on Node.js 18 with React 17, 18, and 19.
const assert = require('node:assert/strict');
const React = require('react');
const TestRenderer = require('react-test-renderer');
const { useStateTransition } = require('usestatetransition');

const { act } = TestRenderer;
let api;

function Light() {
  api = useStateTransition({
    initial: 'off',
    flows: [
      { from: 'off', to: 'on' },
      { from: 'on', to: 'off' }
    ]
  });
  return null;
}

async function main() {
  // Lets React 18 and 19 know this is a test environment.
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  await act(async () => {
    TestRenderer.create(React.createElement(Light));
  });
  assert.equal(api.state, 'off');

  await act(async () => api.dispatch('on'));
  assert.equal(api.state, 'on');

  await act(async () => api.dispatch('broken'));
  assert.equal(api.state, 'on');
  assert.match(api.error.message, /Undefined transition from on to broken/);

  const esm = await import('usestatetransition');
  assert.equal(typeof esm.useStateTransition, 'function');

  console.log(`useStateTransition works with React ${React.version} on Node.js ${process.version}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
