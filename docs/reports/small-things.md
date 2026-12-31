# Small things

Five findings of the critic's second round, each in a commit of its own. Pictures: `docs/shots/small-things/`.

## What is new

1. **Take It Back** mends half of a hurt at once. Its splinter brings the rest home once it has hit a foe. With nobody left to hit,
   half is all there is.
2. **The pause page** says what the found spell does, under its name. The hint at the top says when to press it, for the two that do
   nothing at any other moment: "Take It Back, right after a hurt", "Encore, right before you strike".
3. **Words at weapons and on lecterns** stay away while there are foes in the room or still to come, and then fade in. The weapon and the
   lectern themselves stay to be seen, and can be taken as before.
4. **Coins and cakes** that fall on spikes bounce to the nearest floor that can be reached and has room to stand, on a way without stone if
   there is one. If there is no floor at all, they come to the hero.
5. **A small gate on the map** marks a locked room as soon as a room next to it was seen, until its last wave has fallen.

## Take It Back, measured

`npm run balance bosses` has no found spells in it. So there is `npm run balance spells` now: each spell against each boss, 120 fights,
2500 gold spent. With the name of a spell after it, only that one, in 20 seconds.

| Fights won with                    | Before the last merge of `main` | After it   |
| ---------------------------------- | ------------------------------- | ---------- |
| no spell                           | 35%                             | 30%        |
| the six others                     | 38 to 53%                       | 38 to 51%  |
| Take It Back, as it was            | 73%                             | not played |
| half at once, half by the splinter | 73%                             | not played |
| the same, and twice the effort     | 58%                             | **63%**    |

- **It is nearer to the others, and still the best of them.** 120 fights are good to about 5% either way.
- **Halving alone did nothing:** the splinter flies through walls and always hits a boss. So I also doubled what the spell takes to be ready,
  from 170 to 340, which was the critic's other proposal. More than that changes little (500: 59%).
- The bot casts it in time every time, and a person won't. If it is still too good in the hand, the next thing to try is that the splinter
  can miss, or that it brings back less than the other half.
- 340 is about 18 plain blows. A test held every spell to less than 12, and now allows 20 to a reflex, which only this spell is.
  With the most that the old limit allowed, it still won 70%.

## Mended on the way

**`npm run balance` bought next to nothing on the newest `main`.** Upgrades open as a family grows, and the bot shopped for a family that had
nobody in it: 6000 gold gave the same fights as 2500. So the tables by gold spent that were made since that merge are wrong. It shops for an
old family now, for which all upgrades are open.

## To know

- The commit "Take back only half..." fails one test by itself: the limit of blows is raised in the commit after it.
- Coins and cakes keep away from narrow floors between spikes, so that nobody is lured there. On its way off the spikes, one flies through
  stone only if there is no free way at all.
- While there are foes, a weapon doesn't say its name, nor that Up takes it.
- The gate on the map has no words. Whether it is understood has to be played.

## For AGENTS.md

- **A found spell** has no entry in "Adding to the game". It should say: `src/sim/spells/` and `src/draw/spells/`. Its `blurb` stands on the
  lectern and on the pause page, so keep it under 60 letters. One that does nothing at most times says in `when` at which it does.
  Measure it with `npm run balance spells <name>`.
