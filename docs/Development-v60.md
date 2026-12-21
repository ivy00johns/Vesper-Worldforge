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
- **Writers** use src/server/settings.js and src/server/writers/router.js. The local attempt gets up to 4.2 seconds when a backup is configured. The multi-writer arcade route has a 14.5 second FreeLLMAPI budget. The enclosing invention request can last up to 120 seconds. These are limits, not measured response times.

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

The guided **npm run freellmapi** session bypasses local inference and Codex. World Forge allows up to 60 seconds for an invention. The lab platformer allows 24 seconds per FreeLLMAPI proposal after catalog discovery, including a parallel test-design request with a 12-second budget. A five-second response is a performance goal.

Vesper reads the catalog from the connected FreeLLMAPI instance. It skips unavailable and exhausted entries, checks support for structured output, and ranks routes by how long they took to return a validated draft. Arcade and platformer measurements are separate and reset on server restart. A new model gets a chance to compete as you play. The proxy's automatic routes are also eligible.

After 180 ms a second route can start. Rejections free a slot immediately. A stalled challenger can be replaced after eight seconds. Each routing task can try up to six routes with two in flight. A live platformer proposal can run two tasks at once, one for test design and one for generation. Both consume quota. A rate limit puts the route on cooldown. The first draft to pass the applicable checks wins. Other requests are canceled locally, though providers can still count usage. World Forge checks the script or puzzle. The platformer also requires a winning input replay and checks whether an equipped relic affects movement.

| Environment variable | Default and use |
| --- | --- |
| `FREELLMAPI_KEY` | The guided launcher prompts privately when unset. A value supplied by the shell skips the prompt. |
| `VESPER_MODEL` | Optional exact model ID. Pins one route and disables automatic model switching. |
| `VAULT_PORT` | 4219. The guided launcher tries ports through 4229 if busy, unless this variable pins a port. |
| `FREELLMAPI_PORT` | Router port on loopback. Guided launch checks 31415 and 3001, or accepts an explicit port via `npm run freellmapi -- 31416`. Other scripts default to 3001. |
| `VESPER_LOCAL_MODE` | With npm start, local inference is skipped below 24 GiB. Set off to disable it. |
| `VESPER_LOCAL_ONLY` | With npm start, set 1 to disable external writers. |
| `VESPER_CODEX` | With npm start, set 1 to enable fallback through a signed-in Codex CLI. |

Existing multi-writer settings live in `~/.vesper/settings-v54.env`. A guided launch explicitly selects external routing, even if the saved settings specify local-only mode. Use the offline file for play without network requests.

## Local API overview

The game binds to loopback. The browser reads **GET /status** for writer availability and sends a wish to **POST /invent** as JSON with text, optional previous blueprint in base and optional mode ritual. The server requires a matching browser Origin and application/json. A successful response contains a validated blueprint and writer name. A failed generation can return HTTP 200 with fallback set to true and a reason. The browser handles that as a failed draft.

## Measuring automatic routing

The [20-prompt report](../benchmarks/README.md) covers the real-time platformer. Each run spends provider quota. Start the game with `npm run freellmapi` and leave it running. In a second terminal in the repository, use the port printed at launch. For example, if the game is on port 4219, run the following on macOS or Linux.

```sh
VAULT_PORT=4219 node benchmarks/live-v65.mjs
```

On Windows PowerShell, set `$env:VAULT_PORT = "4219"` and then run `node benchmarks/live-v65.mjs`. The first output line gives the directory for this run. To compare movement with and without each control, supply that directory to `node benchmarks/controls-v64.mjs` as its only argument. This second check runs offline.

The live benchmark uses five independent chains, each with two courses and two edits. It refuses `VESPER_INPUTS` and never reads saved trials. It plays to a moving position in the current game, asks for a change, and checks the signed deal, pilot, current position, gold and relics. It allows up to five live requests per prompt with retries on missing proposals. A failed base course blocks dependent prompts. A rejected edit leaves the original course playable. Timing includes all attempts and an independent replay through settlement. A transient VM timeout on the independent replay gets one retry from the identical tick. Review artifacts before sharing them because they include prompts, generated code and game state.

### What a mechanic check proves

In the FreeLLMAPI platformer, a separate request reads the wish, prior theme for edits, and equipped relic. It proposes bounded comparisons without seeing the candidate code. The server uses only supported control and effect names. The model cannot supply executable assertions. A missing or invalid plan cannot award a pass.

A worker simulates input sequences in the bounded game VM. For each comparison it suppresses one input, removes equipment, or runs the previous program from the same live state. It records the scenario, frame, and values of x, y, horizontal velocity, vertical velocity and solid count on each side. An edit must also change movement or solid count versus the previous program. When the designer links a button to equipment, the worker also tests both button states without the relic. It rejects a button whose effect stays the same. A rejected draft can supply feedback to the next writer. Repeating the last failed request within two minutes reuses its test specification. This stores no playable game.

A win, a physics comparison and a faithful interpretation are different checks. The comparisons cover a limited range of motion and collision effects. They do not verify the artwork, every control, exact durations, the full meaning of the wish or whether a player will enjoy it. The proposal shows which comparisons actually ran. The offline recordings, World Forge arcade writer and local-only path do not use this independent designer.
