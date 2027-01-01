# The Bridegone: a lord that runs away

**Who.** A bridegroom, as thin as a ladder, in a tailcoat and a stovepipe hat that still smokes. A hundred years ago he climbed out of a window
on his wedding day, and has run over the roofs ever since. The kettles that friends tie to a wedding coach are still tied to him, and clatter after him wherever
he goes. Whoever comes after him must be from the bride's family. At the end he learns that she had climbed out of the other window.

**Silhouette.** All legs: knees higher than his waist, tails that fly behind, a bent hat, and the string of kettles. No other lord has a tail on the ground.

**The idea in one sentence.** _Pounce on the kettles that he drags behind him, and he falls flat on his face._

## The place: three screens of roofs, the same from either end

Near house (two slopes, a ridge, two chimney stacks), a yard with lines of washing, far house (as the first, mirrored). Two gaps between them.
Under a gap hangs an awning: who falls in is thrown back up, higher than they jump, for a little health that never is the last.
So a fall is time lost, and is even a way up to the washing. He goes on only when he is cracked: no stretch is asked for twice because of a jump.

**Nobody is left behind.** He runs a little faster than _this_ hero does, and only to a place some seven cells off. There he throws something, or
he stands and pants until one is near. If nobody comes he comes back to look, and only goes ahead. Two places that
are good for him are always there, and he takes one that leads past the hero if he is pressed to an end: he doubles back.

## The chase

| Part             | New                                                                                | What one does                                                                     |
| ---------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 1 The near house | the kettles on the ground, and the chimneys that he stops on                       | strike the kettles; a blow at a stack has him hop down                            |
| 2 The washing    | he runs on the lines, out of reach                                                 | **cut the line** that he is on: strike either post, and it goes slack             |
| 3 The far house  | he dives into one chimney and comes out of another, which coughs and shakes before | **be there before him**, and strike that pot: he shoots out and lands on his back |
| 4 The last gable | nowhere to run. He turns round and whirls the kettles about him. Short, a quarter  | **strike the kettles as they come**: they wind round his own legs                 |

After a fall on his face he carries the kettles under his arm for one leg of the way, and hugs them: that is seen, heard (it is quiet) and means "not now, something else".

## Attacks, and what answers them

| Attack          | Warning                                      | Strike                                           | The answer                                                                               |
| --------------- | -------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Old boots       | pulls one out of his coat, and swings it     | three to five boots in a bow to where one stands | strike one back: it hits him on the hat, and he sits down. Or go under them, towards him |
| Cold feet       | turns round, lowers his hat, scrapes         | runs at the hero, kettles in the air             | over him, and down on the kettles                                                        |
| Out of the pot  | the pot shakes and coughs, its rim glows red | he shoots out, and soot with him                 | strike the pot first. Or wait beside it, as he sticks at the waist for a second          |
| The long string | kettles lifted, one slow turn over his head  | they go round him twice, low and high            | strike them back, or get in close under the string                                       |

Bolting hurts nobody. Each of his bolts can be stopped by the kettles, and a blow at him as he runs counts half.

## The nine

- **Miller, doorward, warhorse** (slow): he is only as fast as they are. Each wide or heavy blow reaches the kettles from behind; they gain most by posts and pots, where one stands and waits.
- **Grandmother, angler:** the reach gets the kettles from two cells off. **Bellguard:** all of it plainly; the bell stops cold feet.
- **Magpie:** quick enough to be there before him, and stabs his back as he pants. Her blows are small, so the flat on his face is hers.
- **Foxglove, beekeeper** (from afar): lights and bees sting him as he runs, for half. Boots are aimed at who stands off, so they too go for kettles.

## The fourteen questions

