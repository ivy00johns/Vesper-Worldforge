> Historical lab notes for v54. See ../../README.md for current launch and tests.

# A ten-minute playtest

You can do the first two checks with only Node.js and the game. Start with [the README](README.md). Record the build number **54** and the browser you used.

1. **Move around.** Open the [platformer](http://127.0.0.1:4219/?platformer=1), choose **Play a tested recording**, accept the deal, then jump and use Space. Can you identify the goal and the special move without reading the code?
2. **Try a checkpoint.** Reload the platformer and open **Platformer trials**. Pick a revision. Resume and try the special controls. These trials replay saved code. They should work even if no AI service is available.
3. **Invent a course.** With a [live writer](SETUP.md), ask for an unfamiliar setting, a power, the key that activates it and something you expect to see. Check the offer before signing. Use the power twice. Does it still work after waiting several seconds?
4. **Change one thing while playing.** Pause by typing a wish. Ask for an extra action while keeping the old one. Name a prize between 3 and 12 gold. Compare the new price, control hints and character position with the old ones. Try both moves.
5. **Check the next deal.** Finish the course. Note your gold and relic. Ask for a different world where the relic does something specific. Does the ability do what you requested? Does the new stake come out only once?

## Feedback template

- Computer, RAM, operating system and browser
- Recording or live writer, writer name and seconds shown
- Exact wish and any earlier wish it depends on
- What I pressed
- What I expected
- What happened
- Could I reproduce it?

The **Laws** panel shows generated code and routing details. Please review screenshots for personal information before sharing. Never send API keys or your settings file.
