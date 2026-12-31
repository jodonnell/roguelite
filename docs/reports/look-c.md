# Look C: flowing glass

![Before in the dark, now in the dark, now in a lit room](../shots/look-c/sheet.jpg)
![Calm, wind-up, strike, hurt](../shots/look-c/poses.jpg)
![In a fight, dark and lit](../shots/look-c/play.jpg)

They move in [moves.mp4](../shots/look-c/moves.mp4). A small script plays there, not a person. In the last picture of the poses, the
crab holds the blow off with its claw.

## Why the bellguard works

I was told halfway, by the session that starts the others, that you find him gorgeous and that he is the bar. So his glass is as it was, and only
gold and teal light lies on the floor under him now. The magpie took his place among the four that I drew anew.

- One big calm shape, the bell, says who he is, and all else is small beside it.
- Two colors that belong together, gold and teal, and nothing that competes with them.
- His eyes glow out of the dark. White cartoon eyes say everything at once, his leave something to wonder about.
- He is made of something one believes: bronze, leather, steel.
- He is read in a blink, by his outline alone.

## What there is

- **Foxglove witch:** she is the flower now. Her hat is its bell, with firefly eyes in its shade, and her lantern hangs like a bud.
- **Magpie thief:** blue, green and violet, as the bird is, with white feathers and eyes like ice. A long tail instead of the red scarf, since
  red is danger. Gold is only on what is stolen.
- **Candleback:** a lamp of mulberry glass, lit through its windows. Its candles melt into its wax.
- **Tollcrab:** the bell has turned green in the rain, and the crab under it is as warm as the bell is cold. All eight attacks are drawn.
- **Glass:** colors run into each other, lead swells and thins, and light runs along it, faster before an attack.
- **Movement:** hair, tails and ropes bend without corners, and hat and skirt sway. Lantern and hair leave light behind, blades and
  dashes leave flowing glass, and all throw their colors on the floor.

## What is weak

- The weapons that are found are of the older glass, and leave panes behind as the bellguard's does.
- Only four of all characters look like this. The other heroes and foes look flat beside them until they are drawn too.
- Beside them, the bellguard's straight cuts and the panes that his sword leaves are of an older hand. I left them, as you like him.
- Splinters, rings and stars of a hit are still flat, and lie over the hurt faces for a moment.
- The witch is nearly all violet. Her face is small and dark in the game, and only her eyes are read there.
- An arm often hides one of the crab's eyes.

## What a person should judge

- Do the four look as if they came from the same hand as the bellguard, or is their glass too busy beside his calm?
- Is the light behind lantern and hair a joy, or in the way in a fight?
- Is the magpie, without a face and without red, still your thief?
- How it runs on a real graphics card, as I had none.

## What it costs

With five candlebacks and the tollcrab, which is more than any room has, against the same `main`:

- Script: 0.1 ms more a frame once all is painted, up to 0.3 ms in the first seconds.
- Script and handing it to the renderer: 1.7 ms before, 2.3 ms now.
- Without a graphics card, drawing takes a seventh longer. On a real one that is **not measured**.
- Painting all of it ahead, with the room: 5.1 s before, 7.4 s now, in small pieces while the game runs.

The witch and the magpie take 0.5 s each to paint, where a hero took 0.1 s, and the crab takes 1.2 s. If all characters get this
glass, it should be painted by a worker, as the rooms are. Until it is painted, a character is seen in plain colors, as before.

## Outside my job

- `glass/paintPart.ts` and `glass/part.ts`: a shape can have `flow`, and a part can `run` light. Other glass is painted as before.
- `glass/sketch.ts`: glows are left out of the plain picture that is seen until the glass is painted.
- `glass/streaks.ts`: a streak can be bent glass instead of panes.
- `heroes/figure.ts` and `foes/figure.ts`: `lights`, `pool`, `sways` and `sweeps`, all of which can be left out. Smoother bending is for all.
- `weapons/weapon.ts`: a weapon that is found has neither the lantern's light nor the sweep of the one it replaces.
- `test/draw/`: two tests find the parts of a hero one place further on, as the light on the floor comes first.

`src/sim/` is untouched.

## How to draw another one

1. Choose the one big shape, two colors that belong together and one accent. Put the eyes in the dark with `dark` and `ember`.
2. Keep the old outline, and make its corners curves. The same point twice is a sharp tip.
3. Lay five to ten drops of color in each piece with `melt`: deep below and behind, light above and ahead.
4. Sweep two or three seams through the whole figure, and let `way` run along them. Leave the largest pane empty.
5. Look at it large, then at game size in the dark and in the light. Then add `lights` and `pool`.

For a session like this one, a character is one round to draw and two to correct. The boss was twice that.

## Sound

Nothing new happens, so nothing new is heard. If the witch's lantern is to have a voice: a soft, high hum of glass that rises with her swing.
