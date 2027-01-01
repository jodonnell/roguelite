# The Tallboyar, reviewed

By the fourteen questions in `docs/design/bosses.md`. Part 1 is about the design, before anything was built.

## What is good, and has to stay

- **Each drawer is a face, and the knobs look at you.** So his mood can be seen on every screen, right at one's feet: that solves the hardest thing about a large lord.
- **What is broken stays so, and a moulding that is won is a floor.** Nobody loses more than a storey. Never give that up, whatever the tests say.
- **All five attacks have an answer that hurts him,** and the sleeve is both an attack and a bridge.
- **Everything can be jumped through from below.** Nobody is squashed, and the camera has an easy time.
- **The climb is short enough.** I let all nine heroes jump up ledges three cells apart: 0.5 to 0.7 s each, the witch slowest. Five of them in
  a storey are 3 s with perfect keys, so about 5 s for a player. The aim of 4 s without a blow is only just within reach: see 2.

## What would go wrong first

**1. One drawer answers everything. To be changed before it is built.** Stand beside a lock, strike it, plunge as the drawer rattles, strike the cuff as it comes: all
without one step. The left side has wide steps and the right one narrow ones, for the same reward, and a blow at either counts for the storey. So
everybody stays at the left, and nobody ever climbs across. _Instead:_ **he covers the lock that is being struck.** A sleeve comes down over it and holds on, and that seen, the
lid of the other lock springs open with a click. The sleeve is stretched then, and is the bridge there. So his own guard shows the way, and
crossing is what the fight is about. Each storey should want it once or twice, no more.

**2. The way up is a pause. To be changed before it is built.** Between two storeys there is nothing to strike for five seconds, and twice that after a fall. _Instead:_

- As a storey is won, all its drawers shoot open from below to the top, and **throw the hero up** with them, half of the way. It is a reward, and the last
  moment of the fight promises the same.
- The knobs can be struck on the way: a little damage, and that drawer shuts its eyes and does nothing for a while.
- Whoever is shaken off lands on a drawer that is still open, two steps down at most. "At most one storey, and mostly two steps" must
  be a rule in the code, and not what usually happens.

**3. "Within its own storey" lets one stand on the moulding and shoot up.** The moulding is a wide and safe floor, and belongs to the storey. The bees
hear their keeper by how far she is to the _side_ only (`HEARS`, 360 px): she could stand right under the lock with all five at work, and the angler and the witch
would do the same. _Instead:_ **the lid hangs on the drawer.** It opens when somebody stands on a drawer beside it, as their weight pulls it
down, and shuts when they get off. This is seen, needs no rule to be told, and is the same for all nine.

## The nine heroes

- **The narrow right side:** a swing takes the hero forward, and a hit throws back, grandmother the most. Measure it: if three blows take somebody
  off a ledge, it is too narrow. I would begin with five cells at the least, and let a lock be reached from both edges.
- **The horse** needs a run-up for all that it does best. Let the moulding be that: a gallop along it, and up with a leap.
- **The miller** has to stand still to wind up his blow, and a drawer under him rattles just then. He needs time for one that is fully wound between
  two attacks on his own drawer.
- **The doorward** sets down a door. Can it stand on a drawer, and what happens to it when that shuts? Decide it now, as he will do it at once.
- **The magpie** jumps twice and climbs walls. That is her reward, but look whether she gets to the hat before its storey is won.

## Smaller things

- **The mothballs** come from up to three screens above. Show where they will fall on _this_ screen, for at least as long as a wind-up.
- **Two warnings at once** on the drawer that one stands on is one too many. Never a shutting drawer and a sleeve over the same row.
- **The lean** is the best of the five: it is the one moment in which the whole hall moves. Let it come first in storey two, alone.
- **The hat** needs somewhere to go. A lip, two shoulders, and a tongue to run along, or it is the one drawer again.
- **The bots** can stand on ledges of furniture (`test/bot/ledges.ts`), but think of them as keeping still, and hardly look for a way up. Build the
  drawers as furniture with `ledges`, and try a bot in the first storey early, or nobody can measure anything.

## Must be changed before it is built

The covered lock that sends one across; the throw at the end of a storey; the lid that hangs on the drawer, and not on the storey.

# Part 2: the first version that can be played

Judged twice: `e4709180`, the first that could be played, and `4b14a168`, which came while I was at it. The numbers are of the second, unless it says otherwise. I played
him only with the keys of bots, and looked at pictures of their fights in the browser (`e4709180`). No hand has played him, and I can't hear him.

**In short: he is the best idea of all our lords, and it works.** Staying away never wins (0 of 54 fights), a fight takes 48 s, and no other lord looks like him.

## The two questions

- **Does one see at a glance what one can stand on? In the two chests, yes, at once.** An open drawer is bright, full of linen and edged with ice, and a shut one is dark and
  flat. Nothing else there looks alike. **At the hat, no:** the lip is the most important step of the last part, and its edge of ice is a hand wide, among
  white teeth, under a moustache that hangs over it. **And the sleeves** are bright and hold well, but one hides the other lock: see 2.
