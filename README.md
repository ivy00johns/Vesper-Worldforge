# Vesper • The Unwritten Vault

Vesper is a floating skull who builds playable trials in a five-chamber Three.js dungeon. Ask for a game, play it, then negotiate the rules.

**[Download the game ZIP](https://github.com/ivy00johns/Vesper-Worldforge/archive/refs/heads/main.zip)** · **[Set up FreeLLMAPI step by step](docs/FreeLLMAPI-v60.md)** · **[Get help](https://github.com/ivy00johns/Vesper-Worldforge/issues)**

## Start offline

Unzip the folder. Double-click **Play offline.html** in a modern browser with WebGL 2. No install, account or key required. If the file opens in a preview, open it in a desktop browser instead.

Tap **Face the trial** to dig for a diamond. Use the distance clues after each dig. Win, visit the transformed guardian, then cross the gate. Drag to look around, walk with WASD or tap a floating label from across the court. Press Escape to pause or restart.

## Try a wish

Paste this into the wish box and press Enter.

> Snake 3 fruit in 40 seconds then falling blocks 2 lines in 60 seconds

On the first board, steer with arrows. On the second, rotate with Up and drop with Space. Watch the landing marks. **Rewrite** lets you change speed, remaining time, bonus time and left/right movement without starting over. The directional buttons and Action also work by touch.

Try **Browse games → Lodestone Bloom** for a game written by the live model. Hold Right and flip gravity with Space to catch the three drops. If you overshoot one, turn around. The other saved inventions are a submarine rescue and a garden puzzle. In the garden, watch the bee.

The five courts introduce excavation, a ring race, a maze chase, a double-jump course and a growing serpent. You can substitute a different trial. A chain awards its prize after the last game. New seals pay five gold and add two seconds each to future clocks. Repeats pay one gold. During play, open the purse to trade two gold for ten seconds. Progress stays in this browser. Offline files and the local server can have separate saves.

## How much can Vesper invent?

Offline wishes use **six procedural game families**, including falling blocks. Change the goal, time, color, speed, mirror or bonus and connect up to five with “then”. Check the preview. The parser may ignore a detail it doesn't understand. It cannot invent new code. The games have original worlds and characters.

The **World editor** lets you change the chamber seed, lighting tint and guardian. Use **Edit trial JSON** to export a list of games. To play a shared list, use **Import a blueprint**, paste the JSON and review it. Only load files from people you trust.

## Setup for live writing

**New to model providers?** Follow the [FreeLLMAPI guide](docs/FreeLLMAPI-v60.md) for downloads, a first provider, setup answers, a connection test and a first game. You can skip Ollama and Codex. The offline HTML always runs offline.

### Start the server

1. Install [Node.js](https://nodejs.org/) 22 or newer. Open Terminal in this unzipped folder. Run the following commands one at a time.

       npm ci --omit=dev
       npm run setup
       npm run doctor
       npm start

2. Pick one writer during setup. Skip the others with Enter. The first install requires internet. If a settings file already exists, setup leaves it alone. Restart the server after changing settings.
   - **Local** uses [Ollama](https://ollama.com/download) and gpt-oss:20b. Start Ollama before setup. The download is roughly 14 GB. Vesper skips this model below 24 GiB of memory. On a 16 GB Mac, use another option.
   - **FreeLLMAPI** needs a running [local router](https://github.com/tashfeenahmed/freellmapi#quick-start) on port 3001. Connect a provider in its dashboard, create a client key and paste that key into setup. Follow [the router walkthrough](docs/FreeLLMAPI-v60.md).
   - **Codex** uses an installed Codex CLI signed in with your own account. Run `codex login` first and opt in during setup. For a single session on macOS you can also use `VESPER_CODEX=1 npm start` instead of `npm start`.
3. Open [the local game](http://127.0.0.1:4219/). On subsequent Mac launches, **Play.command** also starts the server. Keep Terminal open. Control-C stops a terminal launch.
4. Check writer status in **World editor**. Tap **World forge** and describe the controls and objective. Choose **Generate an arcade game · AI** or **Sculpt a 3D puzzle · AI**. The normal wish box previews procedural matches first. Choose **Use the full wish with AI** to carry extra details into the forge.

External writers may receive your wish and prior game code and use your account allowance. Settings live in ~/.vesper/settings-v54.env outside the game. Keep them private. Never put secrets in wishes.

## Change a game while playing

In a generated arcade game, choose **Rewrite**, describe the new rule and generate a replacement. For example, ask for a limited dash that recharges on landing. Review the design, then **Apply to current run** to keep state and clock, or replace the run for a fresh start. You can also edit a single arcade blueprint by hand. Changes to a procedural game that need entirely new code and changes to a sculpture start another run.

Generated code runs in a bounded QuickJS environment. A trial run checks drawing commands and a puzzle must replay its solution. Live edits are probed on a copy before applying. Checks cannot guarantee a fair game, state compatibility, a visible solution or that every generated rule respects the clock. Generation can take tens of seconds. Use a saved invention if a writer fails.

## Tests and development

- Run `npm test` for the local tests. The full game server entry is src/server/server.js. The main scene is src/client/vault.js. The writer contracts are in src/server/writers/oracle.js.
- To build the standalone game, run `npm ci` including developer tools, then `npm run build`. Open `dist/Play offline.html`. The bundled gate needs no Blender install.
- [Original lab](http://127.0.0.1:4219/?platformer=1) includes earlier voice and platformer work. The new courts use text and sound effects. The docs/legacy folder, benchmarks/results-v54.csv and npm run benchmark describe the earlier platformer. They do not measure Worldforge.


## Known issues

- A reachable model catalog does not guarantee a valid game. Provider quotas, network timeouts and invalid code can interrupt a wish. A live Codex test took about 47 seconds.
- Generated mechanics may be impossible or conflict with a relic. Editing a game can change the meaning of saved state. Export the original blueprint before experimenting.
- If the page is blank, open it in a WebGL 2 browser outside the ZIP preview. Try the server version if local files are restricted. The game needs graphics acceleration.
- The local server is for your own machine. Keep credentials out of blueprints, screenshots, issue reports and commits.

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
