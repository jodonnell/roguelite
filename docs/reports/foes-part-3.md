# Two foes that live only under the roof

![The light opens, lifts a beetle, snaps, and lifts the hero](../shots/foes-part-3/skylurk.jpg)
![Lid on, warning, over the head of who is down again, and hit](../shots/foes-part-3/hatboa.jpg)
![How both fall: the sky breaks and the moon goes up, and a lid springs off among feathers](../shots/foes-part-3/falls.jpg)
[A clip of both, 18 seconds](../shots/foes-part-3/both.mp4)

- **Skylurk** (`K`), a skylight on two cords with the moon for an eye. It creeps over you and opens. In its light everything goes up:
  you, light foes and gold. Then it snaps, which hurts whoever is up there, friend or foe. _Do you walk out, leave a foe in it, or ride
  up?_ A blow while it is open pokes the eye: all of it drops, and the thing hangs open for long. A dash gets out too.
- **Hatboa** (`H`), a feather boa in a hatbox. Shut, nothing gets in. It only springs at who is in the air, and red marks show where to.
  _Can you hop once and be down again?_ Then it goes over your head, lies on the floor, and takes blows. It butts fliers too.
- Together: the light lifts you into the air, and that is what the boa waits for.

## How to see them

- `npm run film roof-` shows both, and `npm run film fall-skylurk` how one falls.
- In the game they are in part 3 only: Heavier Than She Looks (`ironingDay`), and in `dollsHouse`, `atticBeams` and `nurseryLine`.
  Others there may bring them along: of 39 castles drawn for part 3, 35 had at least one of the two. Any hero will do. No seed leads
  straight there, as a run begins in part 1 until its door is open.

## How it was tried

- I played them with real keys in a browser (seeds 5, 6 and 8, set to begin in part 3), and looked frame by frame at the films. My
  scripted hands felled neither there: they fell in two crowded rooms, mostly to others.
- A bot fought each 8 times with each of four heroes in a flat hall. Alone they cost it nothing, with a candleback 1 to 9 health.
- Mended: the neck hit who stood beside the box; blows shut the box again, or held the window down for good; the lifted beetle was
  hidden behind the eye; both warnings were too loud; the fallen window was a bare orange plate, and the dark of the box flew off.

## What is weak

1. Who never jumps near a Hatboa is never hurt by it, and can't hurt it either. The bot sometimes waited a whole minute that way.
2. The Foxglove has a tall hat: the neck goes through its tip and harms nobody, as only her body counts.
3. Alone, both are easy. They need company. Neither has a champion's trick, and no person has played them yet.

## For AGENTS.md

A foe also needs a line in `parts.ts`, `madeOf.ts`, `comeApart.ts`, `story/foes.ts`, `felledLines.ts`, `hatLover.ts` and `levels.ts`
(`npm run sounds warnings`), and in `test/sim/foes/provoked.ts` if it must be provoked. `liesOn.ts` is for foes that stay down.
