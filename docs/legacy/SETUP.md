> Historical lab notes for v54. See ../../README.md for current launch and tests.

# Set up live writing

Start with the [recorded game](README.md) so you know the browser and server work. The options below are independent. You can skip Ollama and use a configured backup on a small laptop.

## Local writer

**On a computer with less than 24 GB of RAM, use a recording or the backup option below.** The game skips the local model by default on these machines after a 16 GB M1 test caused heavy swapping and timed out. This is a conservative game setting, not an Ollama hardware requirement. 24 GB does not guarantee a fast result. Check available memory before loading.

1. Install and open [Ollama](https://ollama.com/download). Keep it running. On Linux start the Ollama service if your installer didn't already start it.
2. In the game folder, run `npm run setup`. Answer **y** to the download question. The [GPT-OSS 20B](https://ollama.com/library/gpt-oss:20b) download is about 14 GB. Allow extra disk space. A slow first start or memory pressure is possible on 16 GB computers.
3. For local generation alone, skip both backup questions. Run `npm run doctor`. Look for **Ollama lists gpt-oss:20b**. This checks registration. To check a real first answer, run `ollama run gpt-oss:20b "Say hello in one sentence"`.
4. Restart Vesper. Choose **Write a platformer** and **Write with local GPT-OSS 20B**. The game uses the explicit local tag. A cloud tag or a listing named latest alone doesn't count.

If you already use Terminal, `ollama pull gpt-oss:20b` does the same download. If the model can't load, close other memory-heavy applications, check `ollama ps` and try the one-sentence test again. A local model avoids provider quotas but still needs time to generate every line.

## Optional FreeLLMAPI backup

FreeLLMAPI is the local router referred to as AnyFreeLLM in discussions of this project. It connects Vesper to model providers. You only need **one** working provider to begin. You don't need to sign up for all of them.

1. Follow the [official FreeLLMAPI installation guide](https://github.com/tashfeenahmed/freellmapi#quick-start). Choose its desktop app where supported, or install [Docker Desktop](https://www.docker.com/products/docker-desktop/) and follow the project's Docker instructions. Use the default local port 3001. Keep the app or container running.
2. Visit [the local dashboard](http://localhost:3001). On first visit, create the dashboard login. This password unlocks your own dashboard. It isn't a provider key.
3. In **Keys**, connect a model provider. For example, sign into [Groq Console](https://console.groq.com/keys), create a key, copy it into Groq's entry in FreeLLMAPI and enable that provider. Alternatively create a [Google AI Studio key](https://aistudio.google.com/apikey) and add it to the Google provider. Availability, free quotas and eligibility vary. Check each provider's plan before enabling billing. You may also try a keyless provider if your dashboard offers one and it supports the requested model.
4. In FreeLLMAPI, create a separate **client key** for Vesper if available, or use the **unified API key** at the top of Keys. This is the only key Vesper needs. Keep the original provider key in the dashboard.
5. In the Vesper folder run `npm run setup`. Answer **y** to FreeLLMAPI and paste the client key when prompted. Nothing appears while you paste. Press Return. Skip Codex unless you specifically want it.
6. Run `npm run doctor -- --probe`. This sends a small test request. Look for **FreeLLMAPI returned a live answer**. Restart the game, choose **Write a platformer** and then **Write locally with backup** or **Use configured backup**.

The probe uses the router's fast profile unless you set a model. A short reply verifies the connection. It doesn't guarantee the account can deliver a full game. The developer guide explains how to target a different model.

## What leaves the computer?

The platformer tries local Ollama first. With backup enabled, an error, a busy local writer, or a 1.5-second head start can trigger an external request. The local draft can still win. FreeLLMAPI may contact more than one provider. Optional Codex fallback uses your own signed-in allowance. These services can receive the wish, prior design, play state, balance, relic, offer and repair context. Don't enter private material. Cloud voices are a separate choice and can send dialogue for speech. Leave voice off for an offline test.

## If something goes wrong

- **Terminal says command not found** — Install Node.js and reopen Terminal. For an Ollama error, open Ollama and verify `ollama list`.
- **Page won't open** — Keep the server running. Use the exact address in the README. If the port is busy, close the older Vesper server with Control-C in its own window.
- **No writer available** — Use **Play a tested recording instead**. Check `npm run doctor` and restart after setup.
- **HTTP 401 or 403** — Check the FreeLLMAPI client key and provider access. **429** means a provider has limited requests. The router tries other available writers. It cannot create additional quota.
- **Setup says existing settings were left unchanged** — On Mac, in Finder press Shift-Command-G and enter `~/.vesper`. Edit `settings-v54.env` as plain text using the [settings reference](DEVELOPERS.md). Restart Vesper. Don't share this file.
- **Stuck or rejected draft** — The sandbox checks winning inputs and relic effects. A rejected draft can take another attempt. Use Retry proposal, simplify the request, or try another writer.
