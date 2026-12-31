# Happenings

Put off: the castle holds too much already. The rules are built and tested, the rest is a first draft.

Small odd events in one or two rooms of a run, once there is peace. Each asks for something by plain moves, can be ignored
without harm, and leaves something for the rest of the run.

## The ideas, the best first

This order is a guess from the rules and the words. Nobody has played them yet.

| Happening             | What happens                                                                 | What comes of it                                                        |
| --------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| The White Flag        | The last foe of a room gives up                                              | Let it go, and it brings a cake when you are about to fall              |
| Somebody's Seventh    | A bear and a duck keep a chair free at a birthday. Sad                       | Sit through the song and blow out the candle: you get up once           |
| Speak Now             | A corkscrew weds Salt and Pepper, and waits for an objection                 | Swing: salt on your shoulder, sharper blows. Keep quiet: gold by post   |
| The Pig Who Lends     | 50 gold now, 65 later                                                        | It takes 13 a room. The next heir owes the rest ("The Pig Remembers")   |
| A Matter of Honor     | A glove asks for a duel: strike when the cloth lands                         | A harder first blow. It comes back with its right hand                  |
| Boo, Again            | A ghost in a pillowcase whom nobody fears                                    | Jump: it scares your next foes. Strike: you float with the pillowcase   |
| Hold This             | A hatstand leaves you a parcel, and doesn't come back                        | It heals at the lord's, less for each knock                             |
| One Turn Left         | A music box dancer has one turn left. Sad                                    | Dance along, or take the key: a quicker dash, the dance gives more      |
| Free to a Good Home   | Seven years of bad luck look for a home                                      | Flowerpots fall, mostly on foes. After three homes only on foes         |
| Moving Day            | Furniture walks out, and the stool is too slow                               | Wait with it: one more jump in the air. Or rob the wardrobe             |
| Going, Going          | An auction against a vase. A jump is a bid                                   | A find nobody knows. Without the vase it is easier, and dearer          |
| A Likeness            | An easel shows a pose, and you do the same                                   | A good picture gives health, a bad one harder blows                     |

The Glove, Hold This, the Seventh and Free to a Good Home change in a later castle, and the pig sends its bill.

## What is built

- **Rules**, in `src/sim/happenings/`: all twelve and the pig's bill, with 94 tests in `test/sim/happenings/`. The first heir meets none,
  and none comes again in the next castle. What the family knows is kept in the save as `lore`.
- **Sounds and effects:** a first version of each, in `src/sound/happenings.ts` and `src/draw/effects/happenings.ts`. Nobody has listened to them.
- **Pictures**, in `src/draw/happenings/`: a first version of all figures, the speech, the card and who follows the hero.
- The testers play with happenings on, and found nothing wrong.

## What is missing

- **The pictures were not judged.** The game was started in a browser and eight of the thirteen were opened there without an error, but
  nobody has looked at the figures or played one through on the screen. No round of criticism was done, and there are no shots.
- The Seventh, the pig, its bill and the White Flag were not seen in the browser at all. The Glove needs 12 cells of floor, and didn't
  fit in the one hall where it was tried.
- The browser tests were not run, nor all unit tests again after the pictures were added.
- The full run of unit tests before that had one failure: `test/tester/gates.test.ts` took too long on this VM. It does so without this work too.
- The newest `main` is not merged in.
- What they give was never balanced.

## If they come back

- They are on for everybody from the second heir on. To merge this with none of them, take `lore: from.lore` out of `src/session/game.ts`.
- Begin with the first five. One in a castle, not two, would leave it an event.
- Changed outside: `run.ts`, `state.ts`, `events.ts`, `hurt.ts`, `legacy.ts`, `almanac.ts`, the boons of the folk, `view.ts`, `play.ts`, and the testers.
- For `AGENTS.md`: "A happening: `src/sim/happenings/` and a test. Who takes part is drawn in `src/draw/happenings/`. What lasts is a gift in `gifts/`."
