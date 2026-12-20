// Never send the router key to a redirected URL or a remote host.
export function endpoint(path, port = process.env.FREELLMAPI_PORT || '3001') {
  if (!/^\d{1,5}$/.test(port) || +port < 1 || +port > 65535) throw Error('Use a valid local FreeLLMAPI port.')
  return 'http://127.0.0.1:' + Number(port) + '/v1/' + path
}

export async function connectRouter(key, port = process.env.FREELLMAPI_PORT) {
  const ports = port ? [port] : ['31415','3001']
  let rejected = false
  for (const candidate of ports) {
    const url = endpoint('models',candidate)
    const get = headers => fetch(url, { headers, redirect:'error', signal:AbortSignal.timeout(6000) }).catch(() => null)
    // On a shared development machine another application may own a default port.
    if (!port) {
      const probe = await get({})
      if (probe?.status !== 401 || (await probe.json().catch(() => null))?.error?.type !== 'authentication_error') continue
    }
    const response = await get({Authorization:'Bearer '+key})
    if (!response) continue
    if ([401,403].includes(response.status)) { rejected = true; continue }
    if (!response.ok) throw Error('FreeLLMAPI returned HTTP '+response.status+'. Check the dashboard.')
    const catalog = await response.json().catch(() => null)
    if (!Array.isArray(catalog?.data) || !catalog.data.length) throw Error('No models listed. Enable a chat provider in FreeLLMAPI.')
    return candidate
  }
  if (rejected) throw Error('Key rejected. Copy the current unified key and try again.')
  throw Error('Could not reach FreeLLMAPI on '+ports.join(' or ')+'. Check Keys → Unified API key → OpenAI base URL. For another port run npm run freellmapi -- PORT using that number.')
}