1. **Tests** the plunge and the timing of it on something that moves, and hitting things back. Both are taught below.
2. "Pounce on the kettles." They are the loudest and brightest thing about him, and lie still for half a second as he bolts, until the string is tight.
3. He can be hit all the time but while he is in a flue, which is under 1.5 s. Aim: longest shut under 2 s.
4. Aim: dry under 5 s. Seven cells are a second even for the miller.
5. All four have an answer that hurts him.
6. Kettles, then the line, then being there first, then hitting the kettles in the air. What is new comes alone; the old stays as it was.
7. Each has a wind-up of half a second or more, with a pose and a sound. Nothing comes from out of sight.
8. Boots and cold feet look for who stays away; half blows make it long. Aim: a third.
9. See above; to be measured.
10. Aim: 35 to 60 s. Each answer is worth about three plain blows, so daring is quicker.
11. Mashing finds him gone. The kettles have to be hit while he runs, not while he pants.
12. The place is the fight: stacks, posts, pots, and which side one comes from.
13. Each thing that hits has one shape and one cause: a boot, himself, soot, a kettle.
14. Where he runs to depends on where one stands, so it is never the same; one can learn to cut the way instead of following. The first bolt can be caught.

**Beside claude/climb-lord:** that one stands still and is a place. This one is never where one is.

## What became of the review

Followed from `docs/design/reviews/runaway-lord.md`:

- The string has slack: the kettles lie still for half a second as he bolts, and then it snaps tight, with a twang.
- Bolts of six or seven cells. He goes farther only as he changes houses.
- His rest begins when the hero is there, and ends after the slowest blow, or once he was hit hard.
- Half blows only from more than five cells away.
- With the kettles under his arm he throws boots, always.
- The wet sheet is gone. The right pot coughs at once, for as long as this hero needs to get there and half a second more.
- Three short lines of washing, so there is a post within four cells. The first swing of the kettles is slow.
- His speed comes from `stats.speed`, so a galloping horse catches him.

Done in another way:

- **He strikes more than the design had.** The first version was won nearly always, in 22 seconds. So he attacks as soon as he gets somewhere, may run back at
  whoever comes after him from his second part on, and throws a boot over his shoulder as he runs.
- **The planks are gone.** They only filled the gaps that are there to be leapt over, and the awnings already do for who misses.
- **He doesn't run into chimneys.** It was never clear why one stack stopped him and another didn't. He hops down from them when he is struck.
- **Honey doesn't stick to the kettles.** With bolts this short the bees keep up; measured below her others.

## The second part of the review: played

What was asked for, and what it is now, in 36 fights of middling bots, each of which went on to the end:

- **Fewer falls that are earned:** 6.5 in a fight and not 12, and he lies there for 24% of it and not 43%. After a fall he has the kettles under
  his arm for three runs, and nothing fells him. A boot hit back only has him reel. The last that he throws is a white slipper, which is slower,
  and fells him. He takes little as he stands, and much as he lies there.
- **One long run in each part,** to the next house, for 2 to 3 seconds. He is hardly faster than the hero, and slower once he is far ahead. He
  carries his kettles at first, and then they slip out from under his arm.
- **Two ways after him:** the washing springs, and whoever runs on it is nearly half as fast again. The awning in the gap throws one up there, for
  a bruise. A test holds fast that a miller who takes the washing comes more than a cell nearer to the kettles than one on the roof.
- **The last gable** begins at a quarter of his health. He whirls first, and his own string is the one thing that fells him there, once the
  kettles have gone over him. That part takes 6 seconds.
- **To be found against the roofs:** his trousers are gold and no longer teal, and the camera looks ahead of him as he runs.

**What isn't there yet:** a bot that forgets all about kettles, posts, pots and short cuts wins 44% and not 50%, in 47 seconds and not 46. That is
worse, but not clearly so: 36 fights can't tell these two apart. Whoever runs after him and strikes meets his kettles anyway. The bots don't know
the way over the washing either: I tried to teach it to them, and they fell over him no more often. So it takes a hand on the keys to say whether
choosing is felt.
