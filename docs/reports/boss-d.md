# The Hundredwight

The moon hung on a line, and at the other end of that line hung he, a hundredweight of iron. One night he slipped off his hook. He
fell into the great scales of the weighhouse, and the moon sank down behind the roofs. There he still sits, too heavy for all that was
ever put in the other pan. The little weights try to lift him every day.

Pictures are in `docs/shots/boss-d/`: the entrance, him thrown, the red air over a pan that he will leap into, him on the hook, and
the end. `fight.mp4` is one fight in three pieces, played by the bot with the bellguard and no upgrades.

## The idea

**What comes down hard in one pan throws up what is in the other,** and the higher the harder it came. The room is the weapon.
He is iron, and only a tenth of a blow gets through to him while he stands. His own weight is what hurts him: so throw him, and he
falls on his head. Then hit him. The crab asks for traps, the pair for turning their attacks, the duck for her stuffing. He asks
for height, and for being in the right pan at the right time.

1. **You throw him.** Climb by the perches, plunge into the free pan, up he goes. From higher up he flies higher, and falls harder.
2. **He throws you.** He has learned it. He leaps into your pan, and what stands in the other one flies up. That is the best place to
   plunge from. The little ones ride on him now, and each time he comes down a wave goes each way.
3. **Neither stays down.** He leaps again and again, and hangs on the hook of the moon to fall on you. Whoever comes down in the other
   pan just as he lands meets him, and he is thrown up again at once.

| Attack               | Safe answer                     | Daring answer                                          |
| -------------------- | ------------------------------- | ------------------------------------------------------ |
| Heave: he hops high  | jump the waves                  | plunge into the free pan just as he lands              |
| Ounces: throws three | step aside                      | hit them back, or let them lie in a pan: it is heavier |
| Whirl: his ring      | get up on a perch, or away      | be over him already                                    |
| Leap: into your pan  | leave the pan, whose air is red | stay near, be thrown up by his landing, and plunge     |
| Hang: on the hook    | go away from under him          | hit him while he hangs, or slam a pan to meet his fall |

An opening can always be forced: the free pan is there at any moment. Nothing has to be waited for.

**Entrance:** the little ones hop in the other pan and can't lift him, for three seconds at most. Walking on for two steps skips it.
**End:** the last blow throws him up to his hook, and he gets hold of it. He is as heavy as ever, so on the other end of the line the
moon goes up, awake, out of the cloud that it slept in. The little ones hop over into his pan.

He comes in the almanac on the page after the last of the three others, and the weighhouse is a boss room like theirs, from which the
castle also takes its lodger.

## What was measured

`npm run balance bosses`, 40 fights in each row, so 15% more or less can be chance. The Hundredwight was measured last. The
three others were measured earlier on the same day, before some 90 more commits of main were merged.

| who plays | gold spent | tollcrab: won | the pair: won | Eiderdowager: won | **Hundredwight: won** | seconds of a fight won |
| --------- | ---------- | ------------- | ------------- | ----------------- | --------------------- | ---------------------- |
| decent    | 0          | 20%           | 55%           | 63%               | **53%**               | 39                     |
| decent    | 700        | 43%           | 68%           | 68%               | **70%**               | 30                     |
| decent    | 2500       | 63%           | 80%           | 83%               | **88%**               | 31                     |
| decent    | 8000       | 88%           | 98%           | 95%               | **85%**               | 25                     |
| mashing   | 0          | 0%            | 0%            | 0%                | **0%**                | -                      |
| mashing   | 700        | 0%            | 0%            | 0%                | **0%**                | -                      |
| mashing   | 2500       | 5%            | 3%            | 8%                | **0%**                | -                      |
| mashing   | 8000       | 23%           | 15%           | 33%               | **0%**                | -                      |

**All nine heroes win** without any upgrade, played by the careful bot. **Mashing never does,** with any of them. A test holds both
(`hundredwightBot1.test.ts` and `2`, about 45 seconds of a processor together).

## Two rounds of looking

The worst that I found and mended: two moons at the end; the end was cut off as it was too slow; he hung before the moon; the red on
a pan he aims at looked like more gold; his waves came before his pan was down; "oof!" lay on his face; chains like dashed lines;
rings in the air where nothing was; he was hit where nothing of him was drawn, or not hit at his arms; and the fight went by the
strength of the hero more than by the height of the fall.

