# FreeLLMAPI platformer benchmark

## Live mechanic checks in v65

**The five-second target remains open.** The initial fresh run verified 15 of 20 prompts. Two finished in under five seconds and the median among passes was 12.519 seconds. Two prompts failed and three were blocked by a failed prerequisite. All 20 reached generation across sessions. A later equipment audit also exposed a false positive on prompt 3.

[Results by prompt and session](results-v65.csv) · [Run the live benchmark](../docs/Development-v60.md#measuring-automatic-routing) · [How comparisons work](../docs/Development-v60.md#what-a-mechanic-check-proves)

Each chain began with an empty game, using FreeLLMAPI on an existing configured Docker installation. No saved game, cached platformer or historical checkpoint supplied a solution or a starting position. The benchmark advanced through play before asking for each edit. Standalone reruns began at the first wish of a chain. Do not add their passes to the initial score.

- **Initial run** used a clean production install of the working build. The first course and the pinball game passed after a writer received failure feedback. The cup-shattering edit and the library course failed. Without a library course, prompts 14–16 could not run.
- **First rerun** used a fresh public download of c9c7b86, including the later linked-equipment check. The library chain passed all four prompts. The test designer chose surface creation for the base game. The edit separately proved a dive and rebound in 3.413 seconds. The earlier attempt had required a rebound on the base game. Different interpretations can change the result.
- **Second rerun** started the stamp chain from scratch on the public build. Its first course failed after five live proposals. The remaining three prompts were blocked. Provider timeouts, invalid designs and a missing hover effect appeared in the logs.

The timer includes retries, routing, server validation, independent playback and payout checks. Browser rendering is excluded. A pass means a pilot won, the selected comparisons passed and the run settled correctly. Some prompts have more requirements than the test designer selects. These are automated test results, not a manual quality score.

### Additional checks

- **3** passed the initial movement checks because the relic granted an unrelated bonus. Removing it did not change the requested Space ability. The subsequent four-way comparison rejected that generated game. The new check runs when the designer links equipment to a control. It passed the generated games from 11 and 19 when tested against Space.
- **9–10** maintained a height of 80 while moving horizontally. Releasing Space let the player fall. The negotiated kick changed the player's horizontal speed from 4 to 11 and added downward velocity.
- **20** supported the player at x=150 over a gap for the remainder of a 60-frame eclipse. At frame 61 the temporary surfaces disappeared and the player began to fall. A separate walking test found that the next raised platform still required a jump.

## Earlier v64 results

**The five-second target remains open.** The v64 final run passed 17 of 20 winning replays. Six passed in under five seconds, including one that needed a prior starting state. The median among the 17 successes was 6.581 seconds. One game passed without honoring its requested key.

[Per-prompt results](results-v64.csv) · [Original wishes](../src/lab/wishes-v34.js) · [Run the benchmark](../docs/Development-v60.md#measuring-automatic-routing)

| Fresh checkout | FreeLLMAPI setup | Replay passed | Passed under 5 s | Successful median |
| --- | --- | ---: | ---: | ---: |
| 353d714 | Desktop with keyless providers | 0/20 | 0/20 | — |
| d51ada7 | Existing configured Docker router | 13/20 | 6/20 | 5.197 s |
| e3b55f6 | Same Docker router, revised ranking | 17/20 | 6/20 | 6.581 s |

Each checkout used a clean production dependency install on the same Mac with Node 22. Local inference and Codex were disabled. The first two runs used two concurrent chains. The last used one at a time, as a single player would. Router configuration, provider load, quotas and concurrency varied. These numbers describe the sessions and cannot isolate the effect of a code change. The keyless run predates the final ranking changes.

## What counted

Each prompt went to the live platformer endpoint. Timing started before the HTTP request and ended after independent replay, movement, state and payout checks. It includes failover and validation. Browser rendering and the later control audit are excluded. No cached response or saved solution counted as a generated answer.

The suite consists of five four-prompt chains. Each creates a course, edits it at a moving checkpoint, starts another with an earned relic, and edits again. A failed prerequisite normally blocks dependent prompts. For these diagnostics we used the corresponding historical v54 request input to continue after failures. The CSV labels these rows **prior checkpoint** and labels their descendants **resumed chain**.

In the final run, 15 passes used uninterrupted fresh chains. Prompts 4 and 7 passed using historical inputs after 3 and 6 failed. Prompt 8 failed after 7. The last three chains completed uninterrupted. Eight winning replays demonstrated a movement difference when the equipped relic was removed.

## Quality findings

- **1** produced timed geysers. Space did nothing. **9** moved upward while Space was held but lacked a persistent ceiling to run along. Completing a course does not prove every requested detail works.
- **3, 6 and 8** exhausted their attempts or deadlines. Failures included invalid drawings, invalid offers, and pilots that could not finish.
- **12** switched routes after an HTTP 400. FreeLLMAPI returned qwen/qwen3.8-27b. The proposal took 1.914 seconds and replay brought the total to 2.763 seconds.
- **13 and 14** used persistent generated collision surfaces for the paper trampoline and added a downward dive. **16** generated temporary glass platforms and **20** created a timed shadow bridge.

The final two CSV columns compare player positions with Space or Down suppressed during the same movement sequence. A positive result proves a key affected movement in that test. A negative result can also mean the test missed a trigger. For example, the shadow bridge changes collision geometry and a player jumping over it may follow the same trajectory.
