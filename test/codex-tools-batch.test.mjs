import test from 'node:test'
import assert from 'node:assert/strict'
import { AsyncLocalStorage } from 'node:async_hooks'
import { handleCodexServerRequest } from '../codex-tools.js'

function setup(execute) {
  const agent = { id: 'session', ctx: { tools: { selectExecutor() {}, execute } } }
  const adapter = {
    dshSessionForInteractionThread: () => agent.id,
    dshToolName: (_session, name) => name === 'plugin_manager' ? name : undefined,
    captureRequestOwnership: () => ({}), assertRequestOwnership() {}, signalForInteractionThread: () => undefined,
  }
  const responses = []
  const runtime = { respondDynamicTool: (...args) => responses.push(args), rejectRequest: (...args) => responses.push(['rejected', ...args]) }
  const request = { id: 'call-1', method: 'item/dynamicTool/call', params: { threadId: 'thread', namespace: 'dsh', name: 'plugin_manager', arguments: { action: 'list_bundles' } } }
  return { agent, adapter, responses, runtime, request }
}

test('dispatches a single current DSH batch and returns the tool result', async () => {
  const calls = []
  const t = setup(async input => {
    calls.push(input)
    return { results: [{ callId: input.calls[0].id, result: { isError: false, content: [{ type: 'text', text: 'approved result' }] } }] }
  })
  await handleCodexServerRequest({ agents: { get: () => t.agent } }, t)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].agent, t.agent)
  assert.deepEqual(calls[0].calls, [{ type: 'tool-call', id: 'codex:call-1', name: 'plugin_manager', arguments: '{"action":"list_bundles"}' }])
  assert.deepEqual(t.responses, [['call-1', true, 'approved result']])
})

test('does not retry a failed state-changing batch through the old API', async () => {
  let count = 0
  const t = setup(async () => { count++; throw new Error('executor failed') })
  t.request.params.arguments = { action: 'install_bundle', target: '/tmp/example' }
  await handleCodexServerRequest({ agents: { get: () => t.agent } }, t)
  assert.equal(count, 1)
  assert.deepEqual(t.responses, [['call-1', false, 'DSH tool request failed: executor failed']])
})

test('dispatches external model requests outside an inherited HMR transaction', async () => {
  const executing = new AsyncLocalStorage()
  const t = setup(async input => {
    assert.equal(executing.getStore(), undefined)
    return { results: [{ callId: input.calls[0].id, result: { content: [{ type: 'text', text: 'applied' }] } }] }
  })
  t.agent.ctx.get = name => name === 'hmr' ? { executing } : undefined
  await executing.run(true, () => handleCodexServerRequest({ agents: { get: () => t.agent } }, t))
  assert.deepEqual(t.responses, [['call-1', true, 'applied']])
})

test('current DSH activity results use the tool-role session format', async () => {
  const { activityToolResultMessage } = await import('../dsh-compat.mjs')
  const result = activityToolResultMessage({ ctx: { tools: { selectExecutor() {} } } }, 'call-42', 'result', false)
  assert.equal(result.role, 'tool')
  assert.equal(result.toolCallId, 'call-42')
  assert.deepEqual(result.content, [{ type: 'text', text: 'result' }])
})
