# Meet a monster, in the debug part of the settings
Before, one could go to an area or a boss, but to see one monster one had to find it in a run. Now there is a page for it.

![The debug page before](../shots/try-monster/debug-before.jpg)
![The debug page now](../shots/try-monster/debug-now.jpg)
![The page of all monsters](../shots/try-monster/page.jpg)
![One of its rooms, with a champion](../shots/try-monster/room.jpg)

## What it does
- The page shows all 31 common monsters, a row for each of the 5 areas, and the 15 that have a champion with it beside them.
- Choose one, and you stand before it as the hero you played last, as strong as is right for its area, in a wide, flat room
  that looks like that area. Go back and choose the same again, and there are three of it.
- What falls comes back after 2 seconds; its place shows during the last of them. When you fall, it begins anew after 0.6 s.
- The name is at the bottom of the screen, with the keys for next, the one before, and back to the page.

| To                | Keys   | Gamepad |
| ----------------- | ------ | ------- |
| The next one      | Tab    | View    |
| The one before    | F      | LB      |
| Back to the page  | Esc    | B       |

These are the keys for the map and for a found spell, as set by the player. The knack of the hero works as always; only a
found spell can't be cast in this room, as its key is taken.

## What was checked
- 55 tests: each of the 46 can be met, falls and comes back; gold, deeds, chronicle, save and replay stay as they were;
  a fall begins anew; next goes round; back has the same one chosen; three fit into every room.
- In a browser: by keys, by mouse, and by a gamepad that a script pretended to be. No errors.
- `CI=1 npm run check` passed: 15256 tests. Not tried: a real gamepad, and the browser tests (`test:e2e`).

## Good to know
- Nothing in `src/sim/` changed. The new code is in four files: `meeting.ts` and `arena.ts` in `src/session/`, and
  `hud/meeting.ts` and `pages/monsters.ts` in `src/draw/`. A new monster or champion appears by itself.
- The figures take a few seconds to be painted when the page is opened for the first time.
- The bar of a champion still shows the gold and the cake it would leave, but it leaves nothing here.
