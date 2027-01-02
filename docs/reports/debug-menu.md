# A debug page that goes anywhere

The last row of the settings, on the title and in the pause, is "Debug". It works with a pad, the keys and the mouse.

![The page](../shots/debug-menu/page.jpg)

- **Go to:** the five areas at their entrance, each boss right before its great door with full health, and the hunter, who
  comes within seconds. After a boss the run goes on deeper as usual.
- **Strength:** the line under the rows says what it gives. **Hero:** each of the nine.
- **Can't die:** hurt is shown as ever, but 1 health is always left.
- One press goes: confirm from any row, or a click on a place. What was chosen last is still chosen the next time.

Pictures: [the settings](../shots/debug-menu/settings.jpg), [before a boss](../shots/debug-menu/before-a-boss.jpg).

## What holds

- **The save isn't touched.** A test compares it byte for byte after nine debug runs, and after one begun in the middle of a
  real run. That real run is kept as if the game was closed: one goes on from the last door.
- **Nothing in between.** After a fall the page is back, with one line on the last hit. In the pause, the key for "Quit" is
  "Debug page" and asks nothing.
- **It is marked:** "Debug run" stands at the bottom left. "Save my last runs" keeps what was chosen, `npm run replay` tells
  it, and `habits` leaves these runs out unless one adds the word `debug`. They aren't counted.
- A bot played a minute from each of the 16 places with each hero and each strength: 432 runs, and nothing was wrong.

## What is right for an area

The gold that is spent by then buys gear first, then the cheapest upgrades that help this hero, by the rules and prices of the
game. Only the gold is typed out: it is what the areas are balanced for (`young` in `scripts/balance.mjs`).
Area 1: 1500 gold, 13 upgrades. 2: 3000, 20 and 1 piece of gear. 3: 7000, 31 and 2. 4: 14,000, 43 and 2. 5: 20,000, 49 and 3.

**Weak:** `npm run balance journey decent` was to check that gold, but I stopped it twice, unfinished after about 20 minutes.

## Good to know

- The last 30 runs are kept for a replay, debug runs among them: many of those push real runs out.
- Each press has another castle and another quirk, as in real runs. "All upgrades" has no gear.
- **Mended on the way:** a War Horse at a gallop could still fall from a hit that should have spared its last health.
- I tried the page in a browser with keys and mouse, and not with a real pad. There is no browser test of it.
