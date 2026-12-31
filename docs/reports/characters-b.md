# Characters of rooms: nine places

While I worked, the session "o-start" passed on a new direction: the rooms feel like boxes with platforms, so build nine of them
anew, in size, outline and doors. That is what this is. It didn't come from you directly, so say so if it isn't what you meant.

| Room            | Size  | What it is now                                       | What one plays with                                                                           |
| --------------- | ----- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `porch`         | 1 × 1 | A house front. The dog is too big to come in         | Ring the bell: the dog lifts its head, with whoever is on it                                  |
| `ribbonShelves` | 1 × 1 | "The Pincushion": a sewing table, and a pit of pins  | Hit the spool: it rolls down, hurts foes, and lays a ribbon over the pit                      |
| `paperVault`    | 1 × 1 | A dovecote where unanswered letters roost as geese   | Hit the pole: its arms swing round, to the chest                                              |
| `pageWell`      | 1 × 2 | "The Swallowed Diary", stuck halfway down a well     | Hit the page: it turns, sweeps foes along, and opens the other way down                       |
| `scullery`      | L     | A sink like a pond, and a tower of plates            | Hit the tap: the suds rise with whoever is on them. Bubbles pop                               |
| `spikeWell`     | 2 × 2 | "The Rose Court", over thorns, with a crypt below    | Hit the buds: branches unfold. When all are open, so is the rose                              |
| `pendulumLoft`  | 1 × 3 | "The Tower That Counts Blows"                        | Each blow moves the hand. At twelve all foes stand still, and the weights change places       |
| `lowGallery`    | 3 × 1 | "The Aunt Who Lay Down": her statue is the hills     | Tickle her sole: she laughs, foes are tossed up, and pearls come loose. Her eyes go after you |
| `paperBridge`   | 3 × 2 | "The Overdue Fleet": a harbor and a great paper ship | Hit the lamp of the lighthouse: its beam goes over the deck and dazzles foes                  |

Pictures and a clip (spool, page, suds) are in `docs/shots/characters-b/`. How the hero moves and hits is as it was.

## What is weak

- Over a door in the floor there is a step that nothing holds up. All rooms have it, so I left it.
- The rock of the harbor and the lower half of the clock tower are still plainer than the rest.
- That a tap, a page or a pole can be hit isn't told anywhere. Only its brighter glass says so.
- Bots don't know furniture. They get through, but never by the rich way.
- Some weapons now stand on shelves that only the furniture leads to. I took that for a good reward.

## What to judge

- Whether the spool, the clock and the tap are fun the third time, or in the way of a fight.
- Whether the clock should stun for this long: 170 steps, for all foes.
- Whether three screens of statue are too long when one comes back through them.
- Whether the rose is worth five blows.

## Sounds

All of these are pushed as `furniture` events, and share one plain sound for now. They should sound like this:

- **Porch:** a small brass bell; a huff of a sleepy dog.
- **Pincushion:** a wooden rumble that gets faster; a thump and a rustle of silk where it lands.
- **Dovecote:** a dry creak of old wood; a honk through paper.
- **Diary:** a great slow page, and a slap where it lies down.
- **Scullery:** a squeak of the tap and a gush; bubbles pop high, each on another note.
- **Rose:** a green creak for each bud, each higher than the last; a soft chord when the rose opens.
- **Tower:** a tick for each blow, lower towards twelve; then one deep stroke, and chains.
- **Aunt:** a giggle in stone, far too low; pearls that patter on wood.
- **Harbor:** a hum of glass when the lamp turns; a short high ring for each foe that is dazzled.

## Outside my job

- **Draws furniture:** `draw/view.ts`, `room.ts`, `lights.ts`, `glass/castle.ts`, `glass/room.ts`, `painters.ts` and
  `characters/character.ts`. Paintings of a room are now in pixels of the whole room.
- **`sim/loot.ts`:** coins stop at a door in the floor, as they fell out of it.
- **`draw/effects.ts`:** dust where furniture moves.
- **`sim/hero.ts` and `thrown.ts`:** from `claude/characters-a`. Landing and calling back are functions of their own now, so that
  furniture can use them. Nothing about them feels different, and main's tests of the hero and its weapons pass unchanged.
- **Tests:** rooms are searched with their furniture in every pose. That a weapon is in reach is now tested there, for all rooms,
  and `test/tester/stands.test.ts` is gone. The tester allows gold that furniture gives. `glass` and `fight` in `e2e/`
  no longer count on a first room of one screen, or on which foe is the first.

`claude/characters-a` is merged in, as these rooms need its furniture, so its nine rooms come along. `claude/depth` isn't.

## A round of the tester through all furniture

`test/tester/furnished.test.ts` plays with the furniture of each room, once per room in the check and as often as wanted with
`SOAK` and `FROM`. In the last 486 runs through 27 rooms it found nothing. Until then it found, and this is mended:

- **The rose** spilled its gold without telling anybody.
- **The harbor:** a slope lay on a hatch, so a jump up through it ended inside of the slope. All rooms are tested for that now.
- **The gallery:** two doors in the ceiling of one screen counted as one, 26 cells wide, and one could come in inside of stone.
  It has one there now. This is tested for all rooms too.
- **The porch:** a head that slipped past a corner got into a slanting ceiling. That was in `sim/body.ts`, and only there is it
  different: nothing else about moving has changed.
- **`test/tester/watch.ts`** wrongly told of foes that fall just as the hero leaves, of finds that last for good, and of finds that
  cost health.

Left as it is, since it isn't my room: in `eggTimer` the sand rises until who stands at its edge, near column 26, has 6 pixels of
the head in stone (`SOAK=1 FROM=3001`). One cell less of wall on either side, in the row over the platform in the middle, is enough.

## For others

- **`claude/space`:** a slope that ends right at an edge throws the hero back up, again and again. My rooms have a flat cell there.
- **`claude/depth`:** light that glass throws ends at the border of a screen. I set the skies of two rooms not to throw any.
- The commits from `08c04cc` to `7533769` don't pass the check, because of a slip in one test. `678f1b8` mends it.
- The browser tests ran here with the Chromium of this machine, as the one that the project pins isn't installed.
