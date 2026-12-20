# Build your first game with FreeLLMAPI

**You don’t need to download a model.** FreeLLMAPI runs on your computer and sends your wish to an available chat provider. Vesper uses the response to build a playable game.

**Want to check the game before setting up accounts?** [Replay a real before-and-after rule change](#replay-the-saved-rule-change).

Already have a working FreeLLMAPI dashboard? [Jump to copying your key](#2-copy-the-key-vesper-needs).

> **Just want to play?** [Download the offline game](https://github.com/ivy00johns/Vesper-Worldforge/releases/download/v60/Play.offline.html) and open it in your browser. It includes the campaign and three saved AI creations. Use the steps below for new AI games.

## 1. Open FreeLLMAPI

Choose your computer below. Install **one** version and leave it running.

| Computer | Installation |
| --- | --- |
| Mac | Open [FreeLLMAPI releases](https://github.com/tashfeenahmed/freellmapi/releases/latest). Under **Assets**, download the DMG ending in **macos-arm64.dmg** for Apple silicon or **macos-x64.dmg** for Intel. Check **Apple menu → About This Mac** if unsure. Open the DMG, install the app and launch it. Use the menu bar icon to open the dashboard. |
| Windows | Install [FreeLLMAPI from the Microsoft Store](https://apps.microsoft.com/detail/9PBN6G8K2B7F). Start the app and open the dashboard from its tray icon. |
| Linux | Use the [official installation instructions](https://github.com/tashfeenahmed/freellmapi#quick-start). Keep the default port **3001**. |

On Mac or Windows, open the **dashboard inside the app**. If you only see a menu bar icon, reopen the app or choose the dashboard from its menu. Desktop normally uses port **31415**. For Docker, open [localhost:3001](http://localhost:3001/). If you see **Create your account**, create the login for this dashboard. The desktop app may take you straight in.

Look under **Models**. If you see **No-key providers are on**, try them first. You may be able to play without signing up with a provider. Availability and quotas vary. If you need to connect a provider, [follow the Groq example below](#add-a-provider-if-needed).

## 2. Copy the key Vesper needs

1. Click **Keys** in the top navigation.
2. Select **Unified API key** in the row below the page title.
3. Click **Copy** next to the masked key. Keep the dashboard open.

![FreeLLMAPI Keys page showing the Unified API key tab near the upper right and the Add key button to its left.](images/freellmapi-keys.png)

*The [FreeLLMAPI project screenshot](https://github.com/tashfeenahmed/freellmapi/blob/main/repo-assets/keys.png) shows the Providers tab selected. Select **Unified API key** to copy your key. Your provider list may differ. [Image license](../licenses/LICENSE-freellmapi-screenshot.txt).*

Even when a provider works without an account, Vesper still needs the **unified key** to talk to your router. Keep this key private. A provider key goes in FreeLLMAPI. Your dashboard password is only for signing in.

## 3. Install the game files

1. Install [Node.js 22 or newer](https://nodejs.org/). The installer includes npm, which installs the game libraries. Reopen your terminal after installation.
2. [Download the Vesper source ZIP](https://github.com/ivy00johns/Vesper-Worldforge/archive/refs/heads/main.zip). Extract it and open **Vesper-Worldforge-main**. You should see **package.json**, **README.md** and **Play.command** together.
3. Open a terminal **in that folder**.

   - **Mac** — Open Terminal. Type `cd` followed by a space, drag the extracted folder into Terminal, then press Return.
   - **Windows** — Right-click an empty area inside the extracted folder and choose **Open in Terminal**.
   - **Linux** — Right-click inside the folder and choose **Open in Terminal**.

4. Run this once per fresh copy of the game.

```sh
npm ci --omit=dev
```

When the command finishes, your terminal prompt returns. This installs the game’s graphics, fonts and icons.

## 4. Start Vesper

In the same terminal, run this command.

```sh
npm run freellmapi
```

When prompted, return to **Keys → Unified API key → Copy**. Paste into the terminal with **Command-V** on Mac or **Ctrl-Shift-V** in Windows Terminal and most Linux terminals. **The input stays blank while you paste.** Press Enter once.

Look for **Open Vesper at**. A typical desktop launch prints these lines.

```text
FreeLLMAPI catalog connected on port 31415.
Open Vesper at http://127.0.0.1:4219/
```

Keep both FreeLLMAPI and the terminal open. **Open the exact address printed in your terminal.** If 4219 was busy, Vesper tries the next available port through 4229. An old bookmark may open a different version of Vesper. Each port has its own browser save. The connection message means Vesper could read the catalog. The next step checks that a provider can write a game.

## 5. Make the garden

Click **World forge**, the blue crystal to the right of the skull. Paste this wish.

> Make a magnetic garden. Left and Right move a seed. Space flips gravity. Collect three sun drops in 40 seconds.

![The World forge dialog with the garden wish filled in. Generate an arcade game · AI is the third button below the wish.](images/world-forge.png)

Click **Generate an arcade game · AI**. **Build from mechanics** uses the built-in games instead. The AI can take up to a minute. Vesper selects models from your connected router. It can try up to six routes and run two at once. Each attempt can count toward provider limits, even if another model finishes first. If you want to use just one model, see [writer configuration](Development-v60.md#writer-configuration). **Cancel request** stops waiting and leaves your wish in place. Your wish and previous design may go to an external provider. Some [keyless providers](https://github.com/tashfeenahmed/freellmapi/blob/main/docs/en/providers/01-supported-platforms.md) log prompts and responses. Keep personal information out of them.

When you see the title, controls and goal, select **Begin trial**. In our test, the writer named this game *Magnetica*. Your version may differ.

Try **Rewrite** during play. Ask for “a short dash after every gravity flip, keeping my score.” Choose **Generate a replacement**, then review the new rules. Choose **Apply to current run** to try them without restarting, or **Keep current run** to decline.

## Next time

Press **Control-C** in the terminal to stop Vesper. The launcher keeps the pasted key in memory for that session. Next time, open FreeLLMAPI, run `npm run freellmapi` from the game folder and paste the key again. You can skip installation.

## Replay the saved rule change

A connected catalog can still leave you waiting if providers are busy. On a fresh Mac installation, keyless providers generated *Magnetic Bloom* and wrote its dash, then later requests timed out or returned incomplete code. If that happens, connect a provider below or try this saved example. It uses the real generated blueprints and makes no new model requests.

1. Open **Play offline.html** from the current source ZIP, or use the game link printed by the terminal. Click the sliders icon **World editor → Import a blueprint**.
2. In the ZIP’s **examples** folder, open [Magnetic-Bloom-original-v63.json](../examples/Magnetic-Bloom-original-v63.json) as text. Copy the entire file, including the square brackets. Paste it into the import box and select **Review → Begin trial**.
3. Move with Left and Right. Press Space to flip gravity. Watch the timer and select **Rewrite → Edit world blueprint** before time runs out.
4. Replace the text in the editor with the full contents of [Magnetic-Bloom-dash-v63.json](../examples/Magnetic-Bloom-dash-v63.json). Select **Check and preview → Apply to current run**. **Replace this run** starts over.
5. Hold Right briefly, then tap Space. The seed now gets a short horizontal burst as it flips. The original countdown and collection progress carry over. The files contain game rules, so the drop locations can differ each time.

## Add a provider if needed

If the first wish fails or you want to use your own allowance, one working provider is enough.

1. Sign in to [Groq Console](https://console.groq.com/keys). Create an API key for Vesper and copy it. Check the account’s usage limits and pricing before enabling billing.
2. In **FreeLLMAPI → Keys → Providers**, select **Add key**. Choose **Groq**, paste the Groq key and save. Check that the provider is enabled. Use **Check all** to check its status.
3. Retry the wish in Vesper. Keep using the same FreeLLMAPI unified key in the terminal.

You can also use [Google AI Studio](https://aistudio.google.com/apikey) with the corresponding provider in FreeLLMAPI. [FreeLLMAPI’s provider reference](https://github.com/tashfeenahmed/freellmapi/blob/main/docs/en/providers/01-supported-platforms.md) lists other options.

## If you get stuck

| What you see | What to do |
| --- | --- |
| npm unknown or command not found | Reopen Terminal after installing Node.js. On Windows, try `npm.cmd` in place of `npm`. |
| Cannot find package.json | Check step 3. Open the extracted folder containing that file before running npm. |
| Missing script freellmapi | Download the current **source ZIP** above. Earlier releases predate this command. |
| Could not reach FreeLLMAPI | Check **Keys → Unified API key → OpenAI base URL**. Vesper checks 31415 and 3001 automatically. If the URL shows a different port, for example 31416, run `npm run freellmapi -- 31416`. |
| Key rejected or HTTP 401/403 | Copy the current **Unified API key**. If you exposed it, regenerate it in FreeLLMAPI and reconnect your apps. |
| Port 4219 busy | Follow the new game address in the terminal. If you want to use a previous save, stop your old Vesper terminal with Control-C and relaunch on the original port. |
| No AI buttons | Open the server link from step 4, then click **World forge**. The offline HTML cannot reach the router. |
| Timeout, unreadable game data or failed play check | Look at FreeLLMAPI’s request log. A provider may be unavailable, slow or returning invalid game code. Try the short garden wish or connect a provider above. |
| HTTP 429 | Wait for quota to reset or use another provider. Repeated requests can consume more quota. |

[Back to Vesper](../README.md) · [Report a problem without sharing keys](https://github.com/ivy00johns/Vesper-Worldforge/issues)
