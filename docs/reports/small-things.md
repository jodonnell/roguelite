# Small things

Five findings of the critic's second round, each in a commit of its own. Pictures: `docs/shots/small-things/`.

## What is new

1. **Take It Back** mends half of a hurt at once. Its splinter brings the rest home once it has hit a foe. With nobody left to hit,
   half is all there is.
2. **The pause page** says what the found spell does, under its name. The hint at the top says when to press it, for the two that do
   nothing at any other moment: "Take It Back, right after a hurt", "Encore, right before you strike".
3. **Words at weapons and on lecterns** stay away while there are foes in the room or still to come, and then fade in. The weapon and the
   lectern themselves stay to be seen, and can be taken as before.
4. **Coins and cakes** that fall on spikes hop to the nearest floor beside them. `main` got the same meanwhile, in `src/sim/spikes.ts`, so
   that way stays and mine is gone. Two things are mended in it, see below.
5. **A small gate on the map** marks a locked room as soon as a room next to it was seen, until its last wave has fallen.

## Take It Back, measured

`npm run balance bosses` has no found spells in it. So there is `npm run balance spells` now: each spell against each boss, 120 fights,
2500 gold spent. With the name of a spell after it, only that one, in 20 seconds.

| Fights won with                    | On the `main` I began with | With gear, folk and new foes | With the new bosses |
| ---------------------------------- | -------------------------- | ---------------------------- | ------------------- |
| no spell                           | 35%                        | 30%                          | 44%                 |
| the six others                     | 38 to 53%                  | 38 to 51%                    | 48 to 63%           |
| Take It Back, as it was            | 73%                        | not measured                 | not measured        |
| half at once, half by the splinter | 73%                        | not measured                 | 87%                 |
| the same, and twice the effort     | 58%                        | 63%                          | **76%**             |

- **It is nearer to the others, but still clearly the best of them:** 13 more fights in 100 than the next, Encore, and every one of the 40 against
  the new Tollcrab. 120 fights are good to about 5% either way.
- **Halving alone did nothing:** the splinter flies through walls and always hits a boss. So I also doubled what the spell takes to be ready,
  from 170 to 340, which was the critic's other proposal. More than that changed little (500: 59% where 340 had 63%).
- **For you to decide:** what is left of its lead is that it undoes a whole hit, once at least in each fight. To take that away, the splinter has to
  miss at times, or bring back less than the other half. I left it, as you had said half and the rest. The bot also casts it in time every
  time, which a person won't.
- 340 is about 18 plain blows. A test held every spell to less than 12, and now allows 20 to a reflex, which only this spell is.
  With the most that the old limit allowed, it still won 70%.

## Mended on the way

**`npm run balance` bought next to nothing on the newest `main`.** Upgrades open as a family grows, and the bot shopped for a family that had
nobody in it: 6000 gold gave the same fights as 2500. So the tables by gold spent that were made since that merge are wrong. It shops for an
old family now, for which all upgrades are open.

**The game could stand still for good** in what `main` has for loot on spikes: beside a wall that reaches the ceiling, looking for ground never
ended. I didn't see it in a room that there is, only in one of a test. And what finds no ground beside the spikes now comes to the hero, where it
stayed lying before.

## To know

- The commit "Take back only half..." fails one test by itself: the limit of blows is raised in the commit after it.
- While there are foes, a weapon doesn't say its name, nor that Up takes it.
- The gate on the map has no words. Whether it is understood has to be played. The new arrow of an open way touches it while it pulses.
- The small map has to be found first, so the gate isn't at the top of the screen before that. On the pause page it is.

## For AGENTS.md

- **A found spell** has no entry in "Adding to the game". It should say: `src/sim/spells/` and `src/draw/spells/`. Its `blurb` stands on the
  lectern and on the pause page, so keep it under 60 letters. One that does nothing at most times says in `when` at which it does.
  Measure it with `npm run balance spells <name>`.
