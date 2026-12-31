# Quirks, the second five

| Quirk                | What it does                                                                                    | Kind                    |
| -------------------- | ----------------------------------------------------------------------------------------------- | ----------------------- |
| Has a Brass Band     | three mice march behind and play to steps, hits, wounds and wins; bored if nothing happens      | only for eyes and ears  |
| Birthday, Every Day  | all wear party hats, each foe leaves a present: gold, cake or a bang. Hit it, and it slides over | mixed                   |
| Walks Like a Giant   | landings make foes near by hop and stun them; a stone then falls where the hero landed          | mixed                   |
| Never Quite Rinsed   | swings leave soap bubbles, and small shots get stuck inside                                     | good                    |
| Never Unpacked       | each wound bursts a suitcase: gold, cake, or socks over the foes' eyes                          | good, a tenth less health |

**See it:** `docs/shots/quirks-2/quirks-2.mp4` (18 s, no sound), `four.jpg`, `birthday.jpg`, `neverUnpacked.jpg`. Or open
`/?debug&seed=5` without a save, begin a run (bellguard, first room), and put this in the console:
`r = game.screen.run; game.screen.run = { ...r, heir: { ...r.heir, quirk: "brassBand" } }`.
The others are `birthday`, `giantSteps`, `neverRinsed` and `neverUnpacked`. It must be a new run object, as pictures are made once for each.
What a quirk changes in the stats doesn't come along this way. `npm run film quirk-birthday` films one in the hall of `bookStairs`.

**The five weakest things, mended:** party hats hid the warning over a foe (they slip aside in a wind-up now); a present slid past
foes (it stops at the first); bubbles were gray discs (they have leaded rims now, and are clear inside); the falling stone hung in
mid-air (it leaves a hole in the wall now); socks looked like straw hats, and the mice were too dark.

**What is weak**

- No person has heard the sounds. I only measured them: they are about as loud as those like them, and the bang is the loudest.
- The balance isn't measured. Birthday and Never Unpacked bring gold of their own, which may be too much or too little.
- Filmed only with the bellguard, in one room. Giant and Birthday may be too busy in small rooms, or with a crowd.
- The mice walk where the hero walked, also through the air after a jump. On ladders and slopes I didn't look.

**Tests:** after the merge with main, two of about 10,600 unit tests fail, both in `test/sim/quirks/castle/second.test.ts`, which I
left alone. Five more quirks give other pairs there, and none of the two has a new quirk. On main without my work the same heirs
do the same in the same castles: the beekeeper (`exaggerates`, `mightySneeze`) loses castles 1, 51 and 101, but wins 201. The foxglove
(`lateShadow`) loses 13 and 63 and wins 113, which takes 63 s of a processor, and 60 are allowed. Lines in `BEGINS_AT` would mend it:
4 for `exaggerates`, 2 for `lateShadow`. Before the merge all passed. So did the 17 browser tests, on this VM only with a
config of my own, as the pinned Playwright looks for a browser that isn't there.

**Shared files with new lines:** the index and event files of quirks, `odd.ts`, `carry.ts`, `tales.ts`, `almanac.ts`,
`oddities.ts`, `effects/quirks.ts`, `sound/quirks.ts`, `scripts/film/scenes.ts` (exports `inRoom`) and `PAYING` in
`test/tester/watch.ts`.

**For AGENTS.md:** "A quirk" should say what else it needs: its look in `src/draw/quirks/`, its state in `odd.ts`, events in
`quirks/events.ts` with a line in `effects/quirks.ts` and a sound in `sound/quirks.ts`, a line in `tales.ts`, `oddities.ts` and
`almanac.ts`, and `PAYING` if it brings gold. And: `npm run sounds` doesn't know quirks yet, as `book.ts` has no group for them.
