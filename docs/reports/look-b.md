# Look B: the painted window

Each character is still leaded glass, but painted as the old masters painted it: round forms lit from the upper right,
hatching and folds in the shadow, engraved ornament, and lead that swells and thins like a drawn line.
See `docs/shots/look-b/`: `sheet` (before and after), `poses`, `play` (three fights) and `fight.mp4`.

## Why the bellguard works

1. **One big calm shape** says who he is: a bell with feet. You know him from his outline alone.
2. **Two colors that belong together**, gold and teal, and nothing else that shouts.
3. **Eyes that glow out of the dark.** No white cartoon eyes: there is somebody in there, and you don't know who.
4. **A material one believes:** bronze, with a rim, a chip and a loop to hang it by.
5. **Few panes**, and small ones only at the rim, where the eye may rest.

So the others got the same: one great shape, two colors and an accent, lamps for eyes, one material, detail in one place.

## What there is

- **Bellguard:** the same panes. Only the light on them is finer, and it falls on the floor.
- **Foxglove witch:** her hat is one great flower, with the bud at its tip. Sly green eyes, freckles, and a lantern that glows.
- **Magpie thief:** a hood of blue feathers, a gold-rimmed mask, a beak and cold eyes. The red scarf is now tail feathers, as red
  means danger.
- **Candleback:** a wine-dark shell with rose windows that flicker from the candles behind them, and wax that has run for years.
- **Tollcrab:** three great panes of bronze with small bells engraved around them, a green band of waves, coral claws. Its new
  arms, its thrown bell and its soft back are painted too.
- Faces change: calm, tired, fierce, hurt, dazed. The pupils of these two foes are red only while they attack.

## What it costs

- **A frame:** about 0.1 ms more script with five candlebacks, a tollcrab and a hero (medians 1.19 to 1.38 ms before, 1.25 to 1.41
  now). That is from a cloud VM without a graphics card, so **the time on a real card isn't measured**.
- **Painting, once and ahead of time:** three to five times as long. A hero takes 0.4 to 0.5 s in all, before it was 0.1 to 0.2 s.
  The tollcrab takes 1.4 s, before 0.5 s. It is done in small steps between frames. Nearly all take under 9 ms, the longest
  that I saw took 14.5 ms, and the longest before took 6 ms. Whoever is met before that is done is seen in plain colors.

## What is weak

- With all characters painted this way, painting takes several seconds. It should then move to the workers that paint the rooms.
- The rest of the cast is still flat, and looks plain next to these. So do weapons, shots and jars.
- The candleback is small: at game size its arches and the hatching are only a texture.
- The bellguard is now the plainest of the heroes. I left him so on purpose.
- The magpie has a beak now, and is a bird more than a thief in a hood.
- The arm of the tollcrab passes in front of its face in some attacks.
- The pictures were taken just before the large rooms came to `main`. After that I only looked at the witch in one of them.
- In the pictures a simple bot plays, in rooms that I filled by hand. It plays badly.

## What a person should judge

- Whether the finer light on the bellguard is better, or whether he should stay exactly as he was.
- Whether the magpie may be a real bird.
- Whether the pool of light under each character helps in a fight, or is too much with six foes.
- Frame times on a real computer.

## Another character, in five lines

1. Write down its one great shape, two colors and an accent, and draw that shape with 1 to 3 panes cut by `alongLines`.
2. Give each shape `painted`: `deep` and `high` for its shadow and light, `round` for how plump it is, `hatch` for the shadow.
3. Brush on `strokes` that follow the form (`between`, `along`, `wash`, `line`), and put ornament in one place only.
4. Eyes come from `lampEye`, with a look for each mood. Give the figure a `glow`, and make no part red.
5. Look at it large and at game size, in a dark and a lit room, and take away half of the lines. Then look again.

It took me one long session for four characters, the painter included. I didn't time each one. One is a file of 300 to 500 lines
and wants three or four rounds of looking.

## What I changed outside of my job

- `glass/part.ts` and `glass/paintPart.ts`: a shape may be `painted`, and then `glass/window.ts` paints it. The rest is as before.
- `heroes/figure.ts` and `foes/figure.ts`: a figure may have a `glow`, a hero a lamp, and a foe's light may be fainter.
- `weapons/weapon.ts`: the witch's lamp goes out when she holds a weapon that she found.
- In merging, the tollcrab kept all poses and moves of its new fight. Only its glass is mine.
- There are no new sounds, and nothing in `src/sim/` is changed.
