# Traps, and ten rooms made around them

![Breakfast for the Brave, once it is awake](../shots/traps/late-breakfast.jpg)
![The Shelf That Can't Stop](../shots/traps/long-fall.jpg)
![Soup of the Day](../shots/traps/soup-well.jpg)
![The Choir That Forgot Its Song](../shots/traps/lost-song.jpg)
![Quarter Past Never](../shots/traps/quarter-past.jpg)

A clip of four of them: [traps.mp4](../shots/traps/traps.mp4). All of these are staged: the hero was put into the room.

## What there is

**Ten traps**, one file each in `src/sim/traps/` and `src/draw/traps/`. Only the hero sets them off, they hurt foes about
twice as much, and never outside of their box. Each warns first, and has an answer. None fells a healthy hero at once.

| Trap            | What it does                                                                   | The answer                                             |
| --------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------ |
| Tumbling Tomes  | A row of books comes down behind whoever goes by                               | Run, or swing at it and it falls the other way         |
| Overboil        | Soup rises in a pot                                                            | Climb, or strike the tap                               |
| Tolled Floor    | A bell takes away the blue panes or the green ones                             | Look at the bell, or strike it when it suits you       |
| Forgetful Choir | Four bells scream when struck out of order                                     | Follow the thread on the panel                         |
| Ruckus Rug      | A rug with a painted chest on it rolls itself up over whoever is on it         | Leave it or jump. What was swept under it is gold      |
| Proofreader     | A quill underlines you, and strikes out the whole line                         | Jump or drop out of the line, best with foes in it     |
| Early Toaster   | Toast jumps out of the floor                                                   | Pass when it has popped, or bring it on with its lever |
| Snapfolio       | A great book shuts on who stands on it                                         | Leave in time, or strike it with a foe on it           |
| Quarter Hand    | The hand of a clock goes on by an eighth with each tick, and shows where first | Stay behind it, or strike it back the other way        |
| Burning Glass   | A lens follows you, stops, and burns there                                     | Walk on, or tip the lens over with a blow              |

**Ten rooms of the kind "trap"**, two or three in each castle, never on the only way to the boss. The first treasure lies behind
one of them where that fits. Seen once, they have a pair of jaws on the map.

| Room                           | Shape, in screens | What it is                                                               |
| ------------------------------ | ----------------- | ------------------------------------------------------------------------ |
| The Shelf That Can't Stop      | 2 by 1            | To cross in time                                                         |
| Soup of the Day                | 1 by 2            | It floods                                                                |
| The Floor of Two Minds         | 2 by 1            | The floor goes                                                           |
| The Choir That Forgot Its Song | 2 by 1            | A riddle. Each right bell brings back some of the light                  |
| The Good Room                  | 2 by 1            | It looks like a treasury, and isn't                                      |
| The Proofreader's Study        | An L of 3         | A trap and the largest company of foes                                   |
| Breakfast for the Brave        | 2 by 1            | A dare: a trove, and four toasters and a lens that wake when it is taken |
| Mind the Pages                 | 1 by 2            | A climb over books that shut                                             |
| Quarter Past Never             | 2 by 2            | Round the inside of a clock                                              |
| Always Noon                    | 1 by 2            | A hothouse that the sun never leaves                                     |

**A trove** (`*` in a picture) holds 150 gold and a bundle of finds.

**Tests.** `test/sim/rooms/unhurt.ts` tries out keys in the real game until each of the five heroes gets from each door to each
other unhurt, and to the reward. Every door is in reach in each state that a trap can bring a room into.

## What I chose

- A dare is over after a while: the traps get tired, so nobody has to run from them for good.
- The books hurry while one is far ahead of them, and are then at one's heels at a bit less than a slow hero's speed.
- Traps are dimmer while they do nothing and there are foes, so that the foes are the brightest.
- Trap rooms and treasures only go where the boss is still the farthest. A castle is laid out in about 2 ms that way, as before.

## With champions, waves and pairs

- Champions are met in trap rooms too, with at most four others. A trap hurts one at its trick, but neither throws it nor breaks that off.
- The copies of Page One are worth nothing, whoever tears them. They came back as real pages when one left the room; now they stay copies.
- A trap that hits one of a pair parts the two. A foe that is thrown up gives up its turn.
- A room of waves is never a trap room.
- The Proofreader doesn't take aim while a champion is at its trick or two foes are at something together. Over 24 fights each in its Study,
  the expert bot lost 23 health as drawn and 19 with a champion, the decent one 20 and 26, and both won all of them. No pair came
  together there in any.

## What is weak

1. **All traps share one plain voice.** Wind-ups differ in pitch and in how they knock, but no strike sounds like its trap.
2. In a dark room, the ledges in Mind the Pages are all much alike, and the way up isn't seen at once.
3. The panel of the choir waits until the name of the room is gone, so the riddle is not there for the first three seconds.
4. The Proofreader is easy to forget in a large fight, as it is at the edge of what is seen.
5. The seam between two screens is seen in the great windows and the clock. claude/depth is to mend it.
6. A trap's drawing was held against its box by eye, not by a test as with foes.
7. That each hero gets through unhurt was shown by a search that knows what comes. No person has tried it.

## What a person should judge

- Whether the falling books are exciting, or just a run to the right.
- Whether anybody reads the thread of the choir without being told.
- Whether 150 gold and a find are too much for the dare, or too little.
- Whether two or three such rooms are right for a castle of this size.

## How each should sound

The plain voices are in `src/sound/traps.ts`, and wait for claude/sound.

Each trap sends `{ type: "trap", trap, act }`, with the acts `windup`, `strike`, `blow`, `right`, `prize`, `solved` and `woke`.

- **Tomes:** a creak of a shelf, then a run of dull thuds that gets nearer. The last book claps shut.
- **Overboil:** a lid that rattles faster and faster, then thick glugs. The tap squeaks, and it drains with a gurgle.
- **Tolled Floor:** one low toll for the blue panes and one a third higher for the green, then hinges.
- **Choir:** each bell hums a note of its own. A wrong one shrieks, the right four together are a chord that stays.
- **Rug:** a sniff under the rug, then a flap and a slap. The gold beneath it jingles.
- **Proofreader:** a dry tut, the scratch of a nib, and one hard stroke.
- **Toaster:** a ticking that gets faster, and a spring with a ping.
- **Snapfolio:** pages that rustle, a breath, a slam.
- **Quarter Hand:** slow ticks, a cog that winds up, and a heavy clunk with a whoosh.
- **Burning Glass:** a thin whistle that rises, and a sizzle.
- **A trove:** silver that rings when hit, and a crash of plates when it breaks. **A dare that wakes:** a cheerful breakfast
  gong, much too loud.

## Changed outside of my job

- **Rules:** `castle.ts` and `company.ts` (where trap rooms go, and how many foes they have), `color.ts` (a riddle brings back
  color), `finds/offers.ts` and `pickledBees.ts` (a trove has a bundle, and bees), `props.ts`, `hits.ts`, `room.ts`, `run.ts`,
  `events.ts`, `state.ts`, `doors.ts` and `rooms/template.ts`.
- **`hero.ts`, `hurt.ts`, the stats of the heroes and `own.test.ts` are those of main.**
- **Drawing:** `view.ts`, `effects/traps.ts`, `effects/loot.ts`, `hud/map.ts` (the jaws), `things/props.ts` and
  `sparks/wrecks.ts` (the trove), and ten files in `glass/characters/`, with `library.ts` for what the rooms with books share.
- **`lecterns.ts`:** a room that is won leaves a spell only where no trap reaches.
- **`roomName.ts`** tells whether it is shown.
- **`furniture/sand.ts`:** the rising sand pressed a champion at its edge into the stone. Now it is pushed inwards.
- **Tests of the knacks** (`duo`, `duet`, `siege`) relied on the castles that the seeds had before there were trap rooms.
- **Sound:** `traps.ts` and its line in `play.ts`. A trove breaks as a chest does.
- **The tester and the bot** know what traps pay and which panes they lay.
- `AGENTS.md` says how to add a trap and a trap room.
