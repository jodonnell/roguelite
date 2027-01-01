# Blueprints

What is found in a castle is now a blueprint: bring it home, pay gold, and the family has the piece for good.

- **Finding:** one in each part: in its treasure room, or from a siege or a champion, and sometimes from a lord. Never from the last
  foe of a plain room. Lead Below Stairs, brass on The Quiet Floor, silver, amethyst, starlight, never another. First what the family
  lacks. It is picked up at once, and a small plate tells its name and what it does. Nothing stops for it. The first castle has none.
- **Carrying:** it hangs by the purse. Who falls loses it, who comes home or wins brings it, and the page after the run shows which.
- **The wardrobe:** 180, 420, 850, 1500 and 2500 gold, by tier. A gold price can be paid now, a blue one not yet. A gold frame with a
  tick is worn. What was never found is a dark empty place. The hen leads there the first time that something can be bought.
- **Gone:** scraps, melting, the workshop, pegs, the page that keeps one piece, and every weapon that lay or fell in a castle.
- **The spare room** in the first castle is an easy fight with the Biter. Its window shows how to jump and hit what flies.

![The blueprint as it is found, and by the purse](../shots/blueprints/found.jpg)
![The page after a run](../shots/blueprints/home.jpg) ![The wardrobe](../shots/blueprints/wardrobe.jpg)

## How to see it
`npm run film blueprint-lead` (also `-starlight`, `-home`, `-lost`, `-made`, `-window`), or `found.mp4` beside the pictures. In the game:
`/?debug&seed=5`, any hero, from the second heir on, in the treasure room of the first part.

## Measured, with bots

- Over 30 runs an heir finds **1** blueprint in the middle and brings **1** home. A family has its first piece made for the third heir.
- **Lead is clearly worth more than feathers for its price:** at the first lord bots win 33% with a piece, 17% with such feathers and 22%
  with nothing. At the lord of each later part, piece against feathers: brass 19% and 19%, silver 22% and 8%, amethyst 36% and 44%,
  starlight 64% and 61%. That is 36 fights each, so less than about 15 points may be chance. See `npm run balance tiers`, `pieces` and
  `blueprints`. No bot of the castle tests got lost.

## What is weak

- **Brass and amethyst** are no better than feathers for their gold, though I raised them once. Turn `MIGHT` in `tiers.ts`.
- The sixth heir still wears mostly lead: nobody has played with the higher tiers.
- Each piece of a tier costs the same, also where one does more.

## For AGENTS.md

- "A weapon" and "a knack" speak of weapons that are found: nobody finds one now. The 14 in `src/sim/weapons` are **all unused** in the
  game: chandelier, clapper, dachshund, fiddle, gong, ladle, pancake, pretzel, sloth, steeple, suitcase, weathercock, windup key and
  woodpecker. What the heroes carry is in their own stats. Their files and tests are still there.
- New: **a piece of gear** is in `src/sim/gear/sets/` and `src/draw/gear/sets/`. `MIGHT` in `tiers.ts` says how strong each tier is,
  `PRICES` in `wardrobe.ts` what it costs, and `ground.ts` where blueprints lie.
