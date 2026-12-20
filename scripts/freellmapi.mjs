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
  const response = await fetch('http://127.0.0.1:3001/v1/models', {
    headers: { Authorization: 'Bearer ' + key },
    redirect: 'error', signal: AbortSignal.timeout(6000)
  }).catch(() => null)
  if (!response) throw Error('Open FreeLLMAPI on this computer and check port 3001.')
  if ([401, 403].includes(response.status)) throw Error('Key rejected. Copy the current unified key and try again.')
  if (!response.ok) throw Error('The FreeLLMAPI catalog returned HTTP ' + response.status + '. Check the dashboard.')
  const catalog = await response.json().catch(() => null)
  if (!Array.isArray(catalog?.data) || !catalog.data.length) {
    throw Error('No models listed. Enable a chat provider in FreeLLMAPI.')
  }
  Object.assign(process.env, {
    FREELLMAPI_KEY: key, VESPER_ROUTER_SESSION: '1', VESPER_LOCAL_MODE: 'off', VESPER_LOCAL_ONLY: '0', VESPER_CODEX: '0'
  })
  console.log('FreeLLMAPI catalog connected. Open the game link below.')
  await import('../src/server/server.js')
}

start().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
