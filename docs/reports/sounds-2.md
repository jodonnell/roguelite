# Sounds, second round

All that the job named has a voice of its own now. No music was touched. Nothing is recorded: it is all made in `src/sound/`.

**To listen:** open `docs/sounds/sounds-2/index.html`. Each group has a page with a button for every sound.
**To look:** `docs/shots/sounds-2/` draws each sound as a pane of glass, low at the bottom and high at the top, and has a short fight.
I can't hear. I measured the sounds, drew them and compared them, so what they are like to an ear is yours to judge.

## What is new

- **Warnings.** Every foe, attack, trick and trap has its own, and it lasts about as long as the wind-up does. All are about equally
  loud. Foes that get ready for one thing after the other are heard each time, and so is a blow that is about to come back.
- **The hero is hurt.** All else makes way for a fifth of a second, even warnings and music. All nine cry about equally loud now:
  before, the bellguard was far louder than the rest.
- **A knack is ready again.** The same two notes for all heroes, a fifth apart, after a small sound of their own thing. Coming into a room
  is silent.
- **Heroes.** Swings, dashes and what each hits with: a needle, a millstone and an oar are told apart. The knacks have their sounds, and
  are softer than the cry of a hurt hero, but for the miller's boom, which is about as loud.
- **Furniture**, 170 sounds. **Folk**, a voice for each of the six. **Secrets**, always the same four notes first.
- **Gear and spells**, champions, the brush that sweeps, what is thrown, and what a great thing does to a foe under it.
- **Pages:** the three endings, the chronicle, the wardrobe, the castle of the day, and setting keys.
- What comes again and again is a little higher or lower each time.

## Measured

| What                                 | Before the last two rounds | Now                                   |
| ------------------------------------ | -------------------------- | ------------------------------------- |
| Loudest and softest cry of a hero    | 11 dB apart                | 2 dB apart                            |
| Twenty in one step, with music       | peak 0.92                  | peak 0.94, where 1 would clip; no mud |
| The two warnings that are most alike | 0.92, where 1 is the same  | 0.90                                  |

A hurt among six warnings is about 4 dB louder than those warnings alone are at that moment.

## The ten weakest things, twice

First: knacks louder than a hurt hero; cries that were not equally loud; a bellguard with plain thuds; the angler's "full", hardly heard;
the horse without a shoe, too soft; the sting, too soft; the miller's roll, too soft; the horse's skid and the witch's leap, too shrill;
blows that sounded the same for every hero; and the miller's boom, which the pages of sounds had left out.

Then: the hurt was covered by warnings after a moment; the biter was like the cannon's fuse; the biter was like the quills; the
candleback hissed; the desk bell was the doorstop; the urn was the chime; the stuck drawer was any drawer; the fuse, the magpie's dash and
the witch's withering were shrill.

## Still weak

- The biter, the candleback and the quills are all mostly hiss. They are told apart by their rhythm more than by their pitch.
- The four doors that hide something share one crack and one fall. That is on purpose: they are one kind of thing.
- What weapons do beyond a blow (charged, found, taken and so on) still has plain sounds. They weren't in the job.
- The clip is only for its sound. The machine it was made on is slow, so the picture jumps, and I changed the hero in the middle of a run:
  the sounds are the bellguard's, but the picture still shows the hero that the run began with.
- The browser tests ran at GitHub, not on this machine. With `CI=1` all unit tests take 6 to 7 minutes here.

## For whoever merges this

`test/tester/gates.test.ts` came in with the newest `main` and fails now and then, there as well as here. Nothing it looks for is wrong:
it takes 5 to 10 seconds of a processor, and 5 are allowed. It wants fewer rooms, or a line in `test/setup/longFiles.ts`. I left it
as it is, as it isn't about sound.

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
