# The foes in glass

Each foe calm, winding up and striking, in a dark room on the left and a lit one on the right:

![Biter, candleback, sloshpot, buttress and omnibus](../shots/glass-foes/foes-1.jpg)
![Leaflet, puddlewick, moonbob, dingle and overdue](../shots/glass-foes/foes-2.jpg)

The tollcrab: calm, the wind-up and the strike of its toll, then its rest after a scuttle, the wind-up of one, and its peal:

![The tollcrab](../shots/glass-foes/tollcrab.jpg)
Its fight: it hangs, is about to drop, drops, flings its bell, rings the hero off, tosses chips, heaves its bell up, and cracks:

![The fight with the tollcrab](../shots/glass-foes/tollcrab-fight.jpg)
![A dingle, the tollcrab and an overdue fall apart](../shots/glass-foes/falling.jpg)
![In play](../shots/glass-foes/play.jpg)

The poses were set up by hand in an empty room. The last picture is from a script that played two rooms.

## What works

- Every foe is made of parts that swing late, blink and have a pose for each mood. The tollcrab has poses for each attack.
- A wind-up has a pose of its own and a red glow behind the whole foe, and a strike an orange one. Resting foes are dim.
  The glow is gone in the step in which a blow breaks an attack off, and nothing is red on a foe that falls.
- What is seen is what is hit: nothing solid is more than about 20 px outside of a foe's box, in any mood, and nothing goes
  through the floor. `test/draw/reach.test.ts` follows every foe through its fights and measures it. Flames and the sound of
  a dingle reach further, as they are light: they have no lead. A new part can be told to be that, with `light`.
- The "!" stands above all that is drawn of the foe. The ward is glass too.
- A foe that falls comes off in its own parts, which glare, fly and bounce, among splinters of its own colors. The tollcrab
  goes on bursting for about a second.
- Effects are splinters, rings of panes and flashes of light. There are no square bits left.
- Shots and burning wax are glass. What hurts the hero glows red as a wind-up does, and a friendly firefly glows green.

## The fight with the tollcrab

- `clawsOf` in the rules says where its claws are. The drawing puts each claw into its box, and an arm of two bones gets there.
  So what is seen can't come apart from what hits, and a new attack only needs a place in the rules and a pose for the rest.
- It has poses for the echo, the hang and the drop, the fling, the shrug, and a crack. It hauls itself up by a rope of light
  that goes to the ceiling, and sits there bare while its bell is out.
- One more crack opens in its bell with each phase, and splinters of bronze fly.
- The flung bell is its own bell, and skids on its brim. The knell is rings of light, with the red glow of all that hurts.
- In `foes/figure.ts`, `gives` says how much a foe is squashed. It is little for the tollcrab, or its claws would leave their boxes.

## The ten weakest moves

I laid out every move of every foe step by step, in the real rules. These were the weakest, and are fixed:

1. Every wind-up was in its pose after 8 steps and then stood still. Now it gathers until it lets go.
2. Foes at rest were statues. They pant.
3. They popped out of a rest. Now they stretch, and shake themselves.
4. The candleback and the buttress slid when they charged, with feet that went round in 5 steps and so only flickered. They
   gallop, with slower feet.
5. The tollcrab's claws lay over each other as one lump when it threw chips. They toss them up now.
6. The tollcrab was lifted by its own claws when it came to rest.
7. The biter's lunge looked like its flight. It stretches, and snaps wider.
8. The omnibus and the leaflet were stiff in the air. Its books flap and its boots kick, and the leaflet points where it flies.
9. The overdue held one pose for a whole sweep, and the sloshpot spat without being moved by it. One swats all the way, the
   other is thrown back.
10. The flame of a puddlewick whipped through every direction, and the moonbob's face didn't notice its own swing.

I checked them in still pictures of each step. I made a clip at full speed too, but can only look at its frames.

## What it costs

Script time of the frames that did any work, with six foes in one room, in runs of 9 s each in the cloud:

|        | Median              | 9 of 10 are below | Longest        |
| ------ | ------------------- | ----------------- | -------------- |
| `main` | 2.8 and 3.0 ms      | 3.9 and 4.5 ms    | 7.4 and 8.6 ms |
| Now    | 2.5, 2.6 and 3.0 ms | 3.5 to 4.4 ms     | 6.2 to 7.2 ms  |

A review on a Mac found frames of 37 to 73 ms when foes are first seen, and one of 180 ms when six fall at once.

- The glows were made and sent to the card when they were first seen. Now that is done ahead, before any glass is painted.
- Each flash of light had a gradient of its own painted in that frame, and so had the letters of the numbers. Both are there
  before now. Splinters also have plain corners, which take far fewer points.
- Six foes that fall at once take 52 ms here the first time, where it was 73 to 90, and about 25 after that, where it was 26 to 39. **I can't measure a real card**, so the times on the Mac have to be taken again.

All foes take about 1.2 to 1.6 s to paint in the cloud, 4 ms in each frame. In play, a foe that wasn't painted yet was only a glow.
Now any glass is seen in plain colors until then, so a wind-up can be read from the first frame.

## What is weak

- On a slow machine the plain shapes are seen for the first seconds of a run, and then change into glass one by one.
- Ribbons, such as tails and the cape, are still missing until they are painted.
- Foes had to get smaller to fit.
- Many hits at once put a lot of rings on top of each other, and may hide a small foe for a moment.
- I looked at the boss fight in still pictures, and played it only by script. How it feels needs a person.

## Changed outside the job

- `main` had drawn the shots in glass as well, in `things/shots.ts`. I kept mine, in `src/draw/shots.ts`, and took those out of
  `things.ts`. They are in 33b9315 if you like them better. Jars, chests, gold, cakes and leaves are untouched.
- `glass/part.ts` shows plain shapes until glass is painted (`glass/sketch.ts`), for heroes and things too.
- `glass/halo.ts` makes glows ahead, and `glass/rings.ts` has flashes made from one of them.
- `glass/shards.ts` can make dust and longer lives, `glass/paintPart.ts` exports `curveThrough`, `view.ts` has the shots, and
  `heroes/figure.ts` no longer bursts foes.
- Nothing in `src/sim` changed.
