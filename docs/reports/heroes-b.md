# The beekeeper and the doorward

![The beekeeper](../shots/heroes-b/beekeeper.jpg)
![The doorward](../shots/heroes-b/doorward.jpg)
![With a weapon that was found](../shots/heroes-b/found-weapons.jpg)
![Among the heirs](../shots/heroes-b/heirs.jpg)

Both fight in [fights.mp4](../shots/heroes-b/fights.mp4), first she, then he. It has no sound, and its foes were calmed.

## What there is

- **The beekeeper** has five bees. Each blow of her dipper that lands sends one of them to that foe, where it stings on and on,
  also through a guard. The spell key whistles them home, and on their way they go through everything between the foe and her,
  and put out shots. So she hits, goes to where the line is good, and whistles.
  - _Strength:_ she hurts from afar, and what guards itself is stung too. _Weakness:_ her dipper is weak, and a blow to her
    scatters the bees. Without them she has little.
- **The doorward** carries a door, which hits hard and slowly. The spell key sets it down. With only its key in his hand he is
  quick and weak, and each blow of the key winds the door up, wherever it is: a lamp lights on it for each, five at most. The
  spell key again, and he bursts out of the door, from wherever he was. Wound up five times, nothing keeps it out.
  - _Strength:_ he is in two places, and the door stops shots. _Weakness:_ a blow to him unwinds it all, and he has to choose
    where he will want to be before he knows.
- At the health bar are the bees that are home, over those that are away, or the five lamps.
- **With a found weapon**, the bees follow whatever she hits with. He wears the door on his back. Set down, it leaves the weapon
  as it is and makes him quicker, and the weapon winds it up.
- Standing still, she has a lick of her own honey, and he knocks at his own door and listens. Without it, he wonders where he
  left it. When a run is over, the bees circle over her.

## What I chose

- The second hero had to be no animal and like no other. All others hit from where they stand, so he hits from where he stood.
- The door doesn't wait: he can come out at once, with a small burst. The bees never fight unless she has hit something.
- He only ever fetches the door by going through it. Picking it up again would have been a second rule for the same key.
- More than one foe hit at once turns the lock only once. Else a crowd would wind it up in two blows.
- The approved heroes' times, reach and damage are untouched. `own.test.ts` holds them fast, so I dropped my own test of that.
- I pushed only `claude/heroes-b`, as the task says, although the cloud session names another branch of its own.

## What is weak

- Bots played 20 runs with each hero, in the way of `npm run balance`, with the pair of bosses in the game:

  |           | At the boss, no gold | Won, no gold | At the boss, 600 gold | Won, 600 gold |
  | --------- | -------------------- | ------------ | --------------------- | ------------- |
  | Beekeeper | 40%                  | 15%          | 65%                   | 25%           |
  | Doorward  | 55%                  | 10%          | 60%                   | 25%           |
  | Bellguard | 65%                  | 30%          | 90%                   | 35%           |
  | Miller    | 95%                  | 10%          | 100%                  | 40%           |

  Both come to the boss less often than the others. The bots whistle and burst by simple rules, and 20 runs say little. I'd
  rather have a person play them than raise the numbers for bots.

- With many foes close together, it is hard to see which of them a bee is on.
- The doorward's burst goes to both sides alike, and doesn't show beforehand how far it will reach.
- I have heard none of the sounds, only seen that they are made.

## What a person should judge

- Is it understood within ten seconds what the spell key does? A hint says it until it was used once.
- Is it fun to whistle, or is it a chore? Is five turns too long to wait with a boss?
- Is it clear where he is after a burst? The doorway that closes where he left is there for that.
- Is he too slow with the door in his hands, for whoever forgets the spell key?

## The sounds

They are in `src/sound/knacks/` and `src/sound/heroes/`, and should sound like this:

| `what`                   | Meant to sound like                                                    |
| ------------------------ | ---------------------------------------------------------------------- |
| `whistle`                | Two fingers in the mouth: up, and a little down again                  |
| `sting`                  | A tiny buzz that goes up. It is soft, as there are many                |
| `set down`               | Heavy boards on stone, and the latch falls shut                        |
| `knock`                  | Something thrown hits the wood                                         |
| `turn 1` to `turn 5`     | A lock that clicks, higher each time. The fifth rings out: it is ready |
| `unwind 1` to `unwind 5` | The spring runs back, longer the more there was                        |
| `leave`                  | A breath of air where he was, under the burst                          |
| `burst 0` to `burst 5`   | A door thrown open, with more boards, glass and bass for each turn     |

Hurt, she gives a short "oh!", and the hive hums angrily. He grumbles "hrmpf" through his beard.

## Outside of my job

- **Rules:** `stats.ts` has `bees`, `beeDamage` and `doorDamage`, and the whetstone raises both. `hurt.ts` can sting past a guard
  (`stingFoe`), and what happens when a foe falls is now a function of its own. A run has a copy of its stats, as the door
  changes them.
- **Drawing:** a hero can have a second look for some of the time (`other`), and one for when it has found a weapon (`armed`).
  Both are in `figure.ts`, `hero.ts` and `weapons/weapon.ts`.
- **From the bellguard's knack:** I built on `claude/knack-bellguard`, and have merged it as it was when it was done.
- **Bots:** they use both knacks (`test/bot/knacks.ts`), and the balance lists both heroes.
- **Not mine, but seen:** the browser test of the long fight once ran out of its 30 s on a slow machine at GitHub, and passed
  in the runs before and after.
