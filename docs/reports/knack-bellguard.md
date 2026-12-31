# The bellguard's bell, and the frame for all knacks

![The bell rings](../shots/knack-bellguard/ring.jpg)

A clip: [bell.mp4](../shots/knack-bellguard/bell.mp4), a little slower than the game.

## How to play him, in three lines

1. **V** ducks into the bell. As long as it shines, whatever hits it makes it ring: that stuns all that is near and sends shots back.
2. A blow or a shot that is caught puts a toll into your weapon, up to three. The next blow spends them all, and goes through guards.
3. Hide too long, and the bell is knocked over your eyes: no harm done, but you stumble about, and the tolls are gone.

## What there is

- **The ring** frees him at once, gives his dash and air jumps back, and throws him up again if he is in the air or on spikes. It breaks
  wards and jars, and puts burning wax out. Running into a foe rings too, but only a real blow gives a toll.
- **The mighty blow** is 1.7, 2.3 or 3 times as hard. With two tolls it rings where it lands, with three in all of the room.
- **Out of a dash** he slides in the bell and bowls over what he meets. **In the air** he drops, and lands with a dong that stuns.
- **The boss** loses the strike that he catches. Its flung bell flies back at it, and its knell is silenced.
- **Huffkin and Dame Treble** are cut off by a ring too, and are out of breath then, so blows do double. Their notes can be sent back.
- **Every weapon** can be charged. A pretzel is one blow on both its ways, and the woodpecker's pecks are one for half a second.
- Small bells over his head and at the health bar count the tolls, and show how long they last. The hint at the top shows V first.

![Under the bell with what he holds](../shots/knack-bellguard/weapons.jpg)
![Three tolls](../shots/knack-bellguard/three-tolls.jpg)
![The boss gets its bell back](../shots/knack-bellguard/boss.jpg)

## What I chose

- He is let out at once when it rings, so that catching is an attack and never a wait.
- A late catch costs no health. He is who people play first, so the simple use, hiding, always works once.
- His plain swing, jump and dash are as they were, as the user loves them. They differ once V is pressed during them.
- Whoever is stunned can't hurt him by touch.
- Shots that he sends back do twice the harm.

## What the bot says

I taught the bots to duck, on the ground only, and with a player's bad timing (`test/bot/ducking.ts`). Over 60 runs with 600 gold
spent, the expert beat the boss in about 3 runs of 10 with the bell, and in 2 without it. To the decent one it makes hardly any
difference. That is close to chance, so the bell is at least no burden and not too strong. The bots hardly ever slide, drop or save
tolls up, so they say nothing of what a master does. Next to the others he is in the middle (14 runs each), and the miller is far ahead.

## What is weak

- The pair of bosses came in at the very end. The rules with them are tested, but I have not looked at many pictures of that fight.
- The clapper, held back fully, with three tolls hits about nine times as hard as a sword. It takes three catches and a long wait.
- Fireflies: the bell takes V, so a bellguard who has them can't send them out until claude/spells gives them another key.
- The hint goes away once V was pressed, also if nothing rang.
- In a crowd, rings, stars and stunned foes can be a lot to look at.

## For a person to judge

1. Is the time to ring (11 steps, a fifth of a second) right for a beginner? It is `RING_WITHIN`.
2. Does being knocked blind feel funny, or only like a punishment?
3. Is it fun to save three tolls up, or does one always spend the first?
4. Does the slide get used?

## Sounds, for claude/sound

They are "knack" events, each with a `what`. Plain sounds are in `src/sound/knacks/bellguard.ts`.

| what           | should sound like                                                         |
| -------------- | ------------------------------------------------------------------------- |
| duck, rise     | A heavy bell put down on the floor, and lifted: a dull clunk, a scrape    |
| caught, ring   | A sharp tick of metal, then a clear, proud, long bell. The best of all    |
| toll 1, 2, 3   | A small bell in the blade, each higher than the last                      |
| mighty 1, 2, 3 | The blow with a bell in it: deeper and longer each time. 3 is a cathedral |
| knocked        | A cracked pot that is hit, with no ring to it                             |
| dong           | A deep bell that is dropped                                               |
| bowled         | A skittle that is hit by a bell                                           |
| faded          | A small sigh of metal                                                     |

## The frame for all five

`AGENTS.md` tells how a knack is made, and `src/sim/heroes/knacks/knack.ts` when each part is called.

- `hurtFoe` takes the kind of the blow before the push, and `hitIn` takes it as `kind`. A thrown weapon is a "throw", soup and shots are "shot".
- `knack` in a hero's file is the hint at its key, also on the page of a pause. Without it nothing is shown.
- `weaponGlow`, `isBlind` and `isCovered` in a hero's glass are there for any hero.
- The drawing of a knack stays when the weapon changes.

## Changed outside the job

- `hero.ts`, `run.ts`, `doors.ts`, `hurt.ts`, `strike.ts`, `hits.ts`, `thrown.ts`, `stepShots.ts`: they call the knack. A blow no longer ends a
  longer stun early.
- `src/draw/hud.ts`, `hud/coach.ts`, `pages/pause.ts` of claude/pages: the gauge and the words for V.
- `src/draw/shots.ts`: a shot that was turned back glows gold, not red.
- `src/draw/heroes/figure.ts` and `moves.ts`: poses, a glow and a cover for knacks.
- `src/sim/foes/treble.ts`: she stops her chord when Huffkin was kept from his. Else a ring at the wrong time left her singing for ever.
- `test/bot/` of claude/rooms: the bots can duck.

## Not done

I could not tell the other sessions about the new order in `hurtFoe`, so it is written here and in the commit of the merge.
