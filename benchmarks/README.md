# FreeLLMAPI platformer benchmark

**The five-second target remains open.** The final run passed 17 of 20 winning replays. Six passed in under five seconds, including one that needed a prior starting state. The median among the 17 successes was 6.581 seconds. One game passed without honoring its requested key.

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
