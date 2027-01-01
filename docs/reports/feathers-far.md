# Six feathers behind the ends of the tail

Branch `claude/feathers-far`. Each shows up once its branch was bought that far, costs 1900 to 2600 before the usual rise
for what is owned, and changes how a run is played. None is about gold.

![The hen with a grown family](../shots/feathers-far/hen.jpg)
![The Long Goodbye: one blow, and the whole row falls](../shots/feathers-far/goodbye.jpg)
![The Long Second: all but the hero nearly stand still](../shots/feathers-far/second.jpg)
![The Packed Trunk at level 2, in a real run](../shots/feathers-far/trunk.jpg)

Five of them, one after the other: `docs/shots/feathers-far/five.mp4`. It leaves out the chick.

- **The Youngest** (life): a chick runs along, crouches, leaps and pecks. It grows three times as enemies fall.
- **A Pair of Wings** (plunge): hold jump to fly, then glide. Landing rests them. A plunge from up there works as ever.
- **The Long Second** (dash): dash through an attack, and all but you nearly stand still for two seconds.
- **The Long Goodbye** (strike): who falls flies on and hits the next, who may fly on as well.
- **The Firm Handshake** (hide): swing just as they strike. No harm, they reel, and shots go back.
- **The Packed Trunk** (finds): a trunk by you at the start. Choose one find of three, with level 2 two.

**See them:** each plays in the arch on the hen's page. In the game: `/?debug&seed=5`, then before setting out
`game.legacy.levels.henWings = 1` in the console (or `youngest`, `longSecond`, `longGoodbye`, `firmHandshake`,
`packedTrunk`), any hero, any room. As films: `npm run film far-wings` and its like, in `scripts/film/farFeathers.ts`.

**Was weak, and was mended:** the largest chick hid the hero. The long second hardly looked different. The gloves covered the face. Nobody saw that the
trunk had something in it, and its lid seemed to grow from the hero's back. The wings flew out of their arch on the page.

## What is still weak

- Prices and strengths are my guess. Nobody has played a whole run with them; the long second and the goodbye are the
  likeliest to be too strong, also against lords.
- The wings may skip climbs that a room is built around, and reach secrets early.
- For a moment after choosing, a find is seen twice: out of the trunk, and on its way to the corner.
- I left out a second charge of the knack: only three knacks have to rest at all, so it would do nothing for most heroes.

## For AGENTS.md

- **An upgrade** that does more than change stats has its trick in `src/sim/tricks/bought/`, its picture in the room in
  `src/draw/upgrades/tricks/`, and a demo in `demos/plays.ts`. The new hook `meets` may turn a hit away before it harms.
- A film in a room of its own needs `run.hunter = null`, or the hunter looks for ways out of a room that has none.
