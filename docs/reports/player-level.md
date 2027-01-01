# A bot that plays like a player

`npm run balance me` compares it with the player; its knobs are in `test/bot/playerKnobs.ts`. It learns poses by seeing them, and until then keeps away, hits what is shut and doesn't look behind. `npm run replay <file> habits` tells the same habits of a recording, and which bot is nearest. It fits at the Tollcrab (44% taken off, player 45%) and roughly in hits taken. It presses more keys, falls sooner there (40 s, player 64 s) and fells foes faster with new heroes.

| What it meets                       | Measured                                                                                                                  | How sure                                                  |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| First lord                          | Met in run 11, in the middle (soonest 4). Beaten in run 24 (soonest 19), by 9 of 12 games, mostly in the 2nd to 4th fight | Fair: 12 games of 28 runs                                 |
| Later lords                         | Second met by 6 games, beaten by 5, soonest in run 19. Third met once, not beaten                                         | Weak                                                      |
| What fells it before its first win  | Of 157 falls: hunter 75, Tollcrab 29, biter 19, candleback 12, puddlewick 8                                               | Good                                                      |
| A lord's fight                      | 26 to 46 s, as most are lost early; won ones 20 to 114 s. Nothing counts for 3 to 63% of it, at the Tollcrab 44%          | Good for the bot, but the player's one fight took 64 s    |
| Gold home in a run                  | 110 at first, 260 from run 6, 330 from 11, 800 from 16, 1400 from 21. An upgrade takes 0.6 runs, later 0.4                | Fair. The same without promises, as it never made any     |
| Part of a lord that heroes take off | Beekeeper 43%, doorward 37, foxglove 34, miller 33, angler 32, warhorse 31, magpie 30, grandmother 29, **bellguard 20**   | The last place fair, the order between not: 10 games each |

## What I would tune (`claude/player-level-try`, one commit each)

Taken off the Tollcrab in the eighth fight, with 1500 gold spent: 41% now. These are 18 games each, so 10 points may be chance. How fast the bot learns is a guess, from one real fight with a lord: trust what gets better, not in which run.

1. **After each attack the Tollcrab is out of breath and lies open:** 53%. Then the new sign of an open lord is seen from the first fight on.
2. **Lords have a quarter less health:** 60%.
3. **Lords hurt a quarter less:** 56%.

**All three:** 70%. Of all ten lords, 37 of 90 games beat theirs within 8 fights, and not 18. In whole games the first win comes in run 21 and not 24, the second lord is beaten by 8 of 12 and not 5, and a won fight with the Tollcrab takes 28 s and not 31. Three tests fail there, and rightly: bouncing alone beats the lord of the Waking Room with two heroes, and bees from afar that of the Drying Loft. That needs mending first. **Warnings a third longer hardly helped** (45%), so I took them back: it sees them in time, but doesn't know the answer. If it overlooked less it would get 61%, so clear signs are worth as much as numbers.

## Rules that a player can't see

| Rule                                                                                                       | Shown?                    | I would         |
| ---------------------------------------------------------------------------------------------------------- | ------------------------- | --------------- |
| One hit takes at most 80% of all health, and rage and boldness lift none over 60% (`hurt.ts`, `help.ts`)   | No                        | Keep one        |
| Traps and spikes spare whoever they hit for 2.7 s (`hurt.ts`)                                              | No                        | Show it         |
| After a hit one is safe for 1.1 s, but 0.4 s if it didn't stop the hero (`hurt.ts`)                        | No                        | Take out        |
| Foes stop reeling after three blows; overdue and buttress aren't stopped in their first attack (`hurt.ts`) | No                        | Show it         |
| Few attack at once, and none while the hunter is there (`turns.ts`)                                        | No                        | Keep            |
| A foe that was hit or run into waits a quarter as long (`stepFoes.ts`)                                     | No                        | Take out        |
| The hunter comes sooner with more gold, and learns a trick from each it fells (`hunter/`)                  | Gold yes, tricks no       | Show the tricks |
| Who was run past joins the next shut hall, but not in the first run (`siege.ts`)                           | One more pane at the gate | No exception    |
| In part 1 more foes come with each run lost (`company.ts`, `siege.ts`)                                     | No                        | Take out        |

**For AGENTS.md:** judge difficulty with the level `player`; name `balance me`, `tries`, `journey` and `replay <file> habits`; fit the knobs again with new recordings.
