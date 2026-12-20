# Worldforge developer guide

## How a wish becomes a game

```text
src/client/vault.js
  ├─ procedural wish → src/games/design.js → quests, arcade or tiles
  └─ live wish → src/server/server.js → src/server/writers/oracle.js
                                    ├─ local Ollama
                                    ├─ FreeLLMAPI router
                                    └─ optional Codex CLI
     validated blueprint → QuickJS → Three.js scene → win or retry
```

- **Chambers** use src/client/scene/temple.js, src/client/scene/world.js, src/client/scene/beasts.js and src/client/scene/skull.js. The gate mesh is included. Use scripts/blender/gate.py only in a fresh Blender workspace with an empty output directory.
- **Rules** live in src/games/design.js. A chain holds one to five blueprints. Export one through the game editor to see the full format. [Lodestone Bloom](../examples/lodestone-bloom.json) is an example.
- **Generated arcade games** use src/games/invention.js. The code receives persistent JSON state, keyboard and tap input, time and drawing commands. It runs at 30 simulation steps per game second. A live patch probes a copy of current state before installing the new code. A successful probe cannot guarantee semantic compatibility.
- **Sculpture puzzles** use src/games/ritual.js. A generated click sequence must solve the state machine. Rendering, visibility and difficulty still require human checks.
- **Writers** use src/server/settings.js and src/server/writers/router.js. The local attempt gets up to 4.2 seconds when a backup is configured. The FreeLLMAPI route has a 14.5 second budget. The enclosing invention request can last up to 120 seconds. These are limits, not measured response times.

## Local checks

From the project root, install the runtime libraries and run the tests.

```sh
npm ci --omit=dev
npm test
npm run doctor
npm start
```

With the server running, substitute the printed game port in the example below and use a second terminal to read writer availability. The response contains local status flags. A configured fallback may still require sign-in.

```sh
curl http://127.0.0.1:4219/status
```

To exercise real generation, use the [live writer walkthrough](FreeLLMAPI-v60.md). For manual regression checks, win a trial, inspect the relic in the treasury, then start a two-game chain. Verify the extra seconds on both clocks. Pause, press Space, resume, restart and try a live edit. On narrow screens check the touch controls and dialog scrolling.

The original lab and its benchmark are retained for comparison. The historic provider results in the legacy folder apply to that earlier build. Use [the current server](http://127.0.0.1:4219/?platformer=1) for the old lab.

## Sharing a change

Keep local settings, temporary logs and node_modules out of commits. Include the wish, controls, outcome, browser and build in bug reports. Check exported JSON for private text before posting it. Never post authorization headers or settings files.

## Writer configuration

The guided **npm run freellmapi** session checks the local model catalog, then uses FreeLLMAPI's auto:fast route for up to 60 seconds per invention, including at most one retry after a failed draft or unavailable route. The retry uses auto:smart without requiring JSON mode so other providers can participate. Vesper still parses and validates the returned JSON. An explicit model stays pinned. It bypasses local inference and Codex for this process. The 14.5-second routing budget above applies to the multi-writer path started with **npm start**. The older **npm run setup** wizard configures that separate path.

| Environment variable | Default and use |
| --- | --- |
| `FREELLMAPI_KEY` | The guided launcher prompts privately when unset. A value supplied by the shell skips the prompt. |
| `VESPER_MODEL` | Optional exact model ID. Overrides auto:fast in a guided session. |
| `VAULT_PORT` | 4219. The guided launcher tries ports through 4229 if busy, unless this variable pins a port. |
| `FREELLMAPI_PORT` | Router port on loopback. Guided launch checks 31415 and 3001, or accepts an explicit port via `npm run freellmapi -- 31416`. Other scripts default to 3001. |
| `VESPER_LOCAL_MODE` | With npm start, local inference is skipped below 24 GiB. Set off to disable it. |
| `VESPER_LOCAL_ONLY` | With npm start, set 1 to disable external writers. |
| `VESPER_CODEX` | With npm start, set 1 to enable fallback through a signed-in Codex CLI. |

Existing multi-writer settings live in `~/.vesper/settings-v54.env`. A guided launch explicitly selects external routing, even if the saved settings specify local-only mode. Use the offline file for play without network requests.

## Local API overview

The game binds to loopback. The browser reads **GET /status** for writer availability and sends a wish to **POST /invent** as JSON with text, optional previous blueprint in base and optional mode ritual. The server requires a matching browser Origin and application/json. A successful response contains a validated blueprint and writer name. A failed generation can return HTTP 200 with fallback set to true and a reason. The browser handles that as a failed draft.
