# Champions, and foes that fight together

![The ten champions, at ease and winding up](../shots/champions/champions.jpg)

A clip of the four pairs and a locked room, 18 seconds: [together.mp4](../shots/champions/together.mp4).

## Champions

Any of the ten foes can come as one: larger, crowned, with a name and a bar at the top. None is met less than two screens from the
start; there it is 7 rooms in 100, and 38 from the seventh screen on, and twice that
in rooms of two screens or more. Every other run meets one. A champion has at most four others with it, and leaves 40 to 55 gold
and always a cake. No blow breaks off its trick: it has to be answered.

| foe        | champion           | trick                                                | answer                                           |
| ---------- | ------------------ | ---------------------------------------------------- | ------------------------------------------------ |
| biter      | Sir Hardback       | Snaps three times, and aims anew each time           | Step aside three times                           |
| buttress   | Old Cornerstone    | Rams to the end of its floor, turns, and comes back  | Jump twice. Then it is dazed for long            |
| candleback | Many Returns       | Blows out its candles: sparks come down in a row     | Go in under them, or cut one                     |
| dingle     | Madam Carillon     | Rings notes out like the points of a star, twice     | Stand between them, step over for the second     |
| leaflet    | Page One           | Copies itself. Copies are worth nothing              | Keep to the one with the crown                   |
| moonbob    | Mother Gibbous     | Sheds stars at the far end of its swing              | Wait where it began, and hit it when it is dizzy |
| omnibus    | The Complete Works | Leaps, slams itself shut, and gusts go both ways     | Jump the gust                                    |
| overdue    | Matron Hush        | Is gone, and comes from behind                       | Turn round, and jump                             |
| puddlewick | Aunt Drip          | Spits three great drops, and the floor burns         | Cut them in the air, or keep to the gaps         |
| sloshpot   | Count Bottomless   | Spits a great ball of ink that bounces along         | Hit it, and it goes back                         |

## Turns

`src/sim/turns.ts`, for all foes but bosses. One of up to three foes attacks at a time, two of up to six, then three. Wind-ups begin
at least 14 steps apart, and no strike comes within 20 steps of another. Who has waited longest is next, and those who wait hop with
impatience. No file of a foe knows of it, so new foes take turns by themselves.

## Pairs

![The four pairs](../shots/champions/pairs.jpg)

- **Air Mail** (biter, sloshpot): the book carries the pot over the hero and lets go. Step aside, or hit the book.
- **Torch** (biter, candleback): the book lights itself and drops embers on its way. Stand between them, or swat it.
- **Pincers** (candleback, buttress): both charge from two sides. Jump, and they run into each other.
- **Bellwether** (dingle, buttress): the bell rides on the ram and rings. Jump between two chimes, or get behind.

A blow to one of the two breaks it off. If it goes wrong for them they see stars, and can be touched without harm.

## Locked rooms

![The second wave is on its way](../shots/champions/gates.jpg)

Three of four castles with a room fit for it have one, never next to the start. The gates come down once the hero is well inside.
There are two waves, or three from the fourth screen on, the last led by a champion. The locks on the gates count them. Rings show for
a second where foes will arrive, never near the hero if there is another place. Then there is a hoard: 80 gold and a cake.

## With finds

No find breaks off a champion's trick: bees and thunder hurt it, and it goes on. A blow by a find parts a pair like any other. A room
counts as won only once its last wave has fallen (`isWon` in `room.ts`), so Auntie Drizzle keeps her umbrella shut until then, and
the hoard keeps clear of her. Bundles come only from treasure rooms and bosses, so none is in a locked room.

## In large rooms, on slopes and with slower foes

- Only foes that are seen take turns, pair up and begin anything, and waves arrive where they are seen (`src/sim/sight.ts`). They
  arrive only where a basic jump leads, as some pillars in the new rooms can't be climbed.
- Gusts, burning wax, bouncing ink and charging pairs follow the ground up and down hill.
- All tricks and pairs were tested with foes at their slowest: they come to an end, and can be dodged.
- Large flashes ask `flashes.ask()`, through the glows of the sparks.
- The banner of the waves goes under the name of a room while that is there.

## Measured, with the bot

- **Waves against the same room without them** (90 rooms, the expert bot, before pairs were made to come more often): 21 seconds
  instead of 11, and 25 health lost instead of 18.
