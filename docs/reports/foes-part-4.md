# Two foes over the roofs

![The Sockdolager fills itself, blows, and is let go](../shots/foes-part-4/sockdolager.jpg)
![Lightning looks for the highest head: a dandelord's, or a sock's](../shots/foes-part-4/rodomontade.jpg)

A clip of the sock let go, its gale, and lightning that takes a dandelord: [roofs.mp4](../shots/foes-part-4/roofs.mp4). All is staged.

## What there is

- **Rodomontade**, a boastful lightning rod. Lightning takes whoever has the highest head, so it ducks. A thread hangs over
  whoever is meant, and a red column shows where it will strike. **It asks: who is highest?** Stay low and it takes another
  foe, or step out of the column. Hit it while it ducks, and it shoots up and is struck itself.
- **Sockdolager**, a windsock that is tired of only telling where the wind comes from. It breathes in, then blows a gale
  through the whole room: jumps go further with it and less far against it, light foes and shots fly along, and slates rattle
  loose and come with the wind. **A dash or a plunge goes through it.** Hit it while it is full: pffft, it flies round
  like a balloon, the wind turns round for a moment, and then it is soft.
- They work on each other: the sock hangs high, so lightning often takes it.

## How to see them

- `npm run film roofs-sock-gale`, `roofs-sock-burst`, `roofs-sock-rod`, `roofs-rod-hero`, `roofs-rod-struck`, `roofs-rod-other`.
- In the castle: part 4. Of 24 castles with seeds 1 to 24 (Foxglove, begun in part 4), 22 had a rod and 18 a sock; seed 4 has
  three rods and two socks. `vaneRoof` always may have a rod by its chest, `chimneyRow` a sock over its first ledge.

## What was weakest, and was mended

The balloon only trembled on the spot; no air came out of it; the gale was too thin in dark rooms; the slates looked like
smiling cups; and the sock was drawn longer than where it could be hit.

## What is weak still

- An emptied sock is dim, as all foes at rest are, so that it is soft then is felt more than seen.
- I heard none of the sounds, and played no whole castle: I saw staged scenes, and the tests check the rest.
- The gale also pushes a hero who stands still. That is meant, but near spikes it may feel unfair: `ON_GROUND` in `gale.ts`.

## What to change in AGENTS.md

"One file and one line" is no longer all for a foe. It also needs an entry in `comeApart.ts`, `story/foes.ts`, `felledLines.ts`,
`hatLover.ts` and `trinkets/index.ts`, and a line in `parts.ts` if it lives in one part only. An antic needs a word in
`scripts/sounds/words.ts`, and a new shot a line in `scripts/sounds/book.ts` and `test/bot/measure.ts`.
