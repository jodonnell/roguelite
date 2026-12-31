# Five foes that fly, climb, hang or shoot

![A tape across the room](../shots/foes-new-b/tapewyrm.jpg)
![A chick on its way back](../shots/foes-new-b/battledore.jpg)
![Eight seeds](../shots/foes-new-b/dandelord.jpg)
![An echo that came home](../shots/foes-new-b/eavesdropper.jpg)

![All five, near and at the size of the game](../shots/foes-new-b/painted.jpg)

A clip of all five, 21 seconds: [fight.mp4](../shots/foes-new-b/fight.mp4). All are staged: the hero was put there and moved by a script.

## What there is

| foe          | lives in   | what it asks                                   | surprise                                       | weakness                                         | joke                                    |
| ------------ | ---------- | ---------------------------------------------- | ---------------------------------------------- | ------------------------------------------------ | --------------------------------------- |
| Lonesole     | attic      | Where do I stand, and what is over me?         | It treads on other foes as well                | A blow while it hangs drops it                   | A lost boot that looks for its other    |
| Battledore   | attic      | Can I hit it back once more than it can?       | Its chick flies back at it, and hits others    | Tired with each return, soft once it has missed  | It hits with its own face               |
| Tapewyrm     | library    | Am I as high as it is?                         | It hooks the far wall and comes along its tape | A blow at the tape while it is out makes it snap | It takes your measure                   |
| Dandelord    | greenhouse | Do I hit it now, or wait until it has no hair? | A blow while it is full sends its hair at foes | Bald, and twice as soft                          | A dandy who had never seen himself bald |
| Eavesdropper | bell tower | What about the shout that comes back?          | The echo hits foes as well                     | Its own echo startles it off its rope            | It can't bear to hear itself            |

- **They live in** `atticBeams`, `hungryLoft`, `longShelves`, `bookStairs`, `ribbonShelves`, `bellRopes`, `pendulumLoft`, `twinTowers`,
  `spikeWell` and `toadstools`, mostly in the place of an older foe. `goesWith` pairs each with older ones that it can hit by
  accident, or that keep the hero from standing where it is safe.
- **None fights through stone.** What flies goes home while there is a wall in between, and nobody shoots from out of sight.
- **With the knacks:** the bellguard's bell sends a chick and a shout back to who sent it. The magpie has something to steal from each.

## The two rounds of polish

The first found: fliers stuck behind floors; the eavesdropper too high up to be met; colors like those of the walls; a chick in
front of its racket's face; the boot held up by every ledge; a boot and a gossip that hurt on their way up; fluff that flew over
all that stands on the floor; attacks too slow to ever hit; a racket that rested too long.

The second found: a tapewyrm over a door that never got down to the hero; one that measured the block right before it; its place in
`longShelves`; an eavesdropper that hurt by coming down on a head; shots that the new knacks didn't know; a bald dandelord and a
racket that were too dark to be seen; a tape that never reached the wall it was meant for. All of these are mended.

## The painted window

All five, the chick, the seeds and the shout are painted after `docs/art/standard.md`: a boot of green leather, a racket of honey-colored
wood with blue wings, a plum drum with a jade head, a white puff with a green face, and a violet bat with a trumpet of brass. All
have lamps for eyes, which turn red only for an attack. In looking at them I took away a toe cap that looked like a beak, a belly that
looked like a mouth, and hollows around the eyes of the dandelord that made him dark. His hair is now all gone after he has shot, so
one sees that he is bald. In filming them I found that the boot hurt whoever had just struck it, on its way up. It doesn't any more.

## What is weak

- **They cost little.** With 700 gold spent and a decent bot, each took about 2 health per meeting, before the last changes made them
  faster. A sloshpot takes 2.2, a biter 3.9. That was 36 castles, with 9 to 16 meetings each: too few to be sure.
- They have no champions (`src/sim/champions/`) and take no part in pairs that fight together.
- The bot never plays a rally on purpose, and never stands so that an echo hits somebody. A person will get more out of both.
- The tape is wider and brighter than the wyrm, which is small beside it. In a rest all five are dim, as all foes are.
- What the painting of five more foes costs, ahead of time, isn't measured.

## For a person to judge

- Whether the rally with the battledore feels good in the hand, and how many returns it should take.
- Whether one understands, without being told, that the shout comes back, and that the tape can be hit.
- Whether the boot over one's head is funny or a pest in the third room.

## What I chose, and what changed outside of this job

- `foe.ts` and `hurt.ts`: `onHit`, for what a blow does beside hurting, and `softness`, which `main` had taken out with the old pair of
  bosses. Finds see the harm that was really done, so an echo from the jam jar at a soft foe counts it twice. I left that.
- `stepShots.ts`, `shotWays.ts` and `shots.ts`: some shots go ways of their own (`ownWays.ts`), and a chick can be sent back.
- The browser tests pass here only with the Chromium of this machine, given in a config outside of the repository.
- `sparks/sheet.ts`: a question mark, as words in the air had none. `hatLover.ts` and `story/foes.ts`: a hat and three lines for each.
- `events.ts`: `antic`, for what a foe does beside its moods. `trinkets/index.ts`: what the magpie finds on them.
- `siege.test.ts` asks whether a kind flies instead of naming two. `test/bot/measure.ts` knows who threw what.
- The first merge of `main` left out `src/draw/shots/attic.ts`, and the commit after it adds that. That merge doesn't pass alone.
- `champions/page.ts`: `main` failed at GitHub now and then, in `copies.test.ts`, and my branch in `court.test.ts` too. A test that read
  `champions/leaflet.ts` first left the leaflet out of the list of champions. `createPage` now has a file of its own.
- Once, half-way through, `soak1.test.ts` found "gold out of sight" (seed 7, step 6554). It was gone after the next change, so a
  coin can probably still get lost somewhere. That is for the tester.

## What each should sound like

All have the plain voice of a foe, and `antic` a plain sound.

- **Lonesole:** a lace that creaks as it is wound up, a short whistle down, and the flat clap of a sole.
- **Battledore:** a gulp as it winds up, a twang of gut strings with each hit, higher with each return, and a "peep" from the chick.
- **Tapewyrm:** a ratchet as it takes aim, a steel tape that runs out, a hum that rises while it is taut, and a slap when it snaps.
- **Dandelord:** a long breath in, a dry puff, and, if it is blown bald, a gasp.
- **Eavesdropper:** an ear trumpet that is put to the mouth with a clink, a hoot, the same hoot from the wall, lower and later, and a shriek.
