> Historical lab notes for v54. See ../../README.md for current launch and tests.

# Developer guide • build 54

Run all commands from this directory. Use Node 22.12+ with npm. The normal game needs only production dependencies. `npm ci --omit=dev` installs the pinned versions. `npm start` serves the game on loopback. Open [the platformer](http://127.0.0.1:4219/?platformer=1). Browser storage is origin-specific. Changing ports creates a separate set of saves.

## Credentials and model selection

- **Bring a provider key** through [FreeLLMAPI](SETUP.md#optional-freellmapi-backup). The game speaks to its local OpenAI-compatible endpoint on port 3001. Put the upstream API key in the dashboard and the proxy client key in Vesper. A provider account has its own usage limits and charges.
- **Bring a subscription** by installing the [Codex CLI](https://developers.openai.com/codex/cli/) and running `codex login` with an eligible ChatGPT account. Confirm `codex login status` works in the same shell. Select **Use Codex for this tab** for the full writer. To permit automatic Codex fallback for local platformers, opt in during setup. The CLI runs in read-only ephemeral mode. Check the account and allowance before running the benchmark. An unrelated chat subscription isn't an API credential.
- **Local only** requires Ollama with [GPT-OSS 20B](https://ollama.com/library/gpt-oss:20b) on port 11434. Other modes have separate writers. The local Qwen option, classic board and classic crossing use `qwen3:0.6b` for model requests. The local-first pipeline applies to live platformer offers and revisions.
- **Speech** uses bundled clips, macOS Daniel or optional cloud synthesis through FreeLLMAPI. A chat provider alone doesn't guarantee a working speech model.

### Settings reference

Use environment variables or plain `NAME=value` lines in `~/.vesper/settings-v54.env` (your home directory). The setup assistant creates this file with owner-only permissions on Mac if you enable backups. It never replaces an existing file. Environment variables take precedence. Restart after edits.

| Variable | Meaning |
|---|---|
| FREELLMAPI_KEY | Proxy client or unified key. Unset disables automatic proxy use. |
| FREELLMAPI_KEY_FILE | Environment-only path to a file containing FREELLMAPI_KEY. Read if a key wasn't supplied another way. |
| VESPER_MODEL | Additional FreeLLMAPI model ID or routing profile such as auto:fast. Also used for the doctor probe. |
| VESPER_CODEX | Set to 1 for automatic last-resort Codex use. Defaults off. |
| VESPER_LOCAL_MS | Head start before an enabled backup may start. Default 1500, range 0–90000 ms. Local failures and a busy slot trigger earlier fallback. |
| VESPER_LOCAL_MODE | Default auto skips 20B below 24 GiB of installed RAM. Set off to skip loading or force to override the guard. Forcing it can cause severe swapping and stalls. |
| VESPER_LOCAL_ONLY | Set to 1 to suppress proxy and Codex writing and block the voice endpoint. Keep speech off. External writer buttons may still appear. |
| VAULT_PORT | Environment-only server port, default 4219. The benchmark expects 4219. |

Never commit the settings file. Use `npm run doctor` for inventory. `npm run doctor -- --probe` additionally sends a short request when the proxy is enabled. In a POSIX shell, `VESPER_LOCAL_ONLY=1 node benchmarks/probe-v54.mjs` tests a live local-only course independently of the running server.

## Routing and checks

The memory check uses installed RAM rather than current free memory. The local model uses low reasoning, JSON output, a 4096-token context and a ten-minute keep-alive. One local slot prevents simultaneous generations competing for memory. Configured backups can race a slow local request. A winning local or proxy draft must pass price checks, a sandbox replay and input probes. The router ranks six candidate models by latency and recent failures, uses catalog availability, respects 429 cooldowns and allows an additional configured model. If none of the default IDs is available it can use auto:fast. The fast proxy window is four seconds. The entire request can take up to 120 seconds per attempt. With no backup, local generation gets the full window.

The browser tests offers again before acceptance, including Codex drafts. The game runs generated code in the bundled QuickJS runtime inside a worker. Only the host settles gold. Treat this as a local prototype. Don't expose the server on a network or use private inputs. A route through the game cannot establish that every sentence of a wish is implemented.

## Reproduce

1. Run `npm test` for router and integration checks. No external accounts are needed.
2. Start the configured server with `npm start`. In a second terminal run `npm run benchmark`. This starts 20 fresh wishes, can send multiple requests per wish and consumes any configured provider allowances. The five four-prompt stories start 13 seconds apart. A local slot can be busy while another story is generating.
3. The first line gives a results folder. Set `DIR=artifacts/timing-v54-12345` in a POSIX shell, replacing the example with that folder. Run the following checks.
```sh
node benchmarks/check-v44.mjs "$DIR"
node benchmarks/branches-v48.mjs "$DIR"
node benchmarks/controls-v50.mjs "$DIR"
```
Check the pass count, any STOP lines, the control comparisons and the saved program itself. The scripts skip absent results. A clean exit alone isn't a score. Raw runs contain prompts, code and game state. Keep them out of shared archives.

## Code map

Start with src/server/server.js, src/lab/game-v54.js, src/server/lab/forge-v54.js and src/server/settings.js. Local requests live in src/server/writers/local.js. The code-writing instructions and compiler live in src/server/lab/sprint-v54.js. Routing lives in src/server/writers/router.js. Verification lives in src/server/lab/verify-v52.mjs, src/lab/pilot-v52.js and src/lab/proof-v44.js. Earlier suffixes identify unchanged dependencies included in the release. Only the recorded demo endpoints use the packaged JSON recordings.
