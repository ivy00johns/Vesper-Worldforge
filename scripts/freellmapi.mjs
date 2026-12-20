import { connectRouter } from '../src/server/free-api.js'
// A session-only launcher. Keep other writers and persistent settings untouched.
import { createInterface } from 'node:readline/promises'
import { Writable } from 'node:stream'
import { existsSync } from 'node:fs'

async function readKey() {
  if (process.env.FREELLMAPI_KEY) return process.env.FREELLMAPI_KEY.trim()
  if (!process.stdin.isTTY) throw Error('Open a terminal or set FREELLMAPI_KEY.')
  console.log('In FreeLLMAPI, choose Keys → Unified API key → Copy.')
  console.log('Paste the key and press Enter. Input is hidden for this session.')
  const rl = createInterface({
    input: process.stdin, terminal: true, historySize: 0,
    output: new Writable({ write(_chunk, _encoding, done) { done() } })
  })
  try { return (await rl.question('')).trim() }
  finally { rl.close() }
}

async function start() {
  for (const id of ['three', 'lucide', '@fontsource/cinzel', '@fontsource/crimson-pro']) {
    if (!existsSync('node_modules/' + id + '/package.json')) throw Error('Run npm ci --omit=dev first.')
  }
  const key = await readKey()
  if (!/^(freellmapi-|sk-cp-)[\w.-]+$/.test(key)) {
    throw Error('Copy the unified key from FreeLLMAPI. Provider keys belong in its dashboard.')
  }
  const port = await connectRouter(key, process.argv[2])
  process.env.FREELLMAPI_PORT = port
  Object.assign(process.env, {
    FREELLMAPI_KEY: key, VESPER_ROUTER_SESSION: '1', VESPER_LOCAL_MODE: 'off', VESPER_LOCAL_ONLY: '0', VESPER_CODEX: '0'
  })
  console.log('FreeLLMAPI catalog connected on port '+port+'.')
  await import('../src/server/server.js')
}

start().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
