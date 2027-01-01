# Two more weapons for each hero

Each of the nine heroes has two more weapons, which only it can use: 18 in all. Its own weapon is as it was.

| hero        | tin or silver                                                    | brass or gold                                                   |
| ----------- | ---------------------------------------------------------------- | --------------------------------------------------------------- |
| bellguard   | Offended Gong: takes hits while you swing. Then hits back.       | Bell Clapper: hold, and let go to toll all around.              |
| beekeeper   | Singing Smoker: puff a cloud. Bees sting everyone in it.         | Tuning Fork: all bees strike at once, then fly home.            |
| warhorse    | Overpacked Saddlebag: land with a bang. Higher jumps hit harder. | Springy Steeple: attack at a gallop to vault, then dive.        |
| angler      | Clingy Sloth: up and attack: swing from the ceiling.             | Moat Net: scoop up everyone ahead. Throw all at once.           |
| doorward    | Wind-Up Key: hits wind enemies up. Slam to let go.               | Draught Dachshund: every hit makes it longer. Hurt, it shrinks. |
| foxglove    | Left-Behind Fiddle: cast up, ahead and down: a chord rings.      | Runaway Chandelier: every light you cast whirls it around you.  |
| grandmother | Weathercock: beak hits let you peck again at once.               | Soup Ladle: hits fill it. Strike back to serve hot.             |
| magpie      | Homesick Pretzel: throw it. It comes back into their backs.      | Woodpecker: keep pecking, and fronts hurt like backs.           |
| miller      | Restless Pancake: toss and catch it. Every catch heats it.       | Runaway Rolling Pin: hold, let go: it rolls over them all.      |

- New are the smoker, the tuning fork, the net and the rolling pin. The other 14 were there, and are reworked. None was deleted.
- They are found as blueprints, after a find of gear and never instead of it, and only for heroes of the family. They are bought
  in the wardrobe, in the row "weapon", and chosen there for the heir who sets out. Nothing is swapped in a run.

**See it:** `npm run film -- arms-net` (or `arms-` and any other) plays each among some foes. `docs/shots/class-weapons/` has all
side by side, each in a blow, the wardrobe, and six of them moving.

**How often a hero wins**, in % with its own weapon / the first / the second (`npm run balance weapons <hero>`, the bots, 36 fights each):
bellguard 33 / 42 / 31, beekeeper 25 / 22 / 33, doorward 44 / 42 / 44, foxglove 47 / 47 / 42, grandmother 42 / 42 / 44,
magpie 42 / 42 / 39, warhorse 64 / 61 / 64, angler 39 / 33 / 47, miller 36 / 44 / 33.

**What is weak**

- 36 fights each tell a difference of 10 points only roughly: one weapon may still be a little too good. Playing decides.
- The bots press plainly. They hardly use the sloth's swing on purpose, nor dash through foes for the pretzel's way home.
- The smoker's cloud hides a little of whom it stings. The mark of the magpie covers the numbers of the woodpecker's pecks.
- The chandelier flies beside the foxglove, so `npm run sheets heroes` shows an empty hand.

**To change in AGENTS.md**

- "A weapon": it is of one `hero`, has a `tier` and a `blurb` of at most eight words, and `change` makes its stats from the hero's own.
  A trick goes to `src/sim/weapons/ways/`, its look to `src/draw/weapons/`, its voice to `src/sound/weapons/`, a film to
  `scripts/film/arms.ts`. Take out the sentences about `hand` and `PLAIN_WEAPON`.
- "A knack": "works with each that is found" becomes "works with the two other weapons of its hero".
