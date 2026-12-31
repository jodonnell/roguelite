# The Miller as a juggernaut

He is the slowest and by far the toughest. He strikes seldom, and each blow is an event. `docs/shots/style-miller/blows-and-roll.jpg`
shows all of it.

## How he plays

- **Hold the attack (X), and let go.** The stone goes up, over his head, and back down behind him. It flashes at each stage, and he can walk
  and turn meanwhile. When he lets go, the blow comes at once.

  | Stage | Held for            | Does | What it is for                                                         |
  | ----- | ------------------- | ---- | ---------------------------------------------------------------------- |
  | Shove | a tap               | 7    | gets a foe out of the way, quickly                                     |
  | Heave | a fifth of a second | 20   | the blow that you liked: it lands as soon, and hits as hard as before  |
  | Quake | 0.75 of a second    | 44   | breaks guards, throws small foes into others, and shakes the floor (8) |

- **Small hits don't stop him** in a blow, a roll or a plunge. They hurt all the same, and leave him safe for a shorter time, as he isn't
  thrown clear. What takes more than 12 throws him back like everybody.
- **He rolls on his stone (C)** instead of dashing. It gathers speed, runs over small foes, and is hard to steer: holding against it only
  brakes. Hold the key to roll on. Jump makes it hop, and the attack ends it in a blow. He bounces off walls, champions and all that is heavy.
- **Flour (V)** sets up the big one: a quake that lights a cloud makes the boom more than twice as strong. He can throw it while he waits.
- **What he is bad at:** getting anywhere, getting away, hitting twice, and all that flies.

## What I chose

- **His own stone turns by holding V now,** as holding the attack is for the blows. With a found weapon it is as it was.
- **He jumps nearly as high as the others.** Lower, and he can't get up 3 cells at his speed, or over the tollcrab. What is low is all
  the rest: he falls faster and steers less in the air.
- **Two rooms are changed:** a ledge of `cellarBend.ts` and one of `porch.ts` are a cell wider, as nobody at 6.8 could get up there.
- **180 health and not 200,** as with 200 he won far too often.
- His plunge does 20 and not 28, for the same reason.
- After a heave he rests twice as long as he did.
- Found weapons are swung as before. Only his own stone has the three stages.

## How often he wins

Castles won by the bots of a decent player, on this branch:

| Hero          | for 600 gold | for 1800 gold |
| ------------- | ------------ | ------------- |
| Miller        | 5 of 40      | 5 of 10       |
| Miller before | 7 of 24      | not played    |
| Bellguard     | 1 of 16      | 2 of 10       |
| Grandmother   | 2 of 16      | 3 of 10       |
| Magpie        | 1 of 16      | 2 of 10       |
| Foxglove      | 0 of 16      | 0 of 10       |

This was before the gear, the harder castle and the new boss fights came into `main`. With those, for 600 gold, he won 1 of 16, the
Bellguard 4 and the Grandmother 2.

So he is no longer far ahead for little gold. For much gold he may still be, but ten castles are few. The others are as in `main`,
without their new styles, so all five should be played against each other once those are merged. Before her new fight, the Eiderdowager
was his easiest boss.

The bots hold the stone back and roll. They don't use flour yet, so a person gets more out of him.

## What I touched outside of him

- The frame for all five is `claude/styles`: `src/sim/heroes/styles/`.
- `poise` in `stats.ts`, for every hero: up to how much a hit doesn't stop it.
- A found spell is earned by the time that a blow really takes, and not by that of the weapon. Else taps would fill it at once.
- The coach counted any "knack" event as the use of the knack. Now it has to be on its key.
- `test/sim/rooms/tries.ts`, new in `main`, takes the stats of whoever tries, and no longer one slow hero for all.
- `npm run balance heroes miller` plays one hero alone.
- `feel.test.ts` and `own.test.ts` changed for the Miller alone.

## What should change in AGENTS.md

- **A new point, "A style":** a hero's own attack and dash are one file and one line in `src/sim/heroes/styles/`, and its stats `ownAttack` and
  `ownDash` name it. `style.ts` says when each part is called. A blow with other numbers than the weapon's is begun with
  `startBlow(now, {...})`. Whoever asks for the numbers of a blow reads `blowStats(hero, stats)`, and not `stats`.
- **At "A hero":** what its buttons do is told in `attack` and `dash`, for the pause page and the coach.
- **At "A room":** every hero has to get through, also one that runs at 6.8 and jumps at 20.7. `test/sim/movers.ts` finds out who has the hardest
  time, and the tests of the rooms try each of those.
- **At "A foe":** what is to be jumped over has to be cleared by the Miller, too.
- **At "Tests":** a bot plays a style by its plans in `test/bot/plan.ts`. A tap is `attackFor: 1`.

## For you to judge

1. Is the shove of any use, or do you always hold?
2. Is 0.75 of a second for the quake worth the wait in a crowd?
3. Is it clear without the coach that V is to be held for the stone to turn?
