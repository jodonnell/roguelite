# The first evenings

![The hero in a heap, before on the left and after on the right](../shots/evenings/heap.jpg)

![The first Sloshpot dozes in the Pantry Drop](../shots/evenings/pantry-drop.jpg)

![The learned hero is on offer, and the vest is told in hits](../shots/evenings/heirs-and-vest.jpg)

![The pages with a mouse](../shots/evenings/mouse.jpg)

A clip of the Fitting Room: [fitting-room.mp4](../shots/evenings/fitting-room.mp4). The miller walks up to a Candleback that
sleeps, does what the first window shows, and it wakes.

## What is new

- **The Fitting Room is gentle.** One Candleback sleeps there instead of two that are awake. It wakes when the first window
  is done, and is dazed for a moment first. A hit in there takes at most a quarter of all health and never the last of it,
  and cake makes up for what was lost. So nobody falls there.
- **The learned hero stays.** Until two heirs have met a lord, the first of the three on offer is the hero that one just
  played.
- **Each foe of the Guard Room is met alone before.** A Sloshpot dozes in the Pantry Drop, right under the shelf where one
  learns to drop and to plunge. It wakes when it is hit, or when somebody is down on its floor. A Biter flaps in the far
  corner of the Spare Room, beside the window that shows the slide under it, and leaves whoever takes the weapon in peace.
- **The second castle is a step, not a wall.** The first has at most 4 foes in a room, and the second had up to 9. Now it has
  at most 6. From the third on nothing has changed.
- **The first feather is felt.** The first whetstone gives 16% and saves every hero a blow on a common foe. With each of the
  others the first step is the largest too, but only a little. All levels together are as strong as before. The vest tells
  what a Candleback takes, before and after.
- **A click turns a page** that has nothing to choose, half a second after it came, also with a mouse that lay still. Where
  there is something to choose, the mouse still has to move first. With a mouse, the pages show its sign.
- **For the tester:** "Take it" shows only where the key works, it says "One room seen", and Tab is named beside Esc.
- **The hero is found in a heap.** What hid it most was its own fading: when nothing could hurt it, it went down to 40%, and
  in a heap it now hardly fades. It has a thin light edge while something overlaps it. Flour, steam and finds get paler over
  the hero and over a foe that winds up. The double of the last lord is ink blue all over and stands behind the hero. Its red
  blows stay in front, as they are danger.

## How many get to the first lord

`npm run balance evenings beginner`, 32 families, with bots that also begin in the Fitting Room:

| heir   | 1   | 2   | 3   | 4   | 5   | 6   |
| ------ | --- | --- | --- | --- | --- | --- |
| before | 47% | 19% | 34% | 31% | 47% | 78% |
| after  | 34% | 63% | 69% | 56% | 66% | 72% |

- Heirs 2 and 3 are no longer a step back. Within the first minute, 3% and 0% of them fall, and before it were 28% and 13%.
- With 32 families, chance moves each number by about 9 points either way. So I had 60 more first heirs play: 30 got there
  before, and 38 now. The 34% was bad luck, and the first evening is no harder than it was.
- "After" also has the great doors that came with `main`, and "before" doesn't.
- Bots always take the first heir on offer, which is now the learned hero. A person may choose another.

Decent players, 16 families:

| heir                 | 1    | 2   | 3    | 4   | 5   | 6    |
| -------------------- | ---- | --- | ---- | --- | --- | ---- |
| before, at the lord  | 100% | 75% | 88%  | 81% | 93% | 93%  |
| after, at the lord   | 69%  | 81% | 100% | 88% | 93% | 100% |
| before, past the lord | 0%  | 13% | 31%  | 25% | 40% | 67%  |
| after, past the lord | 0%   | 6%  | 56%  | 56% | 60% | 80%  |

- They get to the first lord as often as before: 88% of all six heirs, both times.
- **But they beat it sooner.** I had first made every first feather about twice as strong. By heir 4 a family owns seven
  kinds, and together that was too much: 79% of heirs 4 to 6 got past the lord, and 43% before. So I took most of it back,
  except for the whetstone. With the same seven feathers on, 7 of 48 runs now beat the lord, as many as in the old game, and
  it was 12 with the strong ones. In whole families it is still 65% instead of 43%. With 16 families part of that may be
  chance, and part is that heirs 2 and 3 bring home more. If that is too soon for you, the feathers' prices are the place.
- The stronger first feathers had already been merged into `main`. The mended ones come with the last commits here.

## The weakest things, and what became of them

First round:

1. The first Sloshpot hit whoever still walked on the shelf over it. It dozes now.
2. It had no face, sound or pose for sleeping. It has them.
3. The first Biter hung before its window and hid it. It hangs over it.
4. The second castle was more than twice as full as the first. See above.
5. A hero that can't be hurt was hard to find in a heap. See above.
6. The double of the last lord looked like the hero, and lay over it. See above.
7. The miller faded beside his own flour. All heroes fade less now.
8. The vest was told in percent of a hit, which nobody can picture.
9. The page of the pause didn't say that Tab goes on.
10. The sheet of pages broke off, as its made-up hall had no doors. `npm run sheets pages` works again.

Second round:

1. A woken Candleback warned at once, with its candles still out and the hero still in its swing. It is dazed first.
2. One could stand beside a sleeper for a long time without a "z z". It snores more often.

For this round I also watched two whole evenings, played by a bot: a bellguard as second heir, up to the lord, and a foxglove
who began in the Fitting Room. I found nothing else that I would have mended, so this list is shorter than ten.

## What you may want to know

- A family that skips the Spare Room still meets its first Biters in the Guard Room.
- The Biter is awake, as one that sleeps in the air looks wrong.
- The thimble heals 2.5 on its second level. The bar shows whole numbers only.

## For AGENTS.md

- `npm run balance evenings` shows how many of the heirs 1 to 6 get to the first lord, for more families than `legacies`.
- **A room** can have `sleeps: "lightly"`: its foes sleep until they are hit, or the hero is down on their floor.
  A foe that sleeps needs the look `asleep`, and the antics `snores` and `wakes` in its drawing and its sound.
- What stands before the foes but behind the hero goes into the layer `between` of `src/draw/view.ts`.
