# The look: stained glass

Everything is cut from panes of colored glass, joined by dark lead and lit from behind. A room is unlit when it is lost, its
panes light up from where foes fall, and light pours through all of it once it is clear.

- `chapel-lit.jpg` and `chapel-dark.jpg` are what to aim for. `family.jpg` and `bellguard-poses.jpg` are older and painted:
  take only the shapes and the characters from them, not the way they are drawn.
- **How characters are drawn is in [standard.md](standard.md)**, with the bellguard as the measure of all others.
- **What is solid** has a thick lip of bright gold that lies on stone. The gold is for that alone.
- **What one can drop and jump up through** has a slim edge of ice with a fringe of tabs, and right below it a front
  board, the lightest wood, bone or iron in the room: `boards` of a room says which.
- **What is solid and no stone** (a stack of cloth, a crate) is bright, with thick lead. A room cuts it in `holds`.
- What only stands behind is darker, grayer and has thinner lead. The far wall stays calm, also when it is lit.
- Every way out has pale arrows that point through it, and light of the room beyond falls out of it.
- Heroes and foes are glass too, always lit, with thicker lead than what is behind them.

`paint.js`, `glass.js` and `chapel.js` made the pictures: load them in this order in a page with a canvas, and call
`glassroom()` or `glassdark()`. `glass.js` is the painter: `pane` cuts a shape into panes, and `shade` lays the lead and the
light. They are for reference: the game's own painter is in
`src/draw/glass/`.

## All of it side by side

`npm run sheets` draws all heroes, foes, folk, things, rooms and pages on a few large sheets, as in the game, before a
dark and a light wall. New ones come onto them by themselves. Look at yours there before you push it: what doesn't belong
stands out at once. `npm run sheets things jar` takes seconds, and all of it takes minutes. See `scripts/sheets.mjs`.

## Light

`light.jpg` shows four moments of a test that ran in Pixi, and `light.js` has its shaders. `maps()` in `chapel.js` makes what
they need, once for each room: the room unlit and lit, the slope of its lead and glass, and for each point the middle of its
pane. From these, two filters do everything as it plays:

- Moving lights (the hero, a firefly, candles) glint on the lead and shine through the glass near them.
- Panes catch light one by one from where a foe fell, flash, and stay lit.
- Lit panes throw colored beams into the room, and lie as spilled color on the floor.

At 1920x1080 it took about 11 ms a frame on a Mac, which is too much for a whole game: aim for 4.

In the game, `src/draw/glass/` does this for any room. `paint.ts` makes its maps on another thread, `alight.ts` knows which panes
are lit and what falls into the room from them, and `filter.ts` shows it all in one pass. For another great window, add a file and
a line in `windows/`.
