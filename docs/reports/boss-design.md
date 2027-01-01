# The boss designer, round 4

Earlier rounds are in git, at "Done: boss-design", "... 2" and "... 3".

## Measured with bots, before → after

Middling bots with one life, 3 fights for each hero before and 9 after for these two. So 10% up or down is chance. "Dry" is the longest wait in
which the lord lost next to nothing.

| Lord             | Seconds     | Can be hit | Longest shut   | Dry           | Won       |
| ---------------- | ----------- | ---------- | -------------- | ------------- | --------- |
| **Hundredwight** | 64 → **49** | 30% → 45%  | 13.2 → **6.8** | 7.8 → **5.7** | 59% → 65% |
| ... bellguard    | 110 → 77    |            |                | 14.3 → 7.7    | 0% → 22%  |
| **Tallboyar**    | 43 → **37** | 55% → 62%  | 4.7 → 3.5      | 7.5 → **6.4** | 59% → 60% |
| ... beekeeper    |             |            | 10.3 → 3.4     | 9.6 → 4.7     | 0% → 67%  |

Left alone: Tollcrab (22% won), pair (33%), Eiderdowager (30%), Bridegone (52%), Stenotaph (89 s, 33%), Nobody (67 s, 37%).

## What changed, and why

- **Hundredwight.** Half of all slams on the free pan did nothing. Now a small one makes him hop and **reel**, which is an opening, and a second one turns him
  over. A pan that is struck while he is in the air waits for him. A little Ounce that is struck home is **hugged** ("there there"), and he forgets the hero.
  In the last third he reels after each leap of his own.
- **Tallboyar.** Who knotted his sleeve down on the floor got a gasping lord, out of reach up there. Now **the sleeve pulls them up** to the next lock. And who stood
  on his sleeve right before the last lock found it shut, for up to 13 seconds: now it is open to them. He hits harder, the higher one has come.
- Somebody's Husband tells of both tricks. `npm run judge beginner` is new, with the part of its health that a lord had left as one fell.

## Beginners

| Lord, by beginners | Tollcrab | Pair | Eiderdowager | Tallboyar | Hundredwight | Bridegone | Stenotaph | Nobody |
| ------------------ | -------- | ---- | ------------ | --------- | ------------ | --------- | --------- | ------ |
| Won                | 7%       | 15%  | 7%           | 11 → 17%  | 7 → 14%      | 15%       | **0%**    | 22%    |
| Left of the lord   | 39%      | 47%  | 53%          | 53 → 49%  | 58 → 46%     | 70%       | 72%       | 53%    |

**Is it right?** Mostly. A beginner gets halfway, and sees the second part of the fight, so a next try is worth it. The Stenotaph is a wall, but it is the last.
**Do they learn?** Too little. The page tells which blow it was, and the Husband has a hint for who asks. Nothing tells the **answer** to the blow that felled one.
Put that on the page, in six words ("The cuff can be struck."), with how far one got. `claude/why-hit` is at that page: I left it alone.

## The new lords

By middling bots, 2 fights a hero, in their last versions.

| Lord            | Seconds | Dry | Won | From afar | Beginners | Verdict                                                                  |
| --------------- | ------- | --- | --- | --------- | --------- | ------------------------------------------------------------------------ |
| **Butlerfly**   | 41      | 3.6 | 65% | **78%**   | 4%        | The clearest idea of all: each dish is an answer.                        |
| **Insomniarch** | 41      | 3.0 | 54% | **56%**   | 15%       | The freshest: holding still is brave. What he does goes by what one did. |
| **Notarantula** | 44      | 3.1 | 76% | 30%       | 30%       | The best choices. Too easy for the last part, even for beginners.        |

- **Butlerfly (vm-start-lord-1).** Staying away wins most, I think because plates come to one there. Let him throw soup or the dome at who stays away. For a second lord he is
  easy next to the Tollcrab (22%), yet beginners lose: the first three plates have to come slower still.
- **Insomniarch (vm-start-lord-2).** Sheep and clocks hit no bot in any fight. Let the sheep come from both sides, or a clock land beside one while he listens.
- **Notarantula (vm-start-lord-5).** The Stenotaph is won by 33%, she by 76%. Not more health: let the tied pages come in the second part already, and the tea hurry her more.

**See it** in `docs/shots/boss-design/`: `hug-and-sleeve.mp4`, `hugs-a-little-one.jpg`, `pulled-up.jpg`. `npm run film hundredwight-hugs tallboyar-knot`.

## What is weak

1. **Nobody has felt this,** and I can't hear the sounds.
2. The Hundredwight still has waits of 6 to 8 seconds for bellguard, foxglove and angler. Aim: 5. All was measured before the last merge of main.
3. His rage is for nothing: in his part of the castle each blow already takes the most that one may, so two fell a hero. He is hard only by that.
4. The Stenotaph is now the weakest: 89 seconds, the bellguard 132, and no beginner wins. It should be next.

**For AGENTS.md:** "**A boss:** answer the questions in `docs/design/bosses.md` first, run `npm run judge <its room>` before and after, and change what `husband.ts` says of it."
