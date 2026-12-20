> Historical lab notes for v54. See ../../README.md for current launch and tests.

# Build 54 test results

**The five-second goal remains open.** All 20 platformer requests produced a winning replay, but only two finished in under five seconds. The earlier build 52 median was 16.21 seconds. This run was slower. Quotas and concurrent load vary between runs.

## Local attempt on an Apple M1 MacBook Air with 16 GiB

Ollama installed the explicit gpt-oss:20b tag, 20.9B parameters, MXFP4. An independent orchard course with external writers disabled returned no playable program before cancellation at 119.18 seconds. System swap usage reached roughly 16 GB and browser navigation timed out. The initial suite was stopped and Ollama unloaded the model.

Build 54 skips the 20B request below 24 GiB of installed RAM by default. That threshold is a precaution based on this test. No claim about throughput on larger machines has been verified. The full rerun used the backup path for every request. These times are not local-model speeds.

## Fresh 20-prompt rerun

| Group | Verified | Under 5 seconds | Median | Slowest |
|---|---:|---:|---:|---:|
| All | 20/20 | 2 | 17.47 s | 40.62 s |
| New courses | 10/10 | 1 | 20.19 s | 40.62 s |
| Mid-game edits | 10/10 | 1 | 14.01 s | 30.65 s |

FreeLLMAPI served GPT-OSS 120B for two winners in 2.029 and 2.188 seconds. The router logged 15 HTTP 429 responses. The signed-in Codex fallback supplied the remaining 18 winners. This test explicitly enabled both backups. A fresh install enables neither automatically.

Each story began with a new game, negotiated a revision after moving, carried gold and a relic to a new course, then negotiated again. Timing includes failed drafts, HTTP and the sandbox proof. It excludes the independent replay, browser painting, speech and human time. Two wishes needed a second attempt. The nearest-rank 95th percentile was 30.65 seconds.

## Quality

All 20 routes replayed successfully. All ten edits preserved existing checkpoint fields and changed movement in a winning or alternate control sequence. Removing the latest relic changed position in all ten eligible comparisons. The five explicitly requested payouts were honored. The host checked the purse and rejected a second settlement.

**These results don't guarantee exact wish fulfillment.** The whale geyser only triggered near the first platform. The hourglass course gave the relic a separate jet while leaving sand reversal available without it. Check both the original and revised controls during play. The [playtest guide](TESTING.md) explains what to try.

The [per-prompt CSV](results-v54.csv) contains prompts, timings, providers, route outcomes and audit details. See [reproduction steps](DEVELOPERS.md#reproduce). No cached game or prompt-specific answer was used in the live benchmark. The demo recordings are separate.

The recorded first course and keyboard movement were browser-tested before the memory guard was added. The final build was checked through its HTTP endpoints, automated tests and sandbox. The final Mac double-click launch, a fresh third-party account setup, and Windows and Linux desktop play remain unverified.