- **Pairs** (the decent bot): one in about three rooms with two foes or more. Most are broken up by a blow before they strike.
- **The same rooms on `main`, without turns and pairs**: with up to six foes there is no difference. With seven and more, turns had
  made them easier, so pairs find each other sooner there. Over 260 such rooms the decent bot now loses 34 health instead of 36, and
  the expert 20 as before. Chance alone makes 1 to 2 of difference.
  Counted again with large rooms and furniture, in only some 45 rooms: 36 instead of 35, and 27 instead of 20, give or take 4.
- **Locked rooms with the new layouts**: the expert bot won 110 of 116, in 33 seconds on average. In five of the other six it gets
  lost in the same room without waves too, mostly in `pendulumLoft`. The sixth, also there, it won once the waves were left out.

## What is weak

- Nobody but bots has played this. The numbers are a first guess.
- Pincers and Bellwether are seldom seen, as few rooms have both foes on one floor: 5 and 6 times in 195 rooms, Torch 48,
  counted before pairs came sooner in full rooms.
- A locked room can't be left, also with little health.
- The window gets bright with each foe that falls, so the last wave stands before more light than the first.
- In a large locked room the first foes may be far apart, and one has to look for the last of them.
- An Overdue uphill of a hero who stands still hovers against the hill and never sweeps, crowned or not. It is so on `main` too.
- Page One is small, and its crown is most of what sets it apart from its copies.

## For a person to judge

1. Do turns feel alive, or do foes seem to queue? `BEGINS_APART` and `LANDS_APART` in `turns.ts`.
2. Is it right that no blow stops a champion's trick?
3. Is a locked room in most castles too many? `ODDS` in `siege.ts`.
4. Are 80 gold for a hoard and about 50 for a champion too much beside the prices of upgrades?

## Changed outside the job

- **`src/sim/hurt.ts`, which was not to be changed.** Only for champions and dazed foes: a champion is thrown less far and stunned
  for less long, its trick isn't broken off, it leaves a reward, and a dazed foe's touch does nothing. For all else it is as it was:
  `test/sim/feel.test.ts` holds the five heroes and their hits to what was recorded on `main`. `hero.ts` is untouched.
- `src/sim/`: `run.ts`, `doors.ts`, `stepFoes.ts`, `shots.ts`, `stepShots.ts`, `room.ts`, `state.ts`, `events.ts`, `props.ts` got lines
  for the new things. `moonbob.ts` takes its height from the foe, and `dingle.ts` says that it needs no turn to help.
- `src/draw/`: `foes.ts`, `foes/figure.ts`, `shots.ts` (its shared part is now `shots/shotView.ts`), `effects.ts`, `view.ts`, `props.ts`,
  and `hud.ts`, which hides the keys while a champion's name is there. `src/sound/play.ts` calls the new sounds.
- Finds: "Applause for a Jester" spares a champion in the middle of its trick, "Pickled Bees" knows the hoard, and `harm.ts`,
  `offers.ts` and `stands.ts` ask `isWon`.
- `turns.ts` shares what counts as seen with `stepFoes.ts`, which had it to itself.
- Tests: `seller.test.ts` clears her room of waves too. `company.test.ts` counts later waves, `testRooms.ts` checks that waves arrive within reach. The bot's `forecast.ts` shared
  parts of foes with the real run, and now copies them. `watch.ts` of the tester counts the gold of champions.

## Sounds wanted

All have a plain one in `src/sound/champions.ts`.

| event                       | should sound like                                                          |
| --------------------------- | -------------------------------------------------------------------------- |
| `crownFell`                 | A small crown spins on stone until it lies still, then a warm chord        |
| `bounced`, `sentBack`       | A wet rubber ball; and a tennis stroke with ink in it                      |
| `splash`                    | A whole pot of ink, with the pot                                           |
| `crash`                     | A cake and a bookend run into each other: dull, then crumbs                |
| `chime`                     | A sheep's bell, in a hurry                                                 |
| `gatesShut`, `gatesOpened`  | Heavy glass on chains comes down, one lock after another; and up, relieved |
| `waveComes`, `arrived`      | A breath drawn in by the room; and a pop with a glint                      |
| wind-ups of the ten tricks  | The foe's own voice, grander, and unlike its common attack                 |
| wind-ups of the four pairs  | Both voices at once                                                        |
