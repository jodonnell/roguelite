# The Bridegone, reviewed

By the fourteen questions in `docs/design/bosses.md`. Part 1 is about the design, before anything was built.

## What is good, and has to stay

- **The sentence.** "Pounce on the kettles that he drags behind him, and he falls flat on his face." One laughs, and knows what to do.
- **A fall costs time and not the fight.** The awning throws one back up, and no stretch is asked for twice.
- **The boots go for whoever stands far away,** and each part has a verb of its own: pounce, cut, be there first, hit back.
- **He doubles back past the hero.** That is the best moment of the whole chase: make it happen often, not only when he is pressed to an end.

## What would go wrong first

**1. Nobody can reach the kettles. To be changed before it is built.** He runs a little faster than this hero, and the kettles run with him. But a
pounce is slower than running. I measured it: run, jump, plunge, half a second in all.

| Hero        | A pounce gets | Running gets | Ten cells take |
| ----------- | ------------- | ------------ | -------------- |
| Miller      | 171 px        | 204 px       | 1.5 s          |
| Doorward    | 176 px        | 210 px       | 1.5 s          |
| Grandmother | 189 px        | 225 px       | 1.4 s          |
| Beekeeper   | 217 px        | 258 px       | 1.2 s          |
| Bellguard   | 240 px        | 285 px       | 1.1 s          |
| Angler      | 253 px        | 304 px       | 1.1 s          |
| Magpie      | 315 px        | 375 px       | 0.9 s          |
| Foxglove    | 423 px        | 423 px       | 1.2 s          |
| Warhorse    | 288 px        | 216 px       | 1.0 s          |

So whoever is behind him stays behind him, and the one thing that the fight is about works only as he comes past. _Instead:_ **the string has slack.** He
bolts, the kettles lie there for about half a second as the string pays out, then it snaps tight and they jump after him. Those who came near as he
panted are beside them just then. That is seen, heard (a rattle, and a twang) and gives each bolt its chance, for the slowest too.

**2. It is a walk with a fight now and then. To be changed before it is built.** Ten cells are 1 to 1.5 s in which nobody can strike, in each bolt, and he leaves again
as one arrives. The judge won't call that "shut", as a blow _would_ count: so look at "a blow every" and "longest dry". _Instead:_

- Bolts of six or seven cells. Ten only as he changes houses.
- He pants for a time that begins **when the hero is there**, and is long enough for the slowest blow: the miller's takes 33 steps, and more if he
  winds it up. He bolts after that, or after he was hit hard, and never as an answer to being reached.
- **No half blows for those who are near.** Whoever catches him as he runs has done the very thing that is asked. Half is for what comes from more
  than five cells away.
- The leg with the kettles under his arm takes the main answer away and gives nothing for it. Give that leg the boots, always.

**3. The bees and the horse.** Both break the rule "a little faster than this hero".

- A bee loses its way when its keeper is more than 360 px to the side for a tenth of a second (`HEARS` and `LOST_STEPS` in `knacks/bees/bee.ts`). He bolts 600 px:
  so the bees on him may be lost each time, and they are nearly all of her damage. Shorter bolts mend most of it. Let honey stick to the kettles too.
- The horse speeds up to twice its pace. If his speed comes from `stats.speed`, she runs him down at once, and if it comes from how fast she is now,
  galloping is of no use. Take `stats.speed`, and let her catch him: but then a trampling is one good blow, and not one in every step.
- The same for the doorward's ride, the miller's roll and the magpie's dash: to catch him so is right. Measure whether it is all they ever do.

## Smaller things

- **Three parts, each with a new verb, and five attacks** is a lot for 35 to 60 s. Drop the wet sheet first: cutting the line is enough for part 2.
- **The pots are a guess** unless the right one coughs as soon as he is in. Let the warning last as long as _this_ hero needs to get there, and half a second more.
- **Posts:** there must always be one within four cells of the hero, or part 2 is a walk back.
- **"Nothing comes from out of sight"** is hard in a hall of three screens. Let each part stay within one screen, and the boots only fly when he is seen.
- **The last gable** is right: a chase has to end with somebody who can't run any more. Let the kettles there fly slowly the first time.

## Must be changed before it is built

The slack in the string; bolts of six or seven cells, and a rest that begins when the hero is there; no half blows from near.
