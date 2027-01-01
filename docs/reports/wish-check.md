# Is each wish true in the game as it is now?

I looked at films and pictures, and measured with bots, in the rules and in a browser. Nobody new to the game has played for this.
One wish didn't hold, the camera, and is mended. Two hold in part and some nearly: see the list at the end.

| Wish                                                      | Holds       | How I saw it                                                                                                           | Done                |
| --------------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------- |
| Camera without snaps and jolts                            | **now**     | In rooms with a corner it leapt by 80 to 140 px in a step. The worst in six bot runs is now 40, not 141                | mended, with a test |
| Exits at a glance, in rooms and on the map                | yes         | pictures: arrows at the doors and on the map, the lord's door in red                                                   |                     |
| Which floors can be jumped through                        | nearly      | `npm run solid` in about 105 rooms: no floor of the wrong look, but some ledges look heavy, most in `atticBeams` (108) |                     |
| Foreground told from what is solid                        | nearly      | the same, and pictures of all rooms. The huge letters of `quietPlease` look solid until they fall, with a red warning  |                     |
| A swing on a chest doesn't miss                           | yes         | 720 swings on and beside chests and jars, all heroes: 4 missed, all facing away from a jar beside them                 |                     |
| Rooms with character, no dead ends, an entrance           | yes         | pictures of all rooms; 600 castles: all begin in an entrance, and each of their 3 or so ends has something in it       |                     |
| The room of sand                                          | yes         | film of `eggTimer`: the sand runs and heaps up. The sand above is still a see-through block                            |                     |
| No trap holds one in damage                               | yes         | bots that play at random, mash keys or stand still: no thing hit twice within 100 steps                                |                     |
| Foes that run aren't tedious                              | yes         | 12 bot runs: none got away for a whole second at a stretch. By the rules, one that is chased tires and lies down       |                     |
| The hunter stays, has its bar, and enters no lord's room  | nearly      | 90 bot runs: never with a lord. It hunted in 103 of 124 meetings; in most others it had just been driven off           |                     |
| It isn't killed by mistake                                | **in part** | 25 of its 34 deaths came after it had given up and was on its way out, some by finds that hit by themselves            |                     |
| Nobody stumbles into a lord's room                        | yes         | every way in has a great door that one opens; 91 hidden ways in 33 castles lead past none                              |                     |
| Punchy numbers, a large map                               | yes         | films; the map is large while Tab is held                                                                              |                     |
| Saved at each door, goes on after a lord                  | yes         | browser tests: closed the page and went on from the last door; beat a lord and came into the next part                 |                     |
| Gold for clearing, and for speed                          | yes         | film: "Cleared +10", "Swift +8"; bots got both                                                                         |                     |
| Faster through cleared rooms                              | **in part** | held one way through every hall: 25% faster in all, but hardly at all in rooms of steps (`longShelves`, `tornDays`)    |                     |
| Blueprints of the part's tier, and rare; one weapon a run | yes         | 600 castles: armor always of its tier, weapons of it or below, at most 1 in each. No weapon changed in 90 bot runs     |                     |
| What is kept after a fall is as told                      | yes         | 25% at first; rule and texts use one number, and the page showed 103 of 412                                            |                     |
| Upgrades dearer by steps, felt at once                    | yes         | every price rises; the page shows "12.4 → 14.4". Whether it is _felt_ only a player can say                            |                     |
| Own attack, dash and defence                              | yes         | nine heroes, each with words, poses and rules of its own                                                               |                     |
| Music slow and sad, a late crescendo                      | not heard   | only read: it swells in the last room before a lord and at the end of his fight                                        |                     |
| Mouse and keys, a button to quit                          | yes         | browser tests with each; Quit is on the title and the pause page. How the mouse feels I can't say                      |                     |
| No heirs or family in words                               | yes         | searched all texts that are shown; a test holds it                                                                     |                     |
| One understands what one chooses                          | nearly      | pictures of all pages, after `plain-words`: hero, find, gear and gate say what they bring                              |                     |

## What the rest would take, by how much a player would notice

1. **Running in rooms of steps.** The extra speed stops 4.5 cells before any edge and isn't there in the air. To keep it over small steps down, or in a jump, changes where one lands: a day, with all rooms tested again.
2. **The hunter's end.** Once it has given up, let finds that hit by themselves spare it, and only the hero's own blows fell it. Small, but a new rule, and its gold would be won less often: yours to decide.
3. **Words on the way into a run.** "Up to the belfry" is the button that goes on, and "You can light now" means "you can buy". Plainer: "Go on" and "You can buy now". An hour, with its pages.
4. **The hunter that leaves.** It should be seen why: a limp, or a word such as "It has had enough". Half a day.
5. **Things that look solid and aren't:** a lighter look for the ledges of `atticBeams`, `bookStairs` and `ribbonShelves`, a rim on the letters of `quietPlease`, and sand above in `eggTimer` that has a surface. A day.
