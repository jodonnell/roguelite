# Part 3, Under the Roof

Only bots have played this: nobody has felt any of it. Four pictures and a clip: `docs/shots/part-3/`.

## What is different

- **Three pairs of foes do something together**, from the fourth heir on. Each can be dodged on foot, and a blow stops it.
  _The Hung Hat_: a Skylurk picks up a Hatboa's box, and the snake springs down at who stands below.
  _Mixed Doubles_: two Battledores play with one chick, low and high by turns, and the hero is the net.
  _The Fitting_: a Tapewyrm measures the floor, and the boot treads only on the marks. Cut the tape, and the boot falls.
- **The two weakest foes are mended.** The Hatboa harmed nobody who didn't jump over it: now it also springs at who stands on a ledge over it.
  The Skylurk hung out of reach: now it sags while it rests, so that a jump and a blow reach it.
- **Four halls have their doors at different heights**, so each is crossed and climbed, and not run through at the bottom.
  _The House in the Attic_ has solid floors, the stairs at the other end of each, and couples of foes. _Heavier Than She Looks_ has a
  linen press as high as a house, and the door is on top. _The Moth Who Waits_ lets one out half way up. _Uncle's Whale_ is left over its back.
- The three weakest rooms were the house, the ironing room and the lamps: ledges around a level way through, and the ironing room took bots 6 seconds.

## Numbers (18 runs each, so they may be off by 23 points; main changed meanwhile, so compare with main)

|              | young: at the lord / beat it / runner there | strong: the same |
| ------------ | ------------------------------------------- | ---------------- |
| at the start | 44% / 17% / 44%                             | 78% / 67% / 94%  |
| main now     | 39% / 17% / 72%                             | 78% / 67% / 100% |
| this branch  | 39% / 17% / 61%                             | 94% / 89% / 100% |

**Bots that only run still get to the lord**: the new doors make no difference that these numbers can show. Health lost in a room, by nine
bots each, before and now: ironing room 11 to 33, house 22 to 22, lamps 28 to 19, whale 39 to 30. Few fights, so only the first says much.

## Changes to what others share (most went in with the pairs, not as commits of their own)

`pairs/airMail.ts` (helpers moved to `hang.ts`), `draw/pairs.ts`, `draw/foes.ts`, `draw/effects/rooms.ts`, `src/sound/`, the lists of films and sounds.
`castle.test.ts` counts 80 families, and `ideas.test.ts` 16 seeds: both failed by chance. _The Sunken Kitchen_ (part 1) is close to being too rare.

## What is left

- Look whether the low floors of the house feel close or cramped. The train (`nurseryLine`) hardly hurts, `hungryLoft` is level from door to door.
- No new trap room, and only one new secret. _The Fitting_ needs much even floor, so it is rare.

## For AGENTS.md

- **A room:** put its doors at different heights, or it is run through. Tall rooms with few doors come up seldom: give them one more.
- **A pair of foes:** one file and one line in `src/sim/pairs/`, and `pairs.test.ts` plays it. Only the beat of the lead counts on.

## Solutions

Strike the small house in the big one's attic: both shake, and all foes that stand see stars, on every floor. Once the room is won, gold falls too, once.
