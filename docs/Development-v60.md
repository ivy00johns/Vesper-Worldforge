# Worldforge developer guide

## How a wish becomes a game

```text
vault-v60.js
  ├─ procedural wish → design-v56.js → quests, arcade or tiles
  └─ live wish → server-v60.js → oracle-v60.js
                                    ├─ local Ollama
                                    ├─ FreeLLMAPI router
                                    └─ optional Codex CLI
     validated blueprint → QuickJS → Three.js scene → win or retry
```

- **Chambers** use temple-v57.js, world-v56.js, beasts-v55.js and skull-v2.js. The gate mesh is included. Use gate-v55.py only in a fresh Blender workspace with an empty output directory.
- **Rules** live in design-v56.js. A chain holds one to five blueprints. Export one through the game editor to see the full format. [Lodestone Bloom](../Lodestone-Bloom-v60.json) is an example.
- **Generated arcade games** use invention-v60.js. The code receives persistent JSON state, keyboard and tap input, time and drawing commands. It runs at 30 simulation steps per game second. A live patch probes a copy of current state before installing the new code. A successful probe cannot guarantee semantic compatibility.
- **Sculpture puzzles** use ritual-v55.js. A generated click sequence must solve the state machine. Rendering, visibility and difficulty still require human checks.
- **Writers** use settings-v54.js and router-v54.js. The local attempt gets up to 4.2 seconds when a backup is configured. The FreeLLMAPI route has a 14.5 second budget. The enclosing invention request can last up to 120 seconds. These are limits, not measured response times.

## Local checks

From the project root, install the runtime libraries and run the tests.

```sh
npm ci --omit=dev
npm test
npm run doctor
npm start
```

With the server running, use a second terminal to read writer availability. The response contains local status flags. A configured fallback may still require sign-in.

```sh
curl http://127.0.0.1:4219/status
```

To exercise real generation, use the [live writer walkthrough](FreeLLMAPI-v60.md). For manual regression checks, win a trial, inspect the relic in the treasury, then start a two-game chain. Verify the extra seconds on both clocks. Pause, press Space, resume, restart and try a live edit. On narrow screens check the touch controls and dialog scrolling.

The original lab and its benchmark are retained for comparison. The older port and historic provider results in the legacy folder apply to that earlier build. Use [the current server](http://127.0.0.1:4219/?platformer=1) for the old lab.

## Sharing a change

Keep local settings, temporary logs and node_modules out of commits. Include the wish, controls, outcome, browser and build in bug reports. Check exported JSON for private text before posting it. Never post authorization headers or settings files.
