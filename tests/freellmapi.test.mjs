import test from 'node:test'
import assert from 'node:assert/strict'
import {examples} from '../src/games/examples.js'

test('guided sessions delegate model selection to the router', async t => {
  Object.assign(process.env, {
    VESPER_ROUTER_SESSION:'1', VESPER_MODEL:'', VESPER_LOCAL_MODE:'off',
    VESPER_LOCAL_ONLY:'0', VESPER_CODEX:'0', FREELLMAPI_KEY:'test'
  })
  const {invent} = await import('../src/server/writers/oracle.js')
  const models = []
  const proposal = examples.find(game => game.kind === 'custom')
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'http://127.0.0.1:3001/v1/chat/completions')
    models.push(JSON.parse(options.body).model)
    return Response.json({model:'selected-by-router',choices:[{message:{content:JSON.stringify(proposal)}}]})
  })
  const wish = () => invent({text:'Build an arcade game'}, new AbortController().signal)
  assert.equal((await wish()).writer, 'selected-by-router')
  process.env.VESPER_MODEL = 'explicit-choice'
  await wish()
  assert.deepEqual(models, ['auto:fast','explicit-choice'])
})
