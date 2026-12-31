# The beekeeper and the doorward

![The beekeeper](../shots/heroes-b/beekeeper.jpg)
![The doorward](../shots/heroes-b/doorward.jpg)
![With a weapon that was found](../shots/heroes-b/found-weapons.jpg)
![Among the heirs](../shots/heroes-b/heirs.jpg)

Both fight in [fights.mp4](../shots/heroes-b/fights.mp4), first she, then he. It has no sound, and its foes were calmed.

Both were made anew after you had said that the heroes are too much alike: each now has an attack, a dash and a defence that no
other has, and neither fights by standing next to a foe and swinging. Both are painted.

## The beekeeper commands, and her bees fight

Her dipper does next to no harm. All she decides is where her five bees are.

|               |                                                                                                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Attack**    | Each stroke sends one bee at whom she points at, up to half a screen away, and turns all that are out to that foe. Held, it sends one after the other. They sting on, also through a guard |
| **Spell key** | The bees lift the foe that they are on. Held, it hangs there and stops shots. Let go, it is flung where the arrows point, and hits all it meets. Those too heavy get one strong last sting |
| **Dash**      | Held, the bees at home carry her through the air, the longer the more there are. Without any she only stumbles                                                                             |
| **Defence**   | Three bees at home take a blow for her. They lie on the floor then, until she picks them up                                                                                                |

- _Strength:_ she hurts from afar and needn't stand still for it. _Weakness:_ the bees that sting can't guard or carry. With more
  than two sent out, the next blow is hers, and she has 80 health.
- The comb at the health bar shows who is home. Its upper row of three is what it takes to guard her.

## The doorward is two heroes, with and without his door

|               | With the door: slow, heavy and safe                                                                                    | Without it: fast, light and bare                                                                              |
| ------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Attack**    | It opens. Light foes go in at the front and fly out behind him, into whoever is there. Shots go through, and are his   | The key: quick and weak. It knocks foes against the door, which throws them back                              |
| **Dash**      | He rides the door as a sledge for as long as the key is held, and bowls light foes over. A jump off it keeps its speed | A plain dash, twice before he lands, and sooner again                                                         |
| **Defence**   | Nothing gets at his back. As he swings, he feels half a blow, and isn't thrown                                         | The door that stands there stops shots. He leaves for it at any time                                          |
| **Spell key** | Sets the door down, also in the air                                                                                    | He bursts out of the door, wherever he was. Each blow of the key winds it up before, and five break any guard |

- _Weakness:_ with the door he is the slowest of all. Without it a blow to him unwinds the door.
- The five lamps at the health bar are those on the door.

**With a found weapon**, each of its swings sends a bee as well. The doorward wears his door on his back and sets it down as
before, but no longer lets anybody in.

Standing still, she has a lick of her own honey, and he knocks at his own door and listens. Without it, he wonders where he left
it. When a run is over, the bees circle over her.

## What I chose

- **The whistle is gone as her main trick.** The first beekeeper hit, went to where the line was good, and whistled the bees home
  through the foe. The magpie's knack in `main` calls back what it threw in the same way, so hers had to go.
- **Her dipper is a little slower than the magpie's knives and does 3, not 2**, as two tests say that nobody stabs as often or as
  weakly as the magpie.
- **Three bees guard, or none.** While any one could, bots came to the boss unhurt. Now the third bee she sends is a decision.
- **A door that isn't wound up is worth little:** a weak burst that leaves him open, and then it sticks for a while. Before, whoever
  only pressed all keys went in and out, was never hurt, and won against every boss.
- **Nobody is flung higher than she can follow**, or a foe could lie where a shut room never opens again.
- **With the door he jumps as all do.** With a heavier jump, or a harder fall, he didn't get through some rooms. Without it he
  jumps higher, turns better in the air and dashes again sooner.
- **The door comes back only by going through it.** Picking it up would have been a second rule for the same key.
- The second hero had to be no animal. All others are where they hit. He is where he was, and that is what the door is for.
- Both use the frame for knacks for all this, not `heroes/styles/`: their attacks and dashes hang together with the bees and the
  door. The numbers for falling, steering and dashing are from the styles.

## What is weak

