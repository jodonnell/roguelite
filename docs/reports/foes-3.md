# Foes that stand up beside the heroes

Eight foes are drawn anew, and each has one trick more. Three pairs now do something together. Nobody got more health.

- [Before (three rows) and after (three rows)](../shots/foes-3/before-after.jpg): waiting, winding up, striking
- [All eight in a room, at game size](../shots/foes-3/all.jpg)
- [Three of the tricks](../shots/foes-3/tricks.jpg): the omnibus snaps, the slipsmith skids into a wall, the dingle drops
- [Fire and paper](../shots/foes-3/fire-and-paper.mp4), a fight of eight seconds or so

## The weakest eight, and what they do now

The critic named the first four. I found the others by looking at all of them side by side, and in fights.

| Foe        | New to be seen                                         | New in the fight                                                                                        | The answer                                                   |
| ---------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Sloshpot   | A lid, a quill, a label, brass paws, ink that runs     | Throws to where you run, if you ran from its last blot, or if another pot has thrown                    | Turn round                                                   |
| Biter      | Wings of pages, ears, a tail; ink drips from its mouth | Drinks from a sloshpot, and strews ink in its lunge. Bites itself fast in a wall                        | Hit the ink out of it, or stand before a wall and step aside |
| Puddlewick | Long sleeves, a nose, wax that drips, a wick           | Pours to both sides if you got behind it. When it is oiled it floods the floor, and slips               | Jump, or let it slip and then strike                         |
| Omnibus    | Teeth, a tongue, boots, a bellows of pages             | Its upper books snap at whoever stands right before it, never twice in a row                            | Get behind it, and hit what lies there                       |
| Leaflet    | Arms, ears, a tail, fire on its head                   | Catches fire from wax, candles and other pages. Then it is fast, leaves fire where it was, and burns up | Stay away until it is ash                                    |
| Slipsmith  | A lever that pumps, a rag, a dent                      | A blow sends it off on its own oil. Into a wall, and it is dented: blows count for more                 | Hit it towards a wall                                        |
| Dingle     | Hands, and tails like a sheet                          | When only helpers are left, it stops helping: it hangs over you and drops                               | Step aside. Then it sits there                               |
| Dandelord  | A tail coat, a bow, legs, and one last hair            | Does its hair while you look at it, and only comes closer. Look away, and it puffs sooner               | Keep looking, and reach it before it is done                 |

Each new attack has a wind-up of its own, in the picture and in the sound. Each of the eight also leaves something of its own as it falls: pages
that flutter, ink, smoke from a wick, a note that goes on.

## Pairs

- **Puddlewick and leaflet.** Its wax sets the page on fire.
- **Slipsmith and puddlewick.** Oil makes a flood of fire out of a line of it.
- **Sloshpot and biter.** The pot fills, and the book strews.

`bestWith` on a foe names its best mate, and `src/sim/company.ts` takes that one first for the same room. In a crowded room it adds
nothing.

## What I found weak when I played, and mended

First round:

1. A burning page lay hidden in the fire that it left where it landed. It leaves it where it leapt off now.
2. That a biter had drunk ink was hardly seen: more ink, and thicker.
3. The dingle was so flat after its drop that it looked like a lost hat.
4. The slipsmith had its dent on the wrong side, away from the wall.
5. As it skidded it stood upright. It lies on its back now.
6. The two feet of the dented slipsmith hung in the air.
7. The dandelord was a bare head on a stalk without its hair.
8. The arms and the tail of the leaflet stuck out of what can be hit.
9. All eight fell in the same way.
10. New attacks sounded like the old ones, and two foes had no voice.

Second round: the omnibus now opens wider before it snaps, its jaws stay within what can be hit, and the smoke of the candle is seen before
the wall. The rest of that round held up.

## Still weak

- The leaflet is tiny. While it burns inside the wax of a puddlewick, the sign above it is seen better than it is.
- The skid of the slipsmith is so fast that few will see its face.
- The omnibus and the slipsmith only changed a little when they just stand there. What is new shows when they move.
- I heard none of the sounds, as there are no ears here. The tests only tell that they are as long as the wind-ups.

## What each costs, and what did not work

Health that bots lost to each one they met, in 120 runs with 700 gold spent (`npm run balance foes`):

| Foe        | Before | Now |
| ---------- | ------ | --- |
| Sloshpot   | 1.7    | 1.6 |
| Biter      | 1.6    | 1.8 |
| Puddlewick | 3.1    | 1.9 |
| Omnibus    | 5.9    | 3.7 |
| Leaflet    | 1.0    | 1.0 |
| Slipsmith  | 1.7    | 1.5 |
| Dingle     | 0.4    | 0.3 |
| Dandelord  | 0.3    | 0.4 |

**So by these numbers the eight are not harder.** The puddlewick and the omnibus even cost less. The likely reasons, which I didn't test: a snap takes the
place of a slam and is easier for a bot to get away from, and wax to both sides puts only half as much on each. The tricks make fights less
samey, but if the castle is to be less easy, somebody has to turn up numbers too, such as the speed of these wind-ups.
The bots don't wonder at anything new, as people do. This was measured just before a burning page began to leave its fire where it leapt
off, and before `main` was merged in.

## What should change in AGENTS.md

Under "A foe":

- `bestWith` names the foe that it does something together with. A room that has one gets the other first.
- A second attack is a word in `foe.attack`. Its poses are `"windup word"`, `"strike word"` and `"rest word"`, its voice gets the word too, and
  it is added to `MORE` in `test/sound/warnings.test.ts`, so that its warning is as long as its wind-up.
- What it does beside its attacks is an "antic" event: shown in `src/draw/effects/antics.ts`, heard in `src/sound/antics.ts`.
- What it leaves behind as it falls is one entry in `src/draw/effects/partings.ts`.

## For whoever keeps the checks

`test/sim/quirks/castle/first.test.ts`, "by a foxglove with goose and mightySneeze", may take 60 seconds of a processor. At GitHub it takes 31 to
46, but with the new foes it took 60.5 and 62 on slow machines, and failed for that. The castle was won each time. The bot thinks some
15% longer there, as it meets the foes in another way and needs 6% more steps. So `stepFurniture.ts` no longer works out the ledges of
the furniture when nobody can stand on them. That takes 10% off, and all goes as before, step for step. I changed neither the test nor its limit.
It is still the test that is nearest to it.

`test/tester/gates.test.ts` may take 5 seconds, takes 5 and more at GitHub, and fails there now and then. It did so on `main` too (`afd9163f`),
and it is no slower with the new foes, so I left it as it is. It should do less, or go into `longFiles.ts`.
