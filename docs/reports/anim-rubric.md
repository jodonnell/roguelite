# Rubric, as the star of a film

Strips: [before](../shots/anim-rubric/before.jpg) and [now](../shots/anim-rubric/now.jpg). To film it: `npm run film rubric`.

**What it does now**

1. It is one piece of thick rubber that really bends. It walks like a caterpillar: back end up, then the front goes on.
2. Alone, it scrubs at a speck, blows the crumbs away, taps a foot, or stretches.
3. It notices a player: stiff as a board, eyes wide, one foot up.
4. Its chin goes down, and it pushes its blue sleeve back like somebody at work.
5. In two heaves it arches up like a cat, until the rubber goes pale, and holds its breath there with clenched teeth.
6. The last sign is always 12 steps before it goes: its chin flies up, all teeth bared, a foot lifted, with a pop and a gasp.
7. It snaps flat with a smear of its own colors, and rubs along the floor, rippling.
8. It stops and its sleeve doesn't: that slides over its face. It tugs, stuck, pops out, and pants dizzily. Hit it now.
9. If it has rubbed out its own floor it looks down, looks at you, and sags away from the middle.
10. It lands on its back and rocks there like a cradle, paddling.

**Numbers**

- Drawn about a third larger. What can be hit is 230 x 110 (was 152 x 66, smaller than the drawing). While it rubs it is 74 high, so that it can still be jumped.
  Its raised back can be hit, and hurts nobody.
- Wind-up 74 steps, 1.2 s (was 46). Rest 84 (was 62). It rubs at 11 a step (was 8), as a jump has to clear a longer body.
  Health, damage and gold are the same.
- The `player` bot, 240 fights alone against one: hit 0.30 times a fight (was 0.57), loses 5% of its health (was 10%), and
  needs 10.7 s (was 11.3). **That is more than "a little" kinder.** A rest of 70
  steps changed nothing (0.29), so it is most likely the longer wind-up that the job asked for.
- Motion sheet: told 36% (was 11%), alive 34% (was 5%). About ten points of it come from less light on the floor, which
  the sheet counts as standing still: with the old light it was 22%.
- A fight with five of them, painted without a graphics card: 102.2 ms a frame, was 98.6 (+4%); script alone is the same.
  If all five only stand there, all in sight, it is +8%, as they are larger. Not measured on a real card.
- Looked at in 16 rounds, also small and in gray, as on a far TV.

**Also changed, a line or so each**

- New: `src/draw/foes/band.ts`, a body that bends as one piece. Any foe can have it, with `curls` in `figure.ts`.
  `spills`, there too, makes the light around a large foe smaller.
- `comeApart.ts` (its feet clatter), `effects/antics` (its "oh." is higher up), `film/scenes.ts` (its clips).
- Its red strip on the floor is gone, and `grounds/rubric.ts` with it. It has no champion glass, so none had to fit.
- Its sounds follow the same beats: a "hm?", the sleeve, two creaks, silence, the last sign, the snap, the muffled struggle.
