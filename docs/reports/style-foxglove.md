# The Foxglove Witch, the caster

She fights from afar, and owns the ground that she has planted. Pictures are in `docs/shots/style-foxglove/lights.jpg`.
`docs/reports/knack-foxglove.md` tells of her as she was before: her garden is as it says there, but her attack and her dash are new.

## How she is played

- **Tap X** throws a small light from the lantern. Three come quickly, then the lantern catches its breath. They don't stop anybody.
- **Hold X** gathers a large light, for a bit over half a second. She walks slowly meanwhile, and loses it if she is hit. Let go,
  and it goes through all foes in its way, throws them back and breaks shots.
- **Aim** with the arrows: ahead, up, slanting, and down from the air. Down and hold in the air is still the plunge.
- **Flowers are her army.** A small light that passes one becomes three. A large one grows, and opens the flower. Both fly on for as
  long again. So plant, then stand where the flower lies between her and the foe.
- **Up close** X is only a push that makes room. If all has gathered, the push hurts, but far less than the light.
- **C is a blink:** into the nearest flower that way, else a short way ahead. Nothing hurts her for a moment as she comes out. The
  fireflies that she leaves behind sting whoever comes after her.
- **She is bad at** being cornered, at taking hits, and at foes that guard or fly at her fast. Her lights go out before they are across
  a screen, so she has to come within reach of her foes.

|             | Before                 | Now                                           |
| ----------- | ---------------------- | --------------------------------------------- |
| Health      | 95                     | 65                                            |
| Speed       | 9.5                    | 9                                             |
| A blow      | 7                      | push 2, small light 11, large light 50        |
| Reach       | 2.5 cells              | small light 12, large 15, more past a flower  |
| Dash        | runs                   | is 4 cells on at once, or in a flower up to 9 |
| Coming down | slowly, with jump held | slower still, and slower without it too       |

**A weapon that she finds** is swung in its own way, but weakly. She throws no light with it. Each swing sends her fireflies from flower
to flower instead, as before. The blink stays. **Upgrades and spells** work with her lights: more helpings take a light on to more foes,
and a found spell is filled by each light, a third for each of three that were one.

## How she does

Bots of the "decent" level, with upgrades for 600 gold, on main just before the four newest heroes came in. The other heroes were
played just before the last time that I made her lights brighter, which changes nothing for them:

| Hero        | Castles won | Got to the boss |
| ----------- | ----------- | --------------- |
| Foxglove    | 37% (of 30) | 80%             |
| Bellguard   | 44% (of 18) | 89%             |
| Grandmother | 83% (of 18) | 89%             |
| Miller      | 72% (of 18) | 89%             |
| Magpie      | 56% (of 18) | 72%             |

- These are few runs, so 10% more or less says nothing. The magpie and the grandmother have their new styles here. The Bellguard and the
  miller are as they are on main.
- **She is still the weakest, near the Bellguard.** The others won more often each time that main moved on, and I made her stronger three times:
  brighter lights, a push that may be gathered, a blink that protects her. I stopped there, as a large light already fells most small foes.
- **Her weak places are the Tollcrab and Huffkin.** Of 48 fights with a boss alone, she won 14 of 16 with the Eiderdowager, but 4 of 32 with
  the other two, and only one of those with the Tollcrab. Both guard, and that stops her lights.
- The bots now gather large lights, but the planner that tries to beat a boss unhurt does not. It beat the Eiderdowager unhurt with her,
  and ran out of time with the others. That was before her lights were made brighter.

## Please judge by hand

- Whether gathering is worth its time against quick foes.
- Whether three small lights and a pause feel like a rhythm, or like a stop.
- Whether the Tollcrab is hard for her or unfair, and Huffkin too.
- Whether the blink goes to the flower that you meant, with three planted.

## Known limits

- In a room with a bend, a blink may put her into a doorway, and so into the next room.
- A small light passes through shots, as only a large one breaks them.

## Changed outside the job

- `src/sim/hurt.ts`, `hits.ts`, `knacks/conjure.ts`: light blows, and a knack may say how much a hit fills a found spell.
- `src/draw/hud/coach.ts`: only a press of the knack's key counts as having used the knack.
- `src/sound/cues.ts` and `src/draw/heroes/figure.ts`: no whoosh and no streak of a staff when she only throws light.
- `test/tester/walker.ts`: the walker would rather stand still than jump with a hero that floats. It gets through every door now.
- `test/bot/`: her plans, and ways through a room for each hero. `duo.test.ts` runs longer, as she takes longer from afar.
- `feel.test.ts` and `own.test.ts` have her new numbers. In `conjure.test.ts` the hero is healed, as she died before it was over.

**Other style branches** touch `hurt.ts`, `coach.ts`, `test/bot/` and `test/sim/rooms/` as well. The magpie's and the grandmother's are joined here already.

## For AGENTS.md

- **A hero's own attack and dash** are in `src/sim/heroes/styles/`, switched on by `ownAttack` and `ownDash` in its stats. A found weapon
  takes the place of the attack, not of the dash.
- **What bots do with a hero** is in `OWN_PLANS` in `test/bot/plan.ts`. Without it they play it like a swordsman.
- **`attack` and `dash` of a hero** are its words on the pause page. Over about 25 letters they shrink or meet the edge.
