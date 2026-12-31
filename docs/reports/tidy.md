# Tidying up

Round 2. **One thing plays differently:** an empty Soup Ladle is now light in a hero's own blows too. All else is the same.

## The one change to the game

`blowStats` was laid over its own result, and the second time the hero's blow undid what the weapon had made of it. What was laid
once is now left as it is, whoever asks again.

- **Soup Ladle:** the guard's third blow with an empty one takes 29 steps instead of 43. With a full one it still takes 43.
- **Draught Dachshund:** it had the same fault the other way round. A long one was no slower in such a blow, and now it is: with
  the longest, the guard's third blow takes 45 steps instead of 35. This wasn't asked for, but it is the same line.

To see it: the bellguard, three blows in a row. The kick of the warhorse and the blows of other heroes that have times of their own
change with these two weapons as well.

## What is simpler now

- **What the up key is for** is weighed in one place, `src/sim/atHand.ts`. Weapons, gear, spells, bundles, the seller and the folk
  asked each other before, in five files.
- **What foes do beside their attacks** is heard from their own files. `src/sound/antics.ts` is gone.
- **Sounds are split by kind of event**, in `src/sound/events/`, as the drawings are. `play.ts` has 80 lines instead of 650, and
  what is found out about a run is in `runCues.ts`, apart from the pages.
- **`foeWith`** finds a foe by its number. There were five of it, under three names.
- **`statsOf`** takes the weapon, what is worn and the deeds by name, and `freshStats(run)` makes them anew.
- **`clamp`, `smooth` and `middleOf`** are in `between.ts` and `body.ts`. There were fourteen copies of the last alone.
- **Eight sounds that were never heard** are gone: seven of weapons and a honk, each of which lay under another one.
- **Comments say "part"** where they mean one part of the castle.

In `parts.ts`, `way.ts`, `carry.ts`, `descent.ts`, `climb.ts` and `mettle.ts` I found nothing written twice, and no rule in the
drawing.

## How it was checked

- **60 runs of the tester's bots**, up to 2500 steps each, with all heroes and all five parts: the state at the end and every
  button are the same as on `main`. With the ladle's commit four of them differ, each of which began with a ladle or a dachshund.
  After it they stay the same again.
- **20,000 rooms with things strewn about at random:** the up key is for the same thing as before in each.
- **Every sound** is the same code as before, apart from the one line that looks up an antic.
- No pictures were compared this time: the drawings only got the same sums from another file.
- **All unit and browser tests pass**, here and at GitHub.
- **For claude/ci:** `test/sim/quirks/castle/third.test.ts` is close to its limit. One run at GitHub failed, as its beekeeper took 68
  seconds of a processor where 60 are allowed, and the next one passed. On `main` the file took between 40 and 69 seconds. The rules
  aren't slower than there: over twelve rounds of the same runs the two differ by 1.4 %, and one round from the next by far more.

## What waits

- `src/draw/castle.ts`, `src/draw/hud/finds.ts`, `src/draw/pages/passage.ts` and `src/sim/doors.ts` still have a `smooth` or a
  `clamp` of their own. I left them because of claude/homeward and claude/hunter.
- Single foes are named in shared code: the overdue in `src/draw/foes.ts`, the moonbob in `siege.ts`, the eiderdowager in
  `effects.ts`. Each is one line, so it isn't worth a rule of its own yet.
- The comment over `drawHalls` in `castle.ts` still says "a castle" for a part.

## What a person should judge

- **How the dachshund feels** at its longest in the guard's third blow. If that is too slow, its `recovery` in
  `src/sim/weapons/ways/dachshund.ts` is the number to lower.
- **Two things that look like mistakes in the rules**, which I left:
  - `ownStats` has what is worn and the deeds of the family in it, unless the hero holds a found weapon. So a knack gets weaker or
    stronger by taking one up, which its comment says it doesn't.
  - `compare` in `gear/compare.ts` leaves out the deeds, so a card may tell a gain a little too small.

## Wishes for AGENTS.md

- **Something that happens:** "give it a sound in the file of its kind in `src/sound/events/`" instead of "in
  `src/sound/play.ts`". And in "Code": "`events/` says how it sounds" instead of "`play.ts`".
- **A new thing for the up key** is a line in `src/sim/atHand.ts`.
- **A foe:** what it does beside its attacks is heard from `antics` in its voice.

## Round 1

Pictures of four traps and two spells take their numbers from the rules, Bristow's wares have names, and AGENTS.md says how to add
furniture, traps, spells, finds, champions, pairs, trinkets, folk and gear. 48 pictures were the same, pixel for pixel:

![Traps, spells and Bristow, as before](../shots/tidy/unchanged.jpg)