## Weak

- **No person has played it.** Bots know the idea from the start.
- The heroes are far apart. The careful bot wins almost always with the beekeeper, the bellguard and the doorward, in two or three
  of eight fights with the foxglove and warhorse, and in 5 of 24 with the angler. That is few. The test plays those three from seeds
  that are known to be won, or it would take minutes: it proves that they can win, not that they often do. The grandmother is through
  in 20 to 27 seconds, which is too fast.
- **With gold spent, a won fight takes 25 to 31 seconds,** less than the 35 to 55 that were asked for. It is alike with the three others.
- He is only a little harder than the duck for the bot, if at all: 40 fights don't tell. The tollcrab is harder than both, unless a
  lot of gold is spent. As the last of four he may need more, but no blow above 38: two of 39 are the end of the angler.
- I looked at him with the bot at the keys, moment by moment, and heard none of the sounds: this machine has no ears.

## For a person to judge

- Is it understood within ten seconds that one has to plunge into the free pan?
- Is being thrown up by him fun, or a punishment?
- Is "he shrugs it off" clear while he stands, from the small numbers alone?
- Is the end long enough?

## How each sound should be

They are made already, plainly, in `src/sound/foes/hundredwight.ts`. So they should sound in the end:

- **Heave:** a groan that sinks as he goes down on his knees, and a chain that tightens link by link.
- **Ounces:** three small squeaks, each higher, of somebody who is taken by the ring and doesn't want to.
- **Whirl:** a ring scraped back over brass, rising, then three heavy swishes.
- **Leap:** an old spring that is pressed down three times, lower each time.
- **Hang:** a sigh that goes up, full of hope, and the hook rattling along its rail.
- **He comes down:** a dull thud, and the brass of the pan humming long after. On his head: his ring clatters to a stop like a coin.
- **Thrown:** a slide up, the longer the better the plunge was. **Met in the air:** one true, clear bell.
- **He gets up:** three dry joints and a huff. **He slips off the hook:** a small slide down, almost a word.
- **The end:** the hook clicks shut, silence, and then four bells, far apart, as the moon goes up.

## Where a way out fits

The hall is meant to be the end of the fourth part. It has a door mark on both sides, at the level of the floor (the last three rows
before the floor, in the first and the last column). Whoever comes in by one can leave by the other: that side is a flat floor of 8
cells with nothing in front of it. The pans and the middle are taken by the scales, and at the top there is the rail of the hook.

## Changed outside of this job

- `shotWays.ts`, `stepShots.ts`, `shots.ts`: a shot can lie in a pan, where it hurts nobody. `foe.ts`: he keeps his `heft`.
- What the angler has on the boat weighs in a pan too (`greatScales.ts`), and the bot fishes while the Hundredwight is far off.
- `test/bot/`: the bot knows the scales, and thinks ahead with the furniture in motion there.
- `room.ts`: the window also flares for a boss that has said that he gets up. `effects/antics.ts`: his words.
- Two deeds: for him, and a folly for being thrown about. The husband has gossip of him.
- `test/sound/warnings.test.ts`, `scripts/sounds/book.ts`: his attacks are in them.

## Seen on the way

`e2e/castle.spec.ts` ran out of its 90 seconds once on this branch, at the pages after the run, and passed in 60 when it was run again.
It failed in the same place on main (38ca0de2), so I left it as it is. It is close to its limit.

## For AGENTS.md

- **A boss** has no entry. It could say: a foe with `isBoss`, a room of the kind "boss", a line in `almanac.ts` and `WITH_ROOM`, a
  window in `BOSS_WINDOWS`, a deed in `lords.ts`, gossip in `husband.ts`, its room in `scripts/balance.mjs`, and an ending as in
  `geese.ts` or `moonrise.ts`.
- `hurtFoe` changes the speed of a foe. One that flies by its own rules has to keep its speed elsewhere.
- A blow without a kind counts as a "find" for `yields`. Tests that ask what gets through have to say `{ kind: "swing" }`.
- `test/draw/reach.test.ts` allows 22 pixels outside of what can be hit: whatever sticks out needs a box in `parts`.
- Bots that play in a room with moving furniture need `forecast.ts` to move it.
