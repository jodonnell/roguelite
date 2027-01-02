# Huffkin and Dame Treble, as a player lives through the fight

1. Huffkin waddles up to me, the Dame hops along behind him. I hit him at once, and it counts: every blow does, always.
2. He scrapes the floor and runs. I jump him. He skids to a halt close behind me, dizzy, and I get some blows in.
3. She leans over me already. I run out from under her, she smacks down flat, and I hit her where she lies. Then both pant.
4. He coughs up dust. I strike a ball of it back, he chokes, and is flat as a pancake. Blows count half as much again then.
5. Her notes rain down and stay in the floor, now gold. I knock one out, and it floors whoever of the two is nearest.
6. I keep at her for a few seconds, and she topples with a clang. That is what blows in a row do. He steps in for her at once.
7. He pumps her, and three waves roll along the floor. I jump each, and hit both in between.
8. A third of them is gone. "Your fault!" They brawl, belly against tin, and hurt each other. I join in.
9. They have made up, and it is another fight: one on each side of me. He shoots her to the ceiling, and she comes down on my head.
10. **I stand at her side. He comes running, I jump, and he runs right into her. They brawl again, and I did that.**
11. One falls. The other puts on what is left of the partner, and goes on alone: he hops on her pipe, she yodels high and low.

**Would I fight it again?** Yes, for 10: two bosses whom I get to fight each other.

## Before, and now

By the `player` bot, 3 fights a hero before and 6 now. "Lives" is how many health bars it lost. A tenth up or down may be chance.

|                                                 | Before        | Now                                |
| ----------------------------------------------- | ------------- | ---------------------------------- |
| Seconds in the mean (shortest, longest hero)    | 101 (43, 118) | 61 (33, 85)                        |
| Lives lost, and fights won                      | 3.5, 7%       | **1.5, 39%**                       |
| Part of the time in which a blow counts in full | 52%           | **96%**                            |
| Longest time in a row in which none does        | 4.9 s         | 2.1 s: the one that is left mourns |
| Longest time in which the bot did them no harm  | 12.4 s        | 10.0 s                             |

Thrown out: blows that count for an eighth, and the second rain of notes. The three waves come further apart, so that one hit doesn't
lead to the next. The rope and the umbrella are still there: 60 and 58 s. **See it:** `docs/shots/pair-fight/before.jpg` and `now.jpg` (brawl, brawl, notes, she lies there), or `npm run film duet- meets-huffkin-miller`.

## Weak

- **Staying far off is still about as good as daring.** They come nearer now, but a middling bot wins 93% either way.
- **Only striking, with eyes shut, wins 7 to 11%,** nearly all with the angler and the doorward. Before: none. The test passes, just.
- **Foxglove (33 s) and war horse (42 s) are done too soon,** and the magpie won none of 6. More health would hurt those who are weak.
- For some heroes the bot did no harm for up to 12 s. The two could be hit then: it kept away.
- Might alone (a bell, a thrown anvil) fells one again only once it has got to an attack. That is hard to see.
- Nobody has heard the new sound of the brawl, and no browser test was run.
