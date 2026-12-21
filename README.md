# Vesper Worldforge

![JavaScript](https://img.shields.io/badge/JavaScript-ES_modules-efd365?logo=javascript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-r180-56d6cc?logo=threedotjs)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-43853d?logo=nodedotjs&logoColor=white)
![QuickJS](https://img.shields.io/badge/QuickJS-game_runtime-6656ad)
![Blender](https://img.shields.io/badge/Blender-3D_assets-e87d30?logo=blender&logoColor=white)
[![FreeLLMAPI](https://img.shields.io/badge/FreeLLMAPI-live_writer-167484)](docs/FreeLLMAPI-v60.md)

Ask a floating skull to build a game. Play it, pause halfway through, and negotiate a new rule. Your gold and relics follow you through five dungeon chambers.

**[Play offline · download one HTML file](https://github.com/ivy00johns/Vesper-Worldforge/releases/download/v60/Play.offline.html)** · **[Connect FreeLLMAPI](docs/FreeLLMAPI-v60.md)** · **[Download the source ZIP](https://github.com/ivy00johns/Vesper-Worldforge/archive/refs/heads/main.zip)**

![Vesper floats between the treasure chest and the glowing World forge crystal in the Sunken Court.](docs/images/sunken-court.png)

## Start playing

| I want to… | What I need | Where to start |
| --- | --- | --- |
| Play the campaign or try a saved AI game | A browser with WebGL 2 | Open the downloaded HTML file and select **Face the trial**. |
| Combine existing games | The same offline file | Type a wish into the box below Vesper. |
| Have Vesper write new game code | Node.js 22+, FreeLLMAPI and a working chat provider | [Follow the illustrated setup guide](docs/FreeLLMAPI-v60.md). No model download required. |

### Try a wish offline

> Snake with 3 fruit in 40 seconds then falling blocks with 2 lines in 60 seconds

Use the arrows to steer the serpent. On the second board, press **Up** to rotate and **Space** to drop. Select **Rewrite** to change speed, time or controls while keeping the board. **Esc** pauses.

Offline wishes combine up to five trials from six game types. Try digging, flying through rings, escaping a maze, jumping between platforms, feeding a serpent or clearing rows. For a game previously written by AI, click the dice beside the wish box and choose **Lodestone Bloom**. Press **Space** to flip gravity.

Win a trial to open the gate. Each new seal earns five gold and adds two seconds to future trials. Spend two gold in the treasury for ten more seconds. Progress stays in your browser and can differ between the file and the server.

## Set up live games with FreeLLMAPI

Already have FreeLLMAPI running? Download and extract the **source ZIP** above. Open a terminal in the folder containing `package.json`. Install [Node.js 22 or newer](https://nodejs.org/) if needed.

```sh
npm ci --omit=dev
npm run freellmapi
```

In FreeLLMAPI, go to **Keys → Unified API key → Copy**. Paste it into the hidden prompt and press Enter. Open the address printed after **Open Vesper at**, click **World forge**, describe a game and choose **Generate an arcade game · AI**. Keep the terminal open while playing.

**[First time? See the screenshots, account instructions and troubleshooting steps.](docs/FreeLLMAPI-v60.md)**

### Change a game mid-run

**[Replay an actual AI rewrite without a provider](docs/FreeLLMAPI-v60.md#replay-the-saved-rule-change)** using the two saved blueprints in the source ZIP.

In a generated arcade game, open **Rewrite** and ask for a change such as “Give me a dash after every gravity flip. Keep my score.” Generate the replacement, read the proposal and select **Apply to current run** when available. If you prefer the old rules, keep the current run. New sculpture puzzles and conversions from built-in games start fresh.

### Try a platformer with mechanic checks

Start the FreeLLMAPI session above. Append `?platformer=1` to the game address, for example [the platformer lab on port 4219](http://127.0.0.1:4219/?platformer=1). Use the port printed in your terminal.

Describe your course, select **Write a platformer**, then **Use configured backup**. Vesper asks for a game and a separate test plan. The proposal lists the physical effects observed during simulated play. A failed draft can go back to a writer for repair. This may take multiple requests and consume extra provider quota.

Try an edit while moving. Keep an eye on which keys the proposal tested. A winning replay can still miss part of a wish. [See the benchmark and limitations](benchmarks/README.md).

## Development

The client renders Three.js scenes. A Node.js server sends wishes to the writer. QuickJS runs generated rules in a bounded environment. Blender was used to make the gate. Players need no 3D tools.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install runtime and development packages. |
| `npm test` | Check game rules, routing, imports and repository layout. |
| `npm run build` | Produce `dist/Play offline.html` for offline distribution. |
| `npm start` | Start the server using existing developer settings. |

See [architecture, environment variables and local endpoints](docs/Development-v60.md). The local server is intended for one computer. Share the offline file for a standalone demo.

## Known issues

- The offline file cannot contact a writer. Open the server link to see AI buttons.
- Vesper tries available FreeLLMAPI routes and favors models that returned playable drafts quickly. It may send the same request to multiple providers. [See the 20-prompt results and limitations](benchmarks/README.md).
- A router can list models even when a provider is over quota. A generated game may fail validation or be impossible to finish. Save your favorite design through **Edit blueprint → Export JSON** before experimenting.
- External providers can receive wishes and prior game code. Keep private information out of wishes and issue reports.

## Repository guide

| Folder | Contents |
| --- | --- |
| [src/client](src/client) | Current game interface and Three.js environments |
| [src/games](src/games) | Trial mechanics, wish parser and saved games |
| [src/runtime](src/runtime) | QuickJS simulation and shared game state |
| [src/server](src/server) | Local HTTP server, AI writers and model routing |
| [src/lab](src/lab) | Original platformer and its browser workers |
| [assets](assets) and [examples](examples) | Models, audio, recordings and shareable blueprints |
| [scripts](scripts) | Setup, diagnostics, offline build and Blender tools |
| [tests](tests) and [benchmarks](benchmarks) | Automated checks and performance measurements |

## Documentation map

- [FreeLLMAPI installation and troubleshooting](docs/FreeLLMAPI-v60.md)
- [Game architecture and developer checks](docs/Development-v60.md)
- [Release notes](CHANGELOG.md)
- [Historical platformer notes](docs/legacy/README.md)
