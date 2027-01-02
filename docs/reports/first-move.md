# Most large monsters get to show what they can do

The `player` bot fought the same 384 rooms before and now, as each of the nine heroes, as strong as one is by then. Large are all
but Alphabite, Dingle, Leaflet, Yolkel and Fortywink. About 2500 large ones fell each time. Goal: 70% wind up, 50% strike.

| Area | Wound up      | Struck    | Lost in a room, in lives                  |
| ---- | ------------- | --------- | ----------------------------------------- |
| 1    | 41% → **81%** | 4% → 20%  | 0.022 → **0.034**, over your limit of 15% |
| 2    | 53% → **79%** | 8% → 19%  | 0.073 → 0.077                             |
| 3    | 52% → **83%** | 6% → 21%  | 0.054 → 0.055                             |
| 4    | 53% → **83%** | 21% → 36% | 0.109 → 0.099                             |
| 5    | 44% → **73%** | 11% → 22% | 0.047 → 0.053                             |

**Winding up is where you wanted it. Striking is not: one in four, not one in two.** 29% of the large ones fall within 1.5 seconds of
being seen, and most wind-ups take over one. More needs shorter wind-ups or more health: ruled out.

## The rules now

1. **No blow stops the attack of a large monster; it is only shoved.** Small ones still reel. What only one hero can do and mighty
   blows stop both, and so does any blow at one of a pair that attacks together. The red glow for this is gone.
2. **A monster winds up as soon as it is in sight,** if it has room. It still strikes only once it was seen for half a second.
3. **A large one that is hit at ease is thrown, but collects itself sooner** than a small one.
4. **A hit of a common monster takes less:** a fifth of what it did in area 1, three fifths in area 5. Lords, champions, the hunter,
   traps and spikes take as much as ever. Areas 2 to 5 were measured with slightly harder hits than they have now.

No wind-up is shorter, nobody has more health, and no more attack at once. Ten monsters also got small ways of their own.

## Seen: ten fights filmed before and now, five of them looked through

The lamp was knocked out of its bow. Now it bows, darkens the room and throws up its arms. On the roof the ram's blow comes down.
![Lamp, before](../shots/first-move/lamp-before.jpg) ![Lamp, now](../shots/first-move/lamp-now.jpg)
![Roof, before](../shots/first-move/roof-before.jpg) ![Roof, now](../shots/first-move/roof-now.jpg)

## Left over, and for you to decide

- **Area 1: are hits too light, or is the rest fine?** Two falls into spikes, in one room, make up 0.009 of it; without
  them it is 0.022 → 0.025, but in 17 of 70 rooms instead of 4 it was hit at all. Lower `LEFT` in `src/sim/foes/lighter.ts`
  for less, but a hit there is already a fifth of what it was. Nobody but bots has played this.
- Still seldom seen (wound up, struck): Skylurk 43%, 0%; Gavelkind 49%, 15%; Crumbailiff 66%, 10%; Lumbago 76%, 2%.
- Two tests are looser: a pose may be 30 off its box, not 24 (`reach.test.ts`), and bold rooms strike 1.15 times as often, not 1.25
  (`climb.test.ts`). Measured without the hunter, who did most of the harm along a whole way before.