- **Does one want to climb across? Yes.** 47 of 54 crossings went over the bridge and not by the floor, and it was 2.0 s until the next blow counted. It happens once in each chest,
  which is right. His own guard shows the way: keep this just as it is.

## What became of the three

1. **The covered lock that sends one across:** done, and it is the heart of the fight.
2. **The throw at the end of a storey:** done, but it often fails: see 1 below.
3. **The lid that hangs on the drawer:** done, and seen. It is why nobody wins from afar.

He also chose his attacks only when the hero stood still on something, and two times in three the hero was in the air: so he leaned 9 times in 29 fights. That was
my first point, and it is mended already: now it is 68 times in 27.

## With numbers

9 fights with each hero, by decent bots, 5000 gold spent. So 30% up or down is chance for one hero, and about 11% for all.

| Hero        | Seconds | Longest shut | Longest dry | Lives lost | Won     | Won in the first version |
| ----------- | ------- | ------------ | ----------- | ---------- | ------- | ------------------------ |
| **All**     | 48      | 5.2          | 8.6         | 0.9        | **58%** | 79%                      |
| Angler      | 45      | 4.6          | 11.0        | 0.8        | 67%     | 89%                      |
| Beekeeper   | 48      | 7.2          | 9.8         | 0.9        | 44%     | 67%                      |
| Bellguard   | 70      | 5.2          | 10.4        | 0.5        | 89%     | 100%                     |
| Doorward    | 46      | 4.6          | 8.0         | 0.7        | 44%     | 100%                     |
| Foxglove    | 60      | 4.4          | 7.2         | 1.5        | **11%** | 67%                      |
| Grandmother | 48      | 6.4          | 8.2         | 1.1        | 44%     | 44%                      |
| Magpie      | 39      | 4.1          | 7.5         | 1.1        | 56%     | 67%                      |
| Miller      | 44      | 4.5          | 7.6         | 0.4        | 89%     | 100%                     |
| Warhorse    | 42      | 5.6          | 7.8         | 0.7        | 78%     | 78%                      |

Beside him under the roof sits the Eiderdowager, who is won by 16% of the same bots. So he may well stay the kinder of the two, but not by this much.

## The three most important things now

**1. The throw fizzles out, and so the way up is still the longest wait.** In 20 of 47 throws the hero rose less than five cells, in some only one. I looked at two
of them step by step: the hero was still pressing down and attack, and the plunge cancels the throw. That is what everybody does who has just struck the last blow. From the burst to the next
blow that counts it takes 3.9 s, and then 3.1 s, and up to 7. _Instead:_ while he throws, no blow and no plunge begins until the hero is at the top. And aim it: in the same time
steer them gently over the next open drawer. This is the reward of the storey, so nothing should be able to spoil it.

**2. At the moment of crossing, the goal can't be seen.** A sleeve that has grabbed stays stretched for 3.5 s, at the height of the hero, which is just that of the locks. So it lies right across the
second lid, while the bridge lies right under it, in the same green and with the same edge: two bridges, and no lock (`docs/shots/boss-design/tallboyar-at-a-glance.jpg`, top right). _Instead:_
draw the lock that is still to come in front of any sleeve, and let it glint as the other is covered. Give the bridge the color of the cuff, so that it is one thing and the grabbing sleeve another. At the hat,
push the lip out like a drawer: linen over it, ice along all of it, and the moustache behind.

**3. The mothballs are a pause, and the witch has no answer to the rest.** They fall for 10 s of each fight, and hit once in ten fights. He does them as often as his best attacks. _Instead:_ let them
come only together with something slow, such as the lean, where they ask "which drawer?", and never alone after the first time. Foxglove won 1 of 9 and lost the most lives, 1.5: she climbs the slowest and has
to stand still to throw her light. Look at what hits her before anything gets harder. If it is the drawer that shuts, her plunge is the weak answer. Then a light thrown into the rattling drawer should count as one too.

## Smaller things

- **A lock with a crumb left:** in a fight of the first version a lock had 1 of its 100 left for 11 s, as the hero had moved on. A blow that leaves less than a twentieth should break it.
- **The warning of the mothballs** is small grey dots and a dark ring that hangs in the air at the height of one's feet, also where there is nothing to stand on. Put the ring on the drawer or the moulding that will really be hit.
- **The doorward's door** hangs in the air once the sleeve that it stood on is gone (seen at the second chest). Let it fall down to the next thing that holds.
- **His body was flat and dark for a while** in my films, until the painting was there. This machine was busy, so look at it once on a real one: for a lord who is the whole hall it would be a pity at the door.
- **Keep:** the eyes that follow the hero, "shut" and "open" that need no word, the hat, and the nose.
