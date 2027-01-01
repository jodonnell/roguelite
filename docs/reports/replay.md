# Replays

Each run is written down as it is played, and can be played again exactly, read and filmed.

- **What is written:** all that `startRun` was given, the keys and the side of the aim for each step, the help in the settings, pauses, the pages before and after with what was chosen and bought, the commit, and a checksum every 5 seconds. Names of heirs are the game's own; nothing is in it about the browser or the person.
- **How large:** about 9 kB for 2:37, so some 70 kB for 20 minutes. A checksum takes 0.2 ms.
- **Where it goes:** the last 30 runs stay in the browser. With `npm run dev` each also lands in `replays/`, by itself. The built game sends nothing; "Save my last runs" in the settings downloads one file ([picture](../shots/replay/settings.jpg)).
- **How to read it:** `npm run replay` lists the runs in `replays/`. `npm run replay <file> [run]` tells what happened and ends with up to ten moments worth a look. Add `film <from> <to>` or `picture <step>` to see one. If the rules have changed since, it says so, and which commit to check out. If it goes astray, it says from which step.

**Tried:** two runs in a browser, by a bot and by keys and mouse, came through the folder and through the downloaded file, and played again without going astray. I read the texts as a stranger, and added who got up again and why, prices, and pauses in their place. Short runs give fewer than ten moments. Nobody has played a long run by hand yet, so what counts as "lost" or "unfair" is my guess: the numbers are at the top of `scripts/replay/ways.ts` and `fights.ts`.

**Mended on the way:** the bot that looks ahead shared the great doors with the real run, and turned their clock. Numbers of `npm run balance` and `judge` may shift a little. "heroHurt" now says who did it (`by`) and with which shot.

**Not in it:** what somebody changes by hand in the console as `game`, and `?debug&bed`. Such a run goes astray, and says so.

## The other branches

- **claude/go-on** clashes in `main.ts`, `game.ts` and `vite.config.ts`; keep both sides. A run that was kept is written down whole, as a piece of its own (about 100 kB more), and the text says that it goes on. A test plays such a run; the two branches together aren't tested.
- **claude/lucky-one, claude/boss-memory** don't clash, and what they add to the start of a run comes along by itself. I didn't see all tests of them joined with this.

## For AGENTS.md

- Under "Working here": "`npm run replay` tells what happened in the runs that I played, which are in `replays/`. Read them before you judge how the game plays."
- Under "Code": "Whatever reaches the rules from outside between two steps, beside the keys, goes through `src/session/replay/recorder.ts`, or replays go astray. What is added to `startRun` comes along by itself, if it is plain data."
- Under "Something that happens": "Give it a line in `scripts/replay/things.ts`, if somebody who wasn't there should know of it."
