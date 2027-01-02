# The Insomniarch, animated as if he were the star

The fight, its name and its jokes are as they were. His body is new: 20% taller, in a starry mantle, with bare legs under his nightshirt, hands, a tail on his cap, and a pole with a snuffer at one end and a crook at the other.

**What he does now**

1. **Snuff:** his eyes find me, then his head. He ducks, rises on tiptoe with his mantle spread, and holds the snuffer glowing over me. It falls, sticks, and he tugs at it twice.
2. **Crook:** he turns the pole round, sits deep on one leg with the crook high behind him, and mows along the floor. He goes too far, and holds his back.
3. **Sheep:** he hugs himself, then plants the crook like a shepherd and throws his mantle up. One wave of his finger for each sheep.
4. **Clocks:** he drops the pole, pulls a clock from his sleeve, looks at it, and winds up like a pitcher, one leg in the air.
5. **Topple:** a yawn that bends him over backwards, arms up. Then he falls flat, and snores.
6. **The last sign is always the same,** 0.18 s before every blow: both ear trumpets spring open and he gasps. It is heard too.
7. He leans on his pole to yawn, nods off and jerks awake, walks in slippers he barely lifts, and turns with cap, mantle and pole trailing behind.
8. With a clock in his ear he holds his head. When his crown cracks he reels.
9. At the end he sleepwalks to his bed with his arms out, and lies down with them folded.
10. Nothing turns red, and the rings and red strips on his floor are gone.

![before](../shots/anim-insomniarch/before.jpg) ![now](../shots/anim-insomniarch/now.jpg)

| | Before | Now |
| --- | --- | --- |
| How much his outline changes until the blow: snuff, crook, sheep, clocks, topple | 48, 45, 13, 17, 45% (mean 34) | 66, 81, 56, 72, 68% (mean 69) |
| Wind-ups, in seconds, in the same order | 1.13, 1.03, 0.90, 1.03, 1.30 | 1.23, 1.17, 1.03, 1.17, 1.40 |
| `player` bot: seconds, lives lost, fights won (54 fights before, 162 now) | 53, 0.6, 85% | 49, 0.5, 92% |
| A picture of his hall, without a graphics card (four films each) | 192 ms | 200 ms (+4%; between 2 and 6) |

What can be hit follows his drawn body, also where he bends. Topple warns 0.1 s longer than the 1.3 s asked for.

**Still weak**

- Four of him side by side, with no hall, take 30% longer to draw (44 and 57 ms). There is only ever one.
- I saw stills and films, and **heard no sounds**. Of the browser tests I ran those of boss, castle, limits, play, replay and smoke: all 8 pass.
- The top of the pole leaves the picture in some poses. His mantle, beard and cap tail are loose, and can't be hit everywhere.
- `npm run sheets motion` skips bosses, so I measured the outlines in the same way with a tool of my own.

**Outside my files:** one line moved in `view.ts` (his pole was drawn behind him), his ending in `bedtime.ts`, his rings in `effects/antics/insomniarch.ts`, and `grounds/insomniarch.ts` deleted. **Left alone:** his thrown clocks and sheep still have the red edge and red landing spot that all shots share.

**See it:** `npm run film insomniarch-recital insomniarch-tatters`
