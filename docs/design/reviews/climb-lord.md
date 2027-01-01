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
