# Five foes and their champions, painted

The puddlewick, leaflet, biter, moonbob and sloshpot follow `docs/art/standard.md`. All five beside the bellguard, on dark
and on light: `docs/shots/foes/painted-all.jpg`. Each before and after: `docs/shots/foes/painted-<foe>.jpg`.

- **Puddlewick:** rose wax under a cream cap, with a flame that glows. Its champion is lilac, in pearls.
- **Leaflet:** old parchment with a torn edge. It looks out of a blot of ink that has run.
- **Biter:** thick covers of wine leather with gilt lines, fewer and larger teeth, and three broad pages for wings. Its
  outline was the weakest, and changed the most.
- **Moonbob:** one ring of brass around one moon, asleep with its lids down. It has the loop that it hung by.
- **Sloshpot:** clear glass and ink, each in one piece. The ink stands lower, so that its mouth is seen.

All poses are as they were, but for small shifts of the parts that changed. Nothing is red but the eyes and the glow of an attack.

## What it costs

Measured in the cloud, for all pictures of a foe, once. The candleback takes 19 to 27 ms and 210 to 290 ms.

| Foe        | Cut, in the frames | Painted, on the other thread |
| ---------- | ------------------ | ---------------------------- |
| Puddlewick | 13 ms              | 289 ms                       |
| Leaflet    | 4 ms               | 126 ms                       |
| Biter      | 6 ms               | 262 ms                       |
| Moonbob    | 11 ms              | 357 ms                       |
| Sloshpot   | 5 ms               | 237 ms                       |

## What is weak

- The moonbob takes the longest to paint, as it is large and its moon has a picture for each mood.
- Six biters right on top of each other are still the hardest to count, though their pages now part them.
- I looked at the fights in still pictures, step by step. How they look in play needs a person.

## Changed outside the job

- `src/draw/champions/dress.ts` now gives a champion its colors in shadow, light and brushwork too, and may give it a glow of
  its own. Its gold and gems are painted, so the crowns of all champions look a little different.
- **Not done:** the champion of the candleback still names the colors that the candleback had before it was painted, so most of
  its shell keeps the colors of the plain one. Its list of `colors` has to be written anew. Nobody was given that.
