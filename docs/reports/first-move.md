# Most large monsters get to show what they can do

The `player` bot fought the same 384 rooms before and now, as each of the nine heroes, as strong as one is by then. Large are all
but Alphabite, Dingle, Leaflet, Yolkel and Fortywink. About 2500 large ones fell each time. Goal: 70% wind up, 50% strike.

| Area | Wound up                  | Struck    | Lost in a room, in lives                       |
| ---- | ------------------------- | --------- | ---------------------------------------------- |
| 1    | 41% → **80%**             | 4% → 19%  | 0.022 → 0.020                                  |
| 2    | 53% → **79%**             | 8% → 21%  | 0.073 → 0.074                                  |
| 3    | 52% → **83%**             | 6% → 21%  | 0.054 → 0.058                                  |
| 4    | 53% → **82%**             | 21% → 36% | 0.109 → **0.137**, just over your limit of 25% |
| 5    | 44% → **68%**, just short | 11% → 20% | 0.047 → 0.053                                  |

**Winding up is nearly where you wanted it. Striking is not: one in four, not one in two.** 29% of the large ones fall within 1.5 s.

## The rules now

1. **No blow stops the attack of a large monster; it is only shoved.** Small ones still reel. What only one hero can do and mighty
   blows stop both, and so does any blow at one of a pair that attacks together. The red glow for this is gone.
2. **A monster winds up as soon as it is in sight,** if it has room. It still strikes only once it was seen for half a second.
3. **A large one reels from a blow as long as ever, but a second blow does not make that longer.** The feel of a blow is as approved.
4. **A hit of a common monster takes less:** a fifth of what it did in area 1, three fifths in area 5. Lords, champions, the hunter,
   traps and spikes take as much as ever.

No wind-up is shorter, nobody has more health, and no more attack at once. Ten monsters got small ways of their own.

## Seen, in five of the ten fights that I filmed before and now

The lamp was knocked out of its bow. Now it bows, darkens the room and turns its light on her. On the roof the ram's blow comes down.
![Lamp, before](../shots/first-move/lamp-before.jpg) ![Lamp, now](../shots/first-move/lamp-now.jpg)
![Roof, before](../shots/first-move/roof-before.jpg) ![Roof, now](../shots/first-move/roof-now.jpg)

## Left over, and for you to decide

- **Are hits in area 1 too light?** They are a fifth of what they were. `LEFT` in `src/sim/foes/lighter.ts` is the number to turn.
- Area 4 takes more only by spikes: in 11 of 81 rooms the bot fell into them, before in 5. Its monsters take less, 0.066 and not
  0.088. Spikes vary much from one measurement to the next. Nobody but bots has played this.
- Still seldom seen (wound up, struck): Skylurk 39%, 1%; Gavelkind 40%, 8%; Crumbailiff 57%, 10%; Rubric 59%, 12%.
- Looser tests: a pose may be 30 off its box, not 24 (`reach`); bold rooms strike 1.15 times as often, not 1.25 (`climb`).
