# The last red signs

Traps, furniture and foes in pairs tell by themselves what they are about to do. The red and boxed signs are gone.
Rules, timing, harm and pictures of rooms are as they were.

![Letters, yawn, overboil, last word](../shots/red-last/traps-1.jpg)
![Cuckoo, usher, proofreader, toaster](../shots/red-last/traps-2.jpg)
![Iron, ram and two foes together](../shots/red-last/things.jpg)

## What was a sign, and what tells it now

All 22 traps end in the same last sign: the white-hot edge of the shots, on the trap itself.

- **Comes down** (usher, last word, upright, iron, air mail): a shadow grows under it, and crumbs fall.
- **Comes along the floor** (cuckoo, tomes, snoring slates, ram, cheese, rug): dust goes ahead of it. The bird leans out,
  the books rattle one after another, the carpet ripples, the slates hop.
- **Gets hot** (overboil, toaster, oven, lens): steam goes as high as the blow, the soup swells, the door rattles.
- **Opens or snaps** (yawn, snapfolio, mouse trap): jaws and covers rise wide open and strain.
- **Letters:** scraps of paper blow out where red arrows lay. **Train:** it rolls back, and light runs along the rails.
- **Tolled floor:** the panes sag and crumble. **Choir:** the bell takes a deep breath.
- **Needle:** the thread gets hot from the needle up to whoever pulls it, as the needle is often out of sight.
- **Mirror:** its eyes widen, and the blow that comes back shows thin first. **Quarter hand:** the next mark glows.
- **Proofreader:** one thin hot line, as nothing else can tell it in time. Dry ink is violet, no longer red.
- **Springs, echo bell, pairs, ink words, parcel, giant steps, birthday, bargains:** the same means, or amber for red.
- **Cousin, tureen, glimmer** turned red still. They tell it by larger wind-ups now.
- **"enough!", "off!" and the struck-out boot** beside a boss are gone: it shakes itself like a wet dog instead.
- Whoever has hit the hero glows like the shots for a moment, no longer red.
- The light around a foe that winds up is warm, no longer red. The hunter's rain of coins was amber already.

Kept: embers, spikes, soup, health bar, angry eyes, and the flash when a hero is hurt.

## Measured

| | before | now |
| - | - | - |
| `player` bot, one room of each of the 22 traps, 2 times 30 s: times hit | 52 | 52 |
| and harm taken | 889 | 889 |
| `warned`, areas 3 and 4: wind-ups missed, of 40 | 38% | 33% |
| `warned`, usual fights: wind-ups missed, of 10 | 2 | 3 |
| `clear`, areas 1 and 3: how clear all foes are | 2.33 | 2.33 |
| and those that wind up, of 157 looks (lost) | 2.74 (24%) | 2.62 (26%) |

The bot doesn't see the picture, so its numbers only show that no rule has changed. Whether a player reads the
new warnings as soon is for a player to tell. All numbers are from before I merged the newest `main`.

## Left, and seen on the way

- No foe asks for the red body any more, so the code for it in `src/draw/foes/figure.ts` could go. I left it, as others
  work in that file.
- "open!", "phew!" and "flat!" still pop up. They tell of a chance, not of danger, so I left them.
- New films: `npm run film trap-`, `piece-` and `pair-`. `pair-seedTime` finds no place where the two begin.
