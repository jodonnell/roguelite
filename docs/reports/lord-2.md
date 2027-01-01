# The Insomniarch, a lord that goes by what he hears

The first king of the castle. Three hundred years ago he asked for a little quiet, and hasn't slept since. He sees nothing and hears all.
He is the second lord of The Quiet Floor: once Huffkin and Treble are beaten, the seed says which waits there.
Why he is as he is: `docs/design/lord-2.md`. Pictures and a clip: `docs/shots/lord-2/`. **Nobody has felt this:** only bots played him, and nobody has listened to him.

**How it plays.** He strikes where it was loud last, so be loud and step aside. If it is quiet, he bends down to listen: hold still until the horn is
beside you, then strike into it. Later he counts sheep, which leap over whoever holds still, and throws alarm clocks, which can be hit back.
Nothing breaks at the end. He goes to the bed that nobody has slept in, and snores.

**Measured** in 81 fights of middling bots: 36 seconds, 54% won, and each of the nine heroes wins (22 to 89%). Shut for 2.3 seconds at most, 2.9 without a blow.
Bots that only strike, or only bounce, win 4%. One that stays away wins nothing.

**Where he falls short**

- **Length differs by hero.** Bellguard 67 and grandmother 69 seconds are too long; warhorse 24, beekeeper and foxglove 27 are too short.
- **Waits over 3 seconds** for grandmother (4.8), bellguard (3.7) and foxglove (3.1). Magpie finds him shut for 3.4.
- **The judge's "far" bots win 57%,** as often as near ones. He comes to them, so they are seldom far, but the aim isn't met as it is written.
- **Sheep and clocks never hit a bot,** so nobody knows yet whether they are any danger.

**The five weakest things that I saw, and mended**

1. He burst like any other lord. Now he goes to bed.
2. He wavered as he bent down, and listened twice as long as meant.
3. His ear was hidden behind the hero. Now it stops right before one.
4. Sheep and clocks were too small to read. They are larger, and look like all that hurts.
5. Holding still for ever was safe. Now he sweeps the floor with his crook to make sure.

**Shared files.** Not each is a commit of its own, as you asked: most came with him in one. `test/bot/bot.ts` (bots know what noise costs, in `hush.ts`),
`foe.ts` (`vigil`), `draw/view.ts`, `draw/foes.ts`, `effects/falls.ts`, `moments/bossEnd.ts` (a quiet end), `antics.ts`, `look.ts`, `whatDidIt.ts`, and the lists.

**Left:** even out the heroes; a hand on the keys for the sheep and clocks; ears for his music ("oneNote", a piece there was) and warnings;
`npm run solid` and `npm run clear` for his room; new ideas for a second fight.

**For AGENTS.md** (I changed nothing there)

- "A second lord is a line in `others` in `src/sim/parts.ts`. It also needs a sign in `src/draw/lordDoors/signs.ts` and a line in `src/sound/music/lords.ts`."
- "`npm run judge <hall> plain heroes attacks 3` measures a lord in two to three minutes; `hands` plays those who know one trick."
