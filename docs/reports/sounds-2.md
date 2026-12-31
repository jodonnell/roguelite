# Sounds, second round

All that had a plain sound has a voice of its own now. No music was touched. Nothing is recorded: it is all made in `src/sound/`.

**To listen:** open `docs/sounds/sounds-2/index.html`. Each group has a page with a button for every sound.
**To look:** `docs/shots/sounds-2/` draws each sound as a pane of glass, low at the bottom and high at the top, and has a short fight.
I can't hear. I measured the sounds, drew them and compared them, so what they are like to an ear is yours to judge.

## What is new

- **Warnings.** Every foe, attack, trick and trap has its own, and it lasts as long as the wind-up does. All are about equally loud.
  Three were never heard before: the hang of the air mail, the holding torch, and the backtalker, which now warns half a second ahead.
- **The hero is hurt.** All else makes way for a fifth of a second, even warnings and music. All nine cry about equally loud now:
  before, the bellguard was twice as loud as most.
- **A knack is ready again.** The same two notes for all heroes, a fifth apart, after a small sound of their own thing. Coming into a room
  is silent.
- **Heroes.** Swings, dashes and what each hits with. The old lady's needle, the millstone and the oar sound like what they are.
  All sounds of the magpie, miller, grandmother, witch and bellguard are there, and none is louder than a hurt hero.
- **Furniture**, 130 sounds. **Folk**, a voice for each of the six. **Secrets**, always the same four notes first.
- **Gear and spells**, champions, the brush that sweeps, what is thrown, and what a great thing does to a foe under it.
- **Pages:** the three endings, the chronicle, the wardrobe, the castle of the day, and setting keys.
- What comes again and again is a little higher or lower each time.

## Measured

| What                           | Before      | Now                                      |
| ------------------------------ | ----------- | ---------------------------------------- |
| Twenty in one step, over music | peak 0.92   | peak 0.94, where 1 would clip; no mud    |
| Hurt among six warnings        | not measured | 8 dB over the crowd as it begins        |
| Cries of the heroes            | 11 dB apart | 2 dB apart                               |
| The two most alike warnings    | 0.93        | 0.90, where 1 is the same                |

## The ten weakest things, twice

First: knacks louder than a hurt hero, the witch's and the fisher's "full" hardly heard, a sting nobody heard, a miller who rolled in
silence, shrill hisses (a foe that falls, the librarian, the porridge), a coin that was too shy, bells too loud, own weapons without
a sound of their own in a hit, a book of sounds that had missed the miller's boom, and the hat stack too.

Then: the hurt was covered by warnings after a moment, the biter was like the cannon's fuse and like the quills, the desk bell was
the doorstop, the supper bell was the chime and the urn, the stuck drawer was any drawer, and the candleback hissed.

## Still weak

- The biter, the candleback and the quills are all mostly hiss. They are told apart by their rhythm more than by their pitch.
- The four doors that hide something share one crack and one fall. That is on purpose: they are one kind of thing.
- In the clip, the machine it was made on is slow, so the picture jumps.

## To change in AGENTS.md

- `npm run sounds` measures all sounds without a speaker: `npm run sounds knacks folk` only those, `npm run sounds pages knacks` makes a
  page to listen to, and `npm run sounds crowd` plays twenty at once.
- `test/sound/ownSounds.test.ts` finds each word that the rules tell and nobody hears. Where its sound goes:
  - furniture: `src/sound/furniture/`, in the file of what it is like. A warning goes into `TELLS` in `fights.ts`.
  - folk: `folk.ts`. Secrets: `secrets.ts`. Gear: `gear.ts`. Spells: `spells.ts`. What is thrown: `shots.ts`.
  - tricks of champions and pairs: `foes/tricks.ts`. A hero's swing, dash and hit: `heroes/moves.ts`.
  - whether a knack is at hand: `readiness.ts`, and the thing that is heard with it in `heroes/ready.ts`.
- A foe's wind-up is played through `evened`, and `levels.ts` says how much each is turned up. A new one needs a line there.
- `materials.ts` has knocks, creaks, cloth, bubbles and coins. Take from there first, so that it stays one family.
- "It has a plain voice until it gets its own": a test now asks for its own warning at once.
