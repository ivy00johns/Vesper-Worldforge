# Set up FreeLLMAPI for Vesper

Use this guide to ask Vesper for a game with new code. If you only want to play, open **Play offline.html** from the extracted [game ZIP](https://github.com/ivy00johns/Vesper-Worldforge/archive/refs/heads/main.zip). No account is required for that path.

## What you need

Use one computer for the game and FreeLLMAPI. Install [Node.js 22 or newer](https://nodejs.org/) with npm. Install one copy of FreeLLMAPI, then connect one working provider. Ollama, a Codex subscription, Blender and Git are optional. Providers set their own eligibility, quotas and prices. You can stop before adding billing information.

| Item | Where it belongs |
|---|---|
| Dashboard password, if requested | Local FreeLLMAPI dashboard |
| Provider API key from Groq or Google | Provider entry inside FreeLLMAPI |
| FreeLLMAPI unified key or client key | Vesper setup prompt |
| A wish | The World forge in the game |

Vesper sends the wish and possibly previous game code to the router. The router can forward them to external providers. Avoid personal data. The local game server also supports optional Codex fallback. Leave it off to test FreeLLMAPI alone.

## 1. Start the router

Choose **one** installation method. Keep it running while you play.

- **Mac** — Open [FreeLLMAPI releases](https://github.com/tashfeenahmed/freellmapi/releases/latest). Choose the macOS DMG for your processor. In About This Mac, an Apple M-series chip uses arm64 and Intel uses x64. Open the DMG, install the app and launch it. Look in the menu bar for the dashboard and unified key.
- **Windows** — Use the Microsoft Store link in the [official desktop instructions](https://github.com/tashfeenahmed/freellmapi#desktop-app). Start the app and open its tray menu.
- **Linux or Docker users** — Follow the [official installation guide](https://github.com/tashfeenahmed/freellmapi#quick-start). Keep the default local port 3001. For Docker, start Docker first. On first visit create the dashboard account. If the page requests a one-time setup code, run `docker compose logs freellmapi` from the router installation folder and read the startup message privately.

Open [the router dashboard](http://localhost:3001/) or use the desktop menu. If the page refuses the connection, fix that before continuing. The desktop app may sign you in automatically. Keep the router bound to your own computer.

## 2. Connect a provider

1. In FreeLLMAPI open **Keys**. Choose a provider you can use. For example, sign in to [Groq Console](https://console.groq.com/keys), create an API key for this computer and copy it. Another option is [Google AI Studio](https://aistudio.google.com/apikey).
2. Back on **Keys**, add the key to its matching provider, save and enable it. If your dashboard offers a connection test, run it. Check that at least one chat model is available to your account.
3. Copy the **unified API key** from the Keys header or desktop menu. If your version offers separate client keys, you can create one for Vesper and revoke it later. Vesper's setup accepts keys beginning with `freellmapi-` or `sk-cp-`. Never change a key prefix by hand.
4. Leave FreeLLMAPI open. You can add a second provider later and change the fallback order in the dashboard. Multiple attempts may consume more quota.

## 3. Connect the game

Extract the game ZIP. Open the folder containing **package.json** and **Play.command**. On Windows, right-click a blank area in that folder and choose **Open in Terminal**. On macOS, open Terminal, type `cd` followed by a space, drag the folder into Terminal and press Return. On Linux use your file manager's terminal action.

Run one line at a time.

```sh
node --version
npm ci --omit=dev
npm run setup
```

Check that the first line reports v22 or higher. An initial download of the game libraries is normal.

| Setup prompt | Answer for a router-only installation |
|---|---|
| Download GPT-OSS 20B, if offered | Press Enter to skip |
| Allow fallback through your local FreeLLMAPI server | Type **y**, then Return |
| Paste a FreeLLMAPI client key | Paste the unified or client key and press Return. The prompt hides your input. |
| Allow automatic last resort through Codex | Press Enter to skip |

Settings are saved in a plain-text file outside the game folder. The name still contains v54 in this release. Never upload it. Setup leaves any existing file unchanged.

## 4. Verify the connection

```sh
npm run doctor
npm run doctor -- --probe
```

Look for **FreeLLMAPI catalog reachable**. The probe sends a small provider request and should print **FreeLLMAPI returned a live answer**. An Ollama memory warning and disabled Codex are fine for this route. A listed catalog alone only checks that the router answered. If the probe fails, use the table below.

## 5. Generate your first game

Run `npm start` and leave the window open. Visit [Vesper on port 4219](http://127.0.0.1:4219/). The file you double-click for offline play cannot call the writer.

1. Open **World editor** and look for **FreeLLMAPI connected**. Close the editor and select the floating **World forge** crystal.
2. Try “Make a garden where a metal seed skates left and right. Space reverses gravity. Collect three sun drops in 40 seconds.”
3. Choose **Generate an arcade game · AI**. Review the writer name and controls, then select **Begin trial**. The procedural preview and saved games do not exercise the router.
4. During play choose **Rewrite**. Try “Give me a short dash after every gravity flip. Keep my score.” Generate the replacement and review it. Choose **Apply to current run** when available. If the preview is unsuitable, keep your current run.
5. Stop a terminal launch with Control-C. Next time, start FreeLLMAPI and run `npm start` in the game folder. Mac users can also use **Play.command**.

## Troubleshooting

| Symptom | Next check |
|---|---|
| npm cannot find package.json | Open Terminal inside the extracted folder containing that file. |
| npm is unknown | Install Node.js, close Terminal and open it again. In PowerShell try npm.cmd if scripts are restricted. |
| Setup says existing settings were left unchanged | Open the settings file described below. Update the existing entry, save, restart Vesper and run the probe. |
| Fallback off or unrecognized key | Use the router's unified key. Check for accidental spaces, a skipped prompt or local-only mode. |
| 401 or 403 | Copy a current router key. Check provider access and reauthorize the provider in its dashboard. |
| Catalog unreachable | Verify the router is running on 127.0.0.1 port 3001 with a working key. A remote router URL is unsupported here. |
| Catalog reachable but probe fails | Check the dashboard's request log, available models and provider quota. The default probe uses auto:fast. Try an exact model ID below. |
| 429 or a slow response | Wait for quota reset or enable another provider. A second attempt can consume quota. |
| No verified response | Try a shorter wish with explicit controls and a goal. A provider can answer with invalid game code. Check the router log before retrying. |
| AI buttons absent | Use the server URL and open World forge. Offline mode includes saved examples only. |
| Port 4219 already in use | Stop the previous terminal launch or use the existing game if it is yours. |

### Change settings or replace a leaked key

Revoke the old key in the system that issued it. Generate a replacement there. Use Finder's Go to Folder with `~/.vesper`, Windows Explorer with `%USERPROFILE%\.vesper`, or open the hidden .vesper folder in your home directory. Edit **settings-v54.env** with a plain-text editor. Keep one assignment per line, with no spaces around the equals sign. Replace the placeholder and keep the file private.

```dotenv
FREELLMAPI_KEY=PASTE_YOUR_ROUTER_KEY_HERE
VESPER_LOCAL_MODE=off
VESPER_CODEX=0
```

This configuration skips Ollama and Codex. Remove any `VESPER_LOCAL_ONLY=1` entry to allow external fallback. Shell environment variables take priority over the file. To test a specific model, add `VESPER_MODEL=` followed by an exact chat model ID from your router. This selects the probe model and adds it to the game's candidate list. The game may still route to another model. Restart after editing.

For the full router reference see [FreeLLMAPI upstream](https://github.com/tashfeenahmed/freellmapi). Return to the [game README](../README.md).
