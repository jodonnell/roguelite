# The Foxglove Witch, played to the bottom

See `docs/shots/deep-foxglove/` (`garden.mp4` has all of it), run `npm run film witch`, or play her at `/?debug&seed=5`.
**Only she has this moment:** somebody lunges, she changes places, and the open hand she left behind catches them.

**Three weak things in how she played, mended**

1. Changing places was a second blink. Now it always leaves an **open** flower where she stood, as bait.
2. The garden worked by itself: each fall opened every flower. Now it opens only the nearest.
3. One couldn't see what a light would do. Now a flower that it would meet glows, and the lantern is dark while it rests.

**Isn't long range just better?** Not in rooms. Against lords it was no worse, and still isn't. Per bot 30 to 35 lord fights and
36 to 42 rooms, before → now. Differences of 10% with lords are chance.

|                         | rooms: health lost | lords won |
| ----------------------- | ------------------ | --------- |
| plays as usual          | 14.3 → 14.0        | 17% → 17% |
| throws only from afar   | 28.3 → 30.6        | 9% → 20%  |
| throws only from nearby | 19.1 → 17.6        | 3% → 3%   |

- **The price now:** light fades as it flies, and is seen to. It hits 1.4 times as hard from 2 cells away, as before from 5, and a
  quarter as hard at its end. A flower lights it anew. As a whole she is as strong as before.
- **What that doesn't do:** 85% of the harm by the far bot goes through flowers, and it hits from 5 cells on average, as lords come to
  it. So distance costs only whoever has no garden. If it is to cost more against lords, the flowers are the place for it.
- These bots stand in for `npm run balance`, which was too slow here. They have no finds.

**Three finds that only she is offered.** Boots for a Bouquet: her flowers walk to enemies. The Conductor's Lost Baton: they throw light
along with her. The Seed That Clings: seeds take root on enemies. **And a gesture:** once a room is won, her flowers wave at her.

**Five weak things in how it looked, mended.** A clinging flower hid the "!" of its foe; its picture had lead across the eye; walking
flowers blocked each other; faded light looked fresh; the sheets showed her finds with other heroes.

**What is weak**

- I saw it on film, frame by frame. Nobody has played it by hand, and I can't hear the new sounds.
- The finds weren't weighed. The boots may do too much by themselves. With the baton, two flowers side by side are much purple at once.
- The clip is from before the last change of the light's strength, so its numbers are a little off.
- `npm run check` passed before that change. After it, I ran only the tests of her and what is near her. No browser tests ran here.

**For others:** `Find` has `hero?`, and `canTurnUp` in `spellbook.ts` asks for it. Whoever adds finds for one hero may clash there: keep one.
For AGENTS.md: "A find for one hero names it as `hero` in its file, and changes its knack from there."
