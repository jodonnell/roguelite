# Light and depth

The shared light and layers, in all five areas. No room was painted anew, and no rule, box or number of the game was changed.
In all pictures before is left, and now is right.

**A won room lights up in a wave.** As the last foe falls the room gets a little darker. Then a wave of light runs out from the
window, takes the dusk with it, and leaves the light of the area behind. ![Won](../shots/art-light/won.jpg)

**Each area has a light of its own on its walls.** It is there once the room is won, never in a fight.

| Area                | Its light                                                          | Picture                                         |
| ------------------- | ------------------------------------------------------------------ | ----------------------------------------------- |
| Below Stairs        | A fire under the floor licks up the walls, and sparks rise         | ![Fire](../shots/art-light/fire.jpg)            |
| The Quiet Floor     | The moon falls through tall windows, and clouds go past it         | ![Moon](../shots/art-light/moon.jpg)            |
| Under the Roof      | The sun comes in between the slats                                 | ![Sun](../shots/art-light/sun.jpg)              |
| Over the Roofs      | Northern light, in the sky too, and dust that the wind takes along | ![Northern light](../shots/art-light/north.jpg) |
| Where It Is Written | Somebody reads, and the lines run over the walls as light          | ![Writing](../shots/art-light/writing.jpg)      |

**What is nearest to the eye is dark and out of focus,** so nothing sharp is ever in front of the floor. A gold bar there looked like
a ledge, and ladles like coins. The picture is twice as bright as the game. ![Near](../shots/art-light/near.jpg)

## What I left alone, as it is good

The halls of the lords, the glass of the windows, the beams of light, rain and mist, the skies, lamps and candles. Dust only got a
way to go in two areas: up over the fire, and along with the wind on the roofs.

## Measured, before and now

Foes that get lost (`npm run clear`): 13% and 13% of all looks, 7% and 7% as they wind up. A frame of two fights, drawn without a
graphics card, took 189 and 173 ms, and takes 187 and 170 ms. This was before the last merge of main, and not measured after it.

- A fight is drawn without any of the new light. I had a faint hint of it there first, but it cost 6%, so I took it out.
- A won room takes longer to draw than before. I have not measured that on a real graphics card.
- On a slow computer, the new light is the first thing that is left out: before pixels, and before simple light. A test holds that.

## For a person to judge

- Whether the wave has the right pace: it crosses the screen in less than a second and a half.
- Whether the lines of light in Where It Is Written are too busy behind its many ledges. It is the one I am least sure of.

The films are `npm run film light`. The light is in `src/draw/glass/`: `wave.ts`, `areaLight.ts`, `soften.ts` and `scene.ts`.
