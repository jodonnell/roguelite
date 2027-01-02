# The Circumspect, animated

It does with its own legs now what a pencil in the air did for it: it stands on its needle and swings its pencil leg all the way over its head. No red, no dashes and no line that hurts are left. Get in to its foot, or get away: that is the whole rule.

![before](../shots/anim-circumspect/before.jpg)
![now](../shots/anim-circumspect/now.jpg)

1. **Walk:** it strides like compasses over a map: one foot stays, the other swings past it, and its head looks where it will land.
2. **Turn:** it turns around its point, in 14 steps, with its whole body.
3. **Waiting:** it polishes its eyeglass, round and round, or paces a little with its legs.
4. **Notice:** it snaps shut and shoots up tall. Its eyeglass jumps.
5. **Aim:** it opens wide, bends down to look along its leg, and taps once, right before the toes of whom it is after.
6. **Lift:** the leg goes back under it and up behind. It looks after it, and then at the hero, with its chin down.
7. **Last sign:** it jerks back and its eye goes wide, always 12 steps before the blow, with the same knock and chime.
8. **Swing:** in 11 steps over its head, slowly for a moment and then all at once, with a yellow smear. Only the pencil hurts.
9. **Stuck:** it lands too hard, its legs slide apart, and it is giddy. It pulls three times, harder each time, and takes more harm meanwhile.
10. **Free:** the leg flies out, and it gathers itself. By a wall or under a low ceiling it lifts its leg otherwise, so that it stays in sight.

| | before | now |
| --- | --- | --- |
| size (what can be hit) | 104 x 246 | 138 x 322 |
| health, harm by touch, gold | 34, 12, 15 | the same |
| wind-up | 1.07 s | 1.3 s |
| outline changed by the end of the wind-up ("told") | 14% | 28% |
| outline that moves while it waits ("alive") | 12% | 34% |
| `player` bot against one: health lost, time | 6.6, 9.4 s | 1.3, 8.9 s |
| against two at once | 6.0, 9.6 s | 3.8, 10.1 s |
| a frame with five of them: script | 3.0 ms | 3.1 ms |
| the same, until it is painted, without a graphics card | 101 ms | 113 ms |

Weak, or for you to decide:

- **It is a good deal kinder than before.** The line that stayed in the air did most of its harm. I left the harm of its blow as it was.
- **Painting it takes 12% longer here, over the 5% that were allowed.** Leaving out the trail, the gleam or the chain changed nothing, so I take it to be its size. The script of a frame takes 3% longer. I could not measure it on a real graphics card.
- "Told" and "alive" are measured with a wider frame than `npm run sheets motion` has, before and now alike: the usual one cuts off its raised leg, and says 19% there.
- Nobody has played it by hand, and nobody has heard its new sounds: I have only bots and pictures here.

Besides its own files I changed a line or a few in `foe.ts`, `events.ts`, `draw/effects/foes.ts`, `grounds/ground.ts` and `film/partFoes.ts`.
`npm run film circumspect-swing` (or `-in`, `-friend`) shows it. It has no champion, so there was none to fit.
