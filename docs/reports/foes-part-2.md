# Two foes for the Quiet Floor

Clip: `docs/shots/foes-part-2/play.mp4`, with three pictures beside it. Both live in part 2 only.

- **Hushpuppet** (mark `n`), an empty white glove with a finger to say "shh" with. While that finger is up, whoever jumps, dashes,
  strikes or attacks near it gets a heavy book on the head: you, the other foes, and the glove itself. Its question: can you
  leave the keys alone? If it stays quiet, it nods off, and is very soft then. Walking makes no noise.
- **Lumbago** (mark `a`), an old lamp with a bad back. It straightens up, and the room goes dark pane by pane. When its back gives
  way, all in the dark are hurt, foes too, and only its own light is safe. Its question: do you dare to go to it? Or hit it first.
  To touch it does no harm.
- Together with others: a candleback's attack brings a book down on whoever stands below, and an omnibus is too slow for the light.
- Both warn with a picture on the floor and a voice, fall in a way of their own, and have a hat for the hat lover.

**How to see it:** `npm run film hushpuppet` and `npm run film lumbago`, or `fall-hushpuppet` and `fall-lumbago` for how they fall.
In the game, any hero and seed, in part 2: the Hushpuppet is in the rooms `longShelves` and `moveAlong`, the Lumbago in
`lowGallery`. Each took the place of one candleback. Of 200 castles for part 2, 162 had at least one of these rooms.

**What was weak, and is mended**

1. The dark was a violet dome, lighter than the room. Now it is nearly black.
2. The light looked like mud. Now it is warm.
3. The lamp hurt whoever stood in its light and hit it. Now its touch does nothing.
4. Their last words were hidden behind the number of the damage. Now they come later and higher.
5. The face of the lamp was too small to read. It is larger now, though still small.

**What is still weak**

- In the light, the hero stands in front of the lamp and hides it. The ring on the floor has to say it all.
- Only scripted keys have played them, with one hero in one room. The times and the damage are guesses.
- I haven't listened to the sounds, only measured how long they are.
- `lowGallery` is low, so much of the dark falls on the storey above, where nobody is.

**What AGENTS.md should say,** under "A foe"

- One that lives in one part of the castle goes into the list of that part in `src/sim/parts.ts`.
- It also needs a line in `comeApart.ts`, `hatLover.ts`, `story/foes.ts` and `madeOf.ts`.
- What it does to the floor or the light of the room is drawn in `src/draw/grounds/`.
- `helps: true` lets the others go on attacking while it is at work.
