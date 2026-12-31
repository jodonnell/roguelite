# On a TV, from the sofa

I looked at the title, the pages, the first rooms, a fight and the cards at 1920x1080, shrunk to a half or a third, and at
the options at 3840x2160. With a made-up gamepad alone I went from the title through a run, the end, the summary and back to the hen.

## What there is now
- **The gamepad goes, and the game stops.** A gamepad nods off over everything: "The gamepad is gone. Wake it, or plug it in
  again." It wakes with a hop when it is back. The run stays at the bookmark until you go on. Esc goes on with the keys.
- **A gamepad that is there from the start** is named in all signs at once, before a button is pressed.
- **Small words are lifted**: nearly all are at least 25 high. Large ones are as they were. "Words" in the options still adds to it.
- **Words are sharp at 4K.** They were drawn at 1080p and stretched.
- **The hero's corner and the map are larger**, and the map lies on dark glass, so that no wall shows through as a room.
- **One gold arrow** hangs over what is chosen: hen, wardrobe, gate, keep and chronicle.
- **Prices on the hen's feathers** and **the keys under the lesson windows** are larger.

## How to see it
- `/?debug&seed=5`: the first room has the lesson windows. Pull the gamepad out in it.
- The hen, with some gold: the arrow and the prices. Pictures and a clip: `docs/shots/on-tv/`.

## The five weakest things I found
1. Nothing told that the gamepad was gone: mended.
2. Soft words at 4K: mended.
3. One couldn't tell from afar what is chosen: mended with the arrow.
4. The map was small, and lost on busy walls: mended.
5. Signs under the lesson windows were 12 pixels wide at a third: mended, a third larger.

## What is still weak
- No real TV and no real gamepad was tried. The gamepad was a made-up one in a browser, and I ended the run by hand.
- I didn't get to see speech bubbles and Auntie Drizzle's line in a room. Their words are lifted by the same rule.
- The arrow covers a little of the feather above when one of the hen's chicks is chosen.
- Full screen can't be turned on with a gamepad, as browsers want a key or a click. The options say so. Steam has to start it full.
- If the browser refuses to close, the words name only keys (Alt+F4). With a gamepad, that is left to Steam.
- `npm run sheets pages` crashes at the pause page (`waysLeft.ts` finds no door in the empty hall). It did so on main too.
- I didn't wait for GitHub's checks, as o-start asked. `npm run check` was run on this VM.

## For AGENTS.md
- "Everything is read on a TV: look at a new page at a third of its size. Words come from `words()` or `say()`, which lift small ones."
- "What is chosen on a page gets the arrow of `src/draw/pages/pointer.ts`."
