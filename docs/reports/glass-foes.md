# The foes in glass

Each foe calm, winding up and striking, in a dark room on the left and a lit one on the right:

![Biter, candleback, sloshpot, buttress and omnibus](../shots/glass-foes/foes-1.jpg)
![Leaflet, puddlewick, moonbob, dingle and overdue](../shots/glass-foes/foes-2.jpg)

The tollcrab: calm, its toll (wind-up, strike, rest), then its rest after a scuttle, the scuttle, and the wind-up of its peal:

![The tollcrab](../shots/glass-foes/tollcrab.jpg)
![A dingle, the tollcrab and an overdue fall apart](../shots/glass-foes/falling.jpg)
![In play](../shots/glass-foes/play.jpg)

The poses were set up by hand in an empty room. The last picture is from a script that played two rooms.

## What works

- Every foe is made of parts that swing late, blink and have a pose for each mood. The tollcrab has poses for each attack.
- A wind-up has a pose of its own and a red glow behind the whole foe, and a strike an orange one. Resting foes are dim.
  The "!" and the ward are glass too.
- A foe that falls comes off in its own parts, which glare, fly and bounce, among splinters of its own colors. The tollcrab
  goes on bursting for about a second.
- Effects are splinters, rings of panes and flashes of light. There are no square bits left.
- Shots and burning wax are glass. What hurts the hero glows red as a wind-up does, and a friendly firefly glows green.

## What it costs

Script time of the frames that did any work, with six foes in one room, two runs of 9 s each in the cloud. The time to render
on a real graphics card is not measured.

|            | Median         | 9 of 10 are below | Longest        |
| ---------- | -------------- | ----------------- | -------------- |
| `main`     | 2.3 and 2.3 ms | 3.4 and 3.5 ms    | 6.1 and 7.3 ms |
| Glass foes | 2.3 and 2.5 ms | 3.8 and 4.2 ms    | 8.0 and 8.7 ms |

This was measured just before the plain shapes below were added. No outline is rebuilt in a frame, except those of rings
and splinters while they fly.

All foes take about 1.2 to 1.6 s to paint in the cloud, 4 ms in each frame. In play, a foe that wasn't painted yet was only a glow.
Now any glass is seen in plain colors until then, so a wind-up can be read from the first frame.

## What is weak

- On a slow machine the plain shapes are seen for the first seconds of a run, and then change into glass one by one.
- Ribbons, such as tails and the cape, are still missing until they are painted.
- Many hits at once put a lot of rings on top of each other, and may hide a small foe for a moment.
- I looked at the boss fight in still pictures, and played it only by script. How it feels needs a person.

## Changed outside the job

- `main` had drawn the shots in glass as well, in `things/shots.ts`. I kept mine, in `src/draw/shots.ts`, and took those out of
  `things.ts`. They are in 33b9315 if you like them better. Jars, chests, gold, cakes and leaves are untouched.
- `glass/part.ts` shows plain shapes until glass is painted (`glass/sketch.ts`), for heroes and things too.
- `glass/shards.ts` can make dust and longer lives, `glass/paintPart.ts` exports `curveThrough`, `view.ts` has the shots, and
  `heroes/figure.ts` no longer bursts foes.
- Nothing in `src/sim` changed.
