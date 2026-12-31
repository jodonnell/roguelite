# Huffkin and Dame Treble have thought about it

Once a family has beaten the pair twice, every second time or so they come with an idea. It stays the same one until they
are beaten with it, then it is the other's turn. The first two fights are as before. With an idea the fight pays a quarter more.

- **The skipping rope.** "This time, you skip!" He carries a coil. Both go to the walls and turn a rope as long as the hall:
  gold as it goes up behind you, red as it comes down before you. Skip it three times, and it winds around the two and pulls
  them right before you, bound. Or jump on him while his hands are full: they quarrel. It trips you up once at most.
- **The umbrella.** "Make it rain, Dame! I brought this." Her notes rain on the whole hall. It is dry only under his umbrella,
  and he walks off with it: go along. Then he is out of breath right beside you. A note can still be hit back at her.
Each comes after two other attacks at the latest, and then in place of the chord. Neither can be left to bees or done from afar.

## How to see it

- `npm run film idea-rope idea-umbrella`, or the pictures and `both.mp4` in `docs/shots/again-duet/`.
- In the game: `/?debug`, and in the hall `organLoft` set the idea of the run to "rope" or "umbrella" (`run.idea`) as they begin.

## Measured with bots

- That never slip: all nine heroes win with both, unhurt but for the miller, who was hit once with the umbrella. One seed each at the end.
- That slip in 12 of 100 thoughts, 2 seeds each. Mean hits, and seconds, for no idea / rope / umbrella:
  war horse 1, 2, 1.5 (51, 58, 56 s); beekeeper 1, 1.5, 1 (44, 51, 39); angler 1, 1.5, 1 (62, 69, 61);
  magpie 1.5, 2.5, 1 (104, 90, 87); doorward 1, 2, 1.5 (108, 109, 85); grandmother 2, 2, 2 (106, 101, 149);
  bellguard 5.5, 5, 2 (222, 215, 152); foxglove 3.5, 5.5, 3 (254, -, 230); miller 7.5, 11.5, 3 (311, -, 167).
- With the rope, these clumsy bots lost both fights of the miller and one of two of the foxglove. Without an idea they lost none.

## Weak

- The rope is the harder one, and for the miller maybe too hard. Two seeds are few: play it with him first.
- The umbrella makes the fight of the miller and the bellguard shorter and easier, that of the grandmother longer (one of two: 168 s).
- The rope takes the war horse, the angler and the beekeeper about 7 seconds more.
- Under the umbrella the hero hides his face. I measured the sounds, but nobody has heard them. The rope's warning is rather like that of the toy ram.
- GitHub's tests were not waited for, as they were queued up. `npm run check` passed on the VM; the browser tests were not run.

## For AGENTS.md, and for joining

- "**An idea of a lord**, for a family that has beaten it twice: a word in the list in `src/sim/ideas.ts`, which the lord asks for
  with `thoughtIn(run, hall)`. What it says is in `src/draw/moments/lordSays.ts`. A test or a film sets it by `withIdea(run, idea)`."
- `claude/homeward` renames `gainedIn` to `learnedIn` in `legacy.ts`: keep its name, and my `beaten` next to `met`.

## All five lords, joined

- All five count, draw and pay in `ideas.ts` alone now: two ideas each, none before the second win, the same one until it is beaten.
- The Tollcrab still shouts its line and the Stenotaph writes his; the others' words are all in `lordSays.ts`. Looks are as they were.
- New films: `again-stop` and `again-stays`. The numbers of the bots in the five reports are from before this, and weren't measured again.
