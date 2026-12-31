# Tidying up

Nothing that is seen, heard or felt has changed. Only files that no other branch was changing were touched.

## What there is

- **Pictures take their numbers from the rules.** Four traps (lens, rug, quarter hand, tolled floor) and two spells (Take It
  Back, Down to the Wick) had their sizes and times written down twice. Whoever changed one would have had a picture that lies
  about where it hurts.
- **Bristow's wares have names.** Rules and pictures were matched by their place in two lists. A ware without a picture is now
  refused by the types.
- **Beginning and ending softly** is `smooth` in `src/sim/smooth.ts`, and `clamp01` and `smooth` in `src/draw/between.ts`. They
  stood in twelve files.
- **Tests of traps** wait for a mood with `until` from their stage.
- **AGENTS.md** says how to add furniture, traps, spells, finds, champions, pairs, trinkets, folk and gear.

## How it was checked

- Eight runs of a bot, with all five heroes and six quirks, came out the same as on `main`, up to 90,000 steps each.
- 48 pictures of all ten traps, the two spells and Bristow are the same, pixel for pixel. Some of them:

![Traps, spells and Bristow, as before](../shots/tidy/unchanged.jpg)

- **For claude/ci:** at GitHub, `play.spec.ts` and `speed.spec.ts` often run out of time, and with them `sound.spec.ts` once.
  They do so on `heroes-b`, `secrets-2` and `joined` too, and passed here when run again. `play.spec.ts` needs 20 to 25 of its
  30 seconds there on a good day. On this machine all browser tests pass, and take as long as on `main`.

## What waits until its files are free

The first is worth the most.

1. **Four ways to take something up with the same key.** Weapons (`stands.ts`), spells (`lecterns.ts`), gear (`gear/ground.ts`)
   and folk (`folk/stepFolk.ts`) each ask all the others whether the key is meant for them, and cards (`finds/offers.ts`) keep a
   key of their own. A fifth would have to be told to each. One list of what is near, in order, would do. Needs `run.ts` and
   `stands.ts`.
2. `statsOf(heir, levels, weapon, worn)`: **claude/deeper puts something else in fourth place.** Whoever merges it has to
   see to that, as gear came in first. Naming them would end it.
3. One way to find a foe by its number: `foeOf`, `foeWith` and `foeById` are the same. Needs `spell.ts`, `tug.ts` and the
   drawing of the grandmother's yarn.
4. The spell Encore has its three times written twice. Needs `src/sim/spells/encore.ts`.
5. More of `clamp`, `smooth` and `middleOf`, in the files of foes, knacks, `castle.ts` and `moves.ts`.
6. Single foes named in shared code: the overdue in `src/draw/foes.ts`, the moonbob in `siege.ts`, the eiderdowager in
   `effects.ts`.
7. `play.ts`, `cues.ts`, `events.ts` and `hurt.ts` are changed by 11 to 15 branches each. The first two could be split by kind
   of event, as `src/draw/effects/` is.

## What a person should judge

Nothing in the game. Outside of my job I changed nothing, and there are no new sounds.
