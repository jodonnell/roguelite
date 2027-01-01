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

# Second part: played

Judged at 75a84845, one commit after "Playable". The numbers come from `npm run judge longRoofs` (nine fights for each hero, three from
afar), and from 36 fights of my own (four for each hero, the same bot, its health refilled, every step counted). I watched four films of
him from the browser. They were all played by bots, and I can't hear him: how the twang and the cough sound is for somebody with ears.

![From the top: the first fall and the blows at him as he lies, the washing, the pots, the last gable](../../shots/boss-design/bridegone-at-a-glance.jpg)

**In short:** it is no longer a walk with a fight now and then. But it is not yet a chase with decisions either: it is a **beating with short
runs in between**. He lies flat on his face for 43% of the fight, and a run lasts 0.8 s. He is funny, clear and fair, and nobody is left
behind. What he needs now is fewer falls that are earned, and longer runs.

## Is it a chase with decisions?

- **A chase: half.** He bolts 14 times in 41 s, for 0.8 s each. He pants for only 4% of the time, as he is mostly felled before he gets to it.
- **With decisions: hardly.** I had the bot forget all it knows of his falls: the kettles, the posts and the pot that coughs. It fells him
  just as often (11.1 times a fight, against 11.9), in the same 41 s, and would have won 23 of 36 fights instead of 27. Who doesn't choose gets nearly the same.
- **The choices are all there,** though, and can be seen: step on the kettles, hit back a boot, cut the line, smoke him out. They only have to matter.

## What became of the three

1. **The kettles can be reached: mended.** Every hero trips him, 1.5 to 4 times a fight; the miller, who never could, 2.2 times.
2. **The walk: mended.** Somebody is near enough to strike him 61% of the time. The longest time without a blow is 3 to 5.5 s, and no wind-up
   began more than 12 cells away in 306, so nothing comes from out of sight.
3. **Bees and horse: mended.** The beekeeper wins 78% with a blow every 0.1 s, and no longer than 3.3 s without one. The horse wins 78% in 34 s.

## With numbers

"Falls", "lies" and "a run" are from my own fights, all else from the judge.

| hero        | seconds | won | lives lost | longest dry | falls | he lies | a run | from afar      |
| ----------- | ------- | --- | ---------- | ----------- | ----- | ------- | ----- | -------------- |
| miller      | 40      | 56% | 0.8        | 3.0         | 11.2  | 43%     | 1.1 s | 54 s, 0 of 3   |
| doorward    | 48      | 78% | 0.7        | 5.5         | 13.5  | 41%     | 0.8 s | 65 s, 1 of 3   |
| grandmother | 43      | 89% | 0.3        | 3.0         | 14.5  | 51%     | 0.7 s | 58 s, 2 of 3   |
| beekeeper   | 51      | 78% | 0.6        | 3.3         | 11.5  | 42%     | 0.8 s | 55 s, 2 of 3   |
| bellguard   | 64      | 44% | 1.2        | 4.0         | 15.5  | 41%     | 0.7 s | 104 s, 1 of 3  |
| angler      | 37      | 67% | 0.8        | 4.4         | 10.8  | 42%     | 0.8 s | 92 s, 1 of 3   |
| magpie      | 38      | 89% | 0.3        | 3.2         | 9.5   | 47%     | 0.7 s | 52 s, 2 of 3   |
| foxglove    | 48      | 56% | 0.8        | 5.2         | 11.2  | 37%     | 0.8 s | 65 s, 0 of 3   |
| warhorse    | 34      | 78% | 0.8        | 4.1         | 9.0   | 41%     | 0.8 s | 36 s, 3 of 3   |
| all         | 45      | 70% | 0.7        | 4.0         | 11.9  | 43%     | 0.8 s | 58 s, 12 of 27 |

Four or three fights are few: read the last column, and the falls of one hero, as a hint and no more.

## The three most important things now

1. **He falls by accident.** 12 falls a fight, one every 3.5 s, and 62% of all damage is done while he lies there. The most falls come from
   boots hit back (4.4), which any swing does, and from any hard blow on a chimney or a line (2.1). The kettles, his own idea, are only 2.5.
   A joke told twelve times is none. _Instead:_ 5 or 6 falls, and him down for a quarter of the time. After each fall he can't be felled again
   until he has done one whole run. A blow at him on a chimney only has him hop down. A boot hit back staggers him; only the **last** of a
   throw, which flies slower and looks different, fells him. Take as much of his health away as the fight would get longer by.
2. **The runs are too short to be a chase.** In 0.8 s nobody picks a way: one holds the key and strikes. The great leaps over the gaps, the
   awnings and the ridge are all there and hardly matter. _Instead:_ one long run in each part, of 2 to 3 s, at the crack, when he changes
   houses anyway. The string is taut all the way, he throws boots back, and there are two ways after him: over the washing or the chimneys
   (quicker, and one comes down on the kettles), or along the roof (safe, and one arrives as he pants). Then the short bolts as now.
3. **The last gable is the weakest part, and ought to be the peak.** It lasts 4.7 s, and the whirling kettles 1.6 s, with 0.0 hits in a fight:
   most never see what he was built up to. _Instead:_ begin it at a quarter of his health, not at 15%. He whirls first, always, and isn't
   felled before the kettles have gone over once. Being tied up in his own string is the one way to fell him there: then that is the end of the joke.

## Smaller things

- **Only mashing** (run at him, jump if he is high, strike without a pause, dodge nothing) brings him down in 34 of 36 fights, but costs
  4.9 lives, so only 5 are won. Four of those are the magpie's, in 25 to 30 s: all of its fights. The first point would mend that too.
- **The bellguard** has the longest fight and wins the least (64 s, 44%), though he fells him most often. Look at him again after the first point.
- **From afar** the miller and the foxglove won none of three. It's good that afar isn't the easy way; it shouldn't be hopeless either.
- **His teal coat on dark teal roofs** is hard to find as he lies there among sparks and numbers. The white hat is what one sees: let it roll off,
  and give him a pale edge as he lies.
- **He is half out of the picture** at the end of a run now and then, at the edge of the screen. Let the camera lean towards him.

## What has to stay

The kettles that lie still and then snap tight; that he looks back, and comes back for who is slow; the line that sags under him and drops him;
the red of his wind-ups, which is seen at once on these dark roofs; his words ("so this is the knot"); and that no hero is left behind.
