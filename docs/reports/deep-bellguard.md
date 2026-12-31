# The bellguard, played to the bottom

![The older sister, struck](../shots/deep-bellguard/sister.jpg)
![Butter above, the clapper below](../shots/deep-bellguard/butter-and-clapper.jpg)
![He bows to a room that he has won](../shots/deep-bellguard/bow.jpg)

Clips next to them: `all-three.mp4` and `bow.mp4`. I played him with scripted keys in the browser, and with bots. No person has
played this yet, and I played no whole run in the browser.

## The three weakest things about how he played, mended

1. **He could not save up.** His answer to a ring spent its light at once. Now the answer is as heavy, and the light stays for a toll.
2. **One slip took all of it.** A bell that is knocked over his eyes now costs one light, not all.
3. **The light ran out on the way to the next room.** It no longer fades while nobody is there to fight.

## Three finds that only he is offered

- **Hot Butter for the Rim:** ducking sends the bell racing through all foes, and burns them. Walls, doors and heavy foes turn it.
- **The Bell's Older Sister:** ducking puts a large bell before him. Hit it, and it rings on all around. It catches shots.
- **The Unhurried Clapper:** he stays in his bell and lets it be hit, up to three times. Let go, and all of it bursts out.

**His gesture:** he bows to a room that he has won, the bell drops over his eyes, and he shoves it up again.

**See it:** `OUT=<folder> npm run film -- bell-butter`, or `bell-sister`, `bell-clapper`, `bell-all`, `bell-bow`. In a run, any seed: be
the bellguard, and the finds turn up among the others.

## The five weakest things that I saw, and mended

The sister couldn't be seen until she was first struck; she stood hidden behind him; the butter was lost on dark floors; the racing
bell slid out of doors in the middle of a fight; the first bow looked like a fall.

## Balance, before and after (bots, few runs, so small differences are chance)

|                                | 0 gold    | 600 gold  | 1800 gold | ahead of bosses, 2000 gold | 10000 gold  |
| ------------------------------ | --------- | --------- | --------- | -------------------------- | ----------- |
| rooms cleared, or health ahead | 3.2 → 3.1 | 4.8 → 4.1 | 7.4 → 7.4 | -58% → -61%                | -26% → -27% |
| at the boss, or bosses won     | 21% → 14% | 43% → 50% | 71% → 64% | 5% → 8%                    | 33% → 25%   |

These are without his finds. What the finds are worth isn't measured: bots duck and let go, and don't plan. They also hardly save light.

## Still weak

- The clapper's glow could grow more clearly with each hit that it keeps, and his bow makes no sound.
- With all three finds, the butter carries him away from his sister, so he rarely gets to strike her.
- GitHub's queue was long, and another session asked not to wait for it: so all of `npm run check` was run on this VM instead.

## For AGENTS.md

A find with a `hero` is offered to that hero alone, and its rules may live in the knack (`src/sim/heroes/knacks/bell/`).