- **Balance is only sketched.** Bots of the family "decent" played 8 to 12 runs each with no gold, in the castle as it is since
  it is harder. They don't know the sledge, letting in, or flying, so both heroes should be stronger in good hands:

  |           | At the boss | Won |
  | --------- | ----------- | --- |
  | Beekeeper | 92%         | 25% |
  | Doorward  | 42%         | 33% |
  | Bellguard | 88%         | 50% |
  | Miller    | 88%         | 63% |

  So he loses his runs in the rooms, and she hers at the boss. These whole runs were measured before the newest Huffkin and Dame
  Treble came in. Straight at each boss and unhurt, bots now win with her 3% against the tollcrab, 75% in the organ loft and 30% in
  the drying loft. He won nearly always against the tollcrab, and wasn't measured again after that.

- The beekeeper reaches the boss nearly unhurt with bots. If she is too safe, let `DOWN_STEPS` in `bees/guard.ts` be longer.
- The doorward has 128 health, as a test says that the miller has the most, with 130. Once the miller has more, give him 160 or so.
- Letting in and lifting work on light foes only. With a boss, she has the parting sting and he has the burst: fewer choices.
- Neither has an upgrade that is only for them.
- I have heard none of the sounds, only seen that they are made.

## What a person should judge

- Do these two feel unlike each other and unlike the five, within ten seconds?
- Is it clear why a blow got through to her? The comb says it, but does anybody look there in a fight?
- Is it a joy or a surprise that a foe comes out behind him?
- Is the sledge easy to stop in time?
- Is he too slow with his door, for whoever never sets it down?

## The sounds

They are in `src/sound/knacks/` and `src/sound/heroes/`. This is what each `what` of the knacks should sound like.

| The beekeeper | Meant to sound like                                            |
| ------------- | -------------------------------------------------------------- |
| `send`        | "There!": one short buzz that darts up                         |
| `sting`       | A tiny buzz. It is soft, as there are many                     |
| `guard`       | A swarm thrown into something heavy, and a dull thud           |
| `picked`      | Two small notes up: thank you                                  |
| `lift`        | A swarm that strains, and then has it off the floor            |
| `fling`       | A big swish, and the hum falls away                            |
| `crash`       | A body on stone, and then the smack of honey                   |
| `carry`       | The swarm of `lift`, higher and glad                           |
| `tired`       | The hum sinks                                                  |
| `whistle`     | Two fingers in the mouth: up, and a little down again. "Home!" |
| `part`        | A sting with all its might: one short note, down               |

| The doorward             | Meant to sound like                                                    |
| ------------------------ | ---------------------------------------------------------------------- |
| `let in`                 | Hinges, and a gust of air                                              |
| `let out`                | A door that falls shut behind somebody                                 |
| `back`                   | A blow on heavy boards, from behind                                    |
| `sledge`                 | Boards thrown on stone, and then sliding                               |
| `bowl`                   | Skittles                                                               |
| `bump`                   | The sledge stops at a wall, and all that is in his pockets goes on     |
| `slam`                   | Somebody flies against the door, and the lock rattles                  |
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
  changes them. `tales.ts` has lines about both.
- **When they come:** the beekeeper opens with the fifth heir and the doorward with the sixth (`almanac.ts`), after the five.
- **Drawing:** a hero can have a second look for some of the time (`other`), and one for when it has found a weapon (`armed`).
  Both are in `figure.ts`, `hero.ts` and `weapons/weapon.ts`.
- **Tests:** the bots use both knacks (`test/bot/knacks.ts`), and the balance lists both heroes. The one for the jar with a loose
  lid gives its foe more health, as bees felled it from afar.
- **A bug of the bots:** one that thinks ahead told real shots whom they had struck (`forecast.ts`). So a run played again wasn't
  the same, and an eavesdropper's hoot never ended. Only the tests had it, not the game.
- **From `claude/style-magpie`** I took the tests of the rooms and the hints as they are there, where they had just been joined
  with the newest `main`.
- **Gear** is worn in every look that a hero has, so also by the doorward without his door (`hero.ts`).
- **Browser tests that fail now and then at GitHub:** "the music leaves no gaps", "the save lasts" and "it stays small" each failed
  there once on this branch. They passed here each time, and at GitHub in later runs.
- **Seen once:** a long soak had a hero and a biter in a wall, before I merged the traps and the newest `main`. The same castles
  pass since. I haven't found out what mended it.
