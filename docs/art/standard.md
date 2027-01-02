# The standard

Two parts: how characters are drawn, and then rooms, things, pages and effects.

## Characters

All heroes, foes and bosses are leaded glass that an old master has painted: few panes, round forms, two lights, and fine
brushwork burnt in. This is how to draw one more, so that it looks as if the same hand had made them all.

![Seven of them, near, at the size they have in the game, and from their outline alone](standard-cast.jpg)

### What the bellguard teaches

He is the one that all others are measured by. Put yours beside him, and ask of it what is true of him:

1. **One great calm shape says who it is.** He is a bell with feet. Fill the figure with one color: is it still known?
2. **Two colors that belong together, and one accent.** Gold and teal, and a bit of leather. Nothing else shouts.
3. **Eyes that glow out of the dark.** No white cartoon eyes: there is somebody in there, and you don't know who.
4. **One material that one believes:** bronze, with a rim, a chip and a loop to hang it by. Each figure has its own: petals,
   feathers, wax, shell, wool, flour.
5. **Few panes, and detail in one place only.** The eye rests on the rest. Small panes are at his rim, and nowhere else.

And with that a little wit: something about each of them is slightly wrong, such as a bell that is too large for him.

### A character in five lines

1. Write down its one great shape, two colors and an accent, and draw that shape with 1 to 3 panes, cut by `alongLines`.
2. Give each shape `painted`: `deep` and `high` for its shadow and its light, `round` for how plump it is, `hatch` for the shadow.
3. Brush on `strokes` that follow the form (`between`, `along`, `wash`, `line`), and put ornament in one place only.
4. Eyes come from `lampEye`, with a look for each mood. Give the figure a `glow`, and make no part red.
5. Look at it large and at game size, in a dark and in a lit room, and take away half of the lines. Then look again.

![A hat in four steps: its shape, its panes, its light, and the brush](standard-steps.jpg)

Copy `src/draw/heroes/foxglove.ts` for a hero, and `src/draw/foes/candleback.ts` for a foe. One takes three or four rounds
of looking, and the third step is nearly all of it: a figure that isn't good without brushwork won't be good with it.

### The tools

They are in `src/draw/glass/`. All glass is painted by `window.ts`. A picture that
says nothing of paint is rounded a little at its rim, so nothing is flat. What matters gets a `painted` of its own.

| In `painted` | What it does                                                                                  |
| ------------ | --------------------------------------------------------------------------------------------- |
| `deep`       | The color of its shadow. Go to violet or blue, never to black or gray.                        |
| `high`       | The color of its light. Go to yellow or cream, never to white, or it looks like plastic.      |
| `round`      | How far in from the edge it curves, in units. Large for a belly, 6 to 10 for a flat plate.    |
| `relief`     | How strongly it curves, 1 if you say nothing. 0.5 for something calm.                         |
| `depth`      | How dark its shadow gets, from 0 to 1.                                                        |
| `hatch`      | Fine lines in the shadow. 0.1 to 0.2 is enough. More is dirt at game size.                    |
| `grain`      | Which way the streaks in the glass run, as an angle. Along the form.                          |
| `strokes`    | The brush, from `brush.ts`. "ink", "shade", "light" (scratched out of the shadow) or a color. |

- `line` swells and thins like a drawn line. `wash` is wide and soft. `spot` is filled. `ring` gives the points of an oval.
- `between(from, to, count, make)` leads over from one line to another: folds, hair, veins. `along` sets things along a line:
  scales, stitches, rivets. `turnedOver` does the same strokes for the other side.
- `lampEye(eye, look)` in `gaze.ts` has the looks "calm", "sly", "tired", "angry", "wide", "dazed" and "shut".
- `glow` of a hero or a foe is the light that it throws around it and on the floor. A hero may have a `lamp` in it.

### What holds for all of them

- **Light** falls from the upper right, and a cold light comes back from the lower left. The painter does both. Don't paint
  a light of your own against it.
- **Lead** is 5 to 6 around a figure, 3.5 to 4.5 around a small part, and 2 to 3 between panes. Under 2 it is gone in the game.
- **Red is danger and nothing else.** Wind-ups and eyes in an attack are red, and what flies is white-hot.
  What is always there is wine, coral or rust at most. A wind-up is seen by its pose too, not by its light alone.
- **What is seen is what is hit.** Nothing that looks solid is more than about 20 pixels outside of where it hurts or can be
  hurt. `test/draw/reach.test.ts` checks the arms. A plume, a flame or a scarf may go further.
- **They are the brightest things in a room.** A shell may be dark, but then its eyes and one great part glow.
- **Faces are painted with tenderness.** Even a foe is tired or proud of something. A look changes with the mood.
- **It is a drawing that moves.** Each part ends round where it is hung up, so that no gap opens when it turns. Paint where
  the next part throws its shadow with a `wash`, not with a line, as it moves.
- **All of it is our own.** Think of the thing itself, how a foxglove or a tollbooth is made, and not of another game.

### Before you push it

1. Every pose at game size, also hurt, tired and thrown down. Does each part still belong to the figure?
2. In a dark room and in a lit one, beside the bellguard. Is it as calm as he is?
3. With six of its kind at once. Can you count them?
4. Turn it into gray in your mind: is its face still the first thing that you see?

## Everything else

The numbers are brightness from 0 to 255, as `npm run sheets` measures it. It writes that of each room beside its name.

| What                             | How bright | Why                                                              |
| -------------------------------- | ---------- | ---------------------------------------------------------------- |
| Heroes, foes and folk            | 100 to 115 | With their lead. About four times what is behind them in a fight |
| A room while there are foes      | 30 to 45   | Nobody looks for a foe, and one knows where one is. Paper has 70 |
| The hall of a boss, near its end | up to 55   | Its window lights up with each third of health that is gone      |
| A room that is won               | 45 to 75   | Light is the reward: nearly twice as much, and often more        |
| Eyes, blades, coins, what hurts  | over 200   | Small, and only these                                            |

**A room** has one great thing that nobody forgets, such as a whale, a spine or a sleeping dog, and one great light that wakes when
it is won. All else is calm: two or three colors for the far wall that are close to each other, and large panes.

- **What holds is seen at a glance,** and there are three kinds of things, in every room:
  1. _Solid ground_ has a bright gold lip on a heavy body. Stone is nearly black, darker than the wall behind it, and has a pale
     gray edge at its sides. A solid thing, such as a cake, is lit, all of it. Gold lies only where one can stand.
  2. _What one can jump up through_ is a slim comb of ice, and the wall is seen between its teeth. It has no board, no beam and
     nothing bright below it: what holds it is as dark as all else at the wall. `ledge` and `cutDeck` see to that.
  3. _What holds nobody_ has no lip and no bright upper edge. It is duller, its lead is thinner, and while there are foes it is
     hardly brighter than the wall. Cut it in `back`, and `recede.ts` does all of that. Where its upper edge is level and wide
     enough to land on, it gets darker still: better give it a slanting, round or torn one.
- `npm run solid` compares the picture of each room with the rules, and `-- --marked` shows where they say different things. Run
  it for each room that you draw: "mock" and "heavy" should be near 0. It doesn't see furniture, which is drawn later:
  what of that holds the hero has the comb in its picture (`lip`), or its name in `src/draw/furniture/combs.ts`.
- Where windows are small or missing, `reward.ts` has the walls give the light. Better give the room something that `shines`.
- Walls never have the color of what one walks on: the hive was all gold, and nobody saw where it ended.
- The light of a won window falls on whoever stands in it, by itself: `fallAt` in `scene.ts`. So a pane that `shines` colors
  heroes and things too. Give a room more than one color of light, and walking through it is worth it.
- **Each part of the castle has a light of its own,** in all of its rooms, by itself: fire from below, the moon through tall windows,
  the sun between slats, northern light, and writing that somebody reads. It is there when nothing is left to fight. It is `areaLight.ts`. So no room
  paints any of these onto its walls. It falls on all but what is solid.
- What is nearest to the eye is dark and out of focus (`soften.ts`): nothing sharp is ever in front, so nobody takes it for a floor.
- The foot of a great window is calmer than the rest (`CALM` in `room.ts`), as somebody stands before it.
- What one walks past in a fight has light behind it, not on it: the tablecloth in `giantTable.ts` glows, and foes
  are still brighter than it.
- No corner is empty and dark. Under the giant's table somebody lives in the wainscot now, and has a lamp on.

### While there is a fight

Reading comes first. One has to tell at a glance, in this order: what hurts, who is a foe, where the hero is, what holds.

| What                                   | How it looks                                                      | Made by                                   |
| -------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------- |
| What hurts, now or in a moment         | Its own glass, a dark ring, a white-hot edge ahead. Over all else | `shotGlass`, `createHot`                  |
| Where it will land                     | Its own light on the floor, and a shadow that grows               | `src/draw/danger/`                        |
| A foe                                  | A pale violet edge, light of its own. Red in a wind-up, and a "!" | by itself: `figure.ts`, `lit.ts`          |
| The hero                               | A cream edge                                                      | by itself                                 |
| What holds                             | The lip of gold, the comb of ice, at full light                   | `LIP`, `ledge`; `combs.ts` for furniture  |
| The room                               | A haze of its own color, which quiets panes and lead              | by itself: `held` in `glass/scene.ts`     |
| What lies right behind a figure        | Dark and soft, in the deepest color of that room                  | by itself: `glass/hush.ts`                |
| Furniture, jars, gates, lamps, friends | Half of their light or less, until the room is won                | `hold(part)` with `heldTint` (`clear.ts`) |

**The order of loudness.** Each line is quieter than the one above it, and never lies over it for longer than a blow takes:

1. What hurts: shots, and a foe that winds up or strikes, whose own body turns red. Nothing is over it, nothing else is
   red, and nothing else has an edge as hot.
2. Whoever fights: foes, and the one hero.
3. The blow, where it lands, and the knack: bright for a moment, and gone. Large booms and sounds go out behind foes.
4. What the hero brings along and what stays: finds, spells, quirks, clouds, fire on a foe. Behind foes, and always duller than they are.
5. The room, its furniture, and the air.

`npm run loud` measures all but the last line in the fullest fights of all nine heroes, and says what breaks it. Put new things of a
hero into a layer with one of its names (`own spell` and the like in `view.ts`), or it doesn't see them.

- **A fight takes detail from a room, and never its color.** One knows at a glance which part of the castle it is. The haze is the mean
  color of the room's far wall, or of its sky if it has none (`findHaze` in `paint.ts`): so give a wall one color, and not its
  opposite too, or the haze is gray. Paint a room as if it were won.
- **Each of these signs says one thing, and nothing else may look like it.** No violet or cream edge round a thing, no red that
  doesn't hurt, and no ring for a hit, a fall or a find. A ring is for danger, for the reach of a knack, and for the end of a fight.
- **Say it once.** A gate that slams needs no words, and a foe that bursts needs no ring.
- **Whatever is large and always there is quiet:** a gate, a lamp or a chimney may shine as it moves, and then steps back.
- **A new thing that isn't a foe** needs a `hold`, or it is the brightest thing in the fight. Words over a room lie on dark glass.
- Look at it in a fight and not alone: `npm run clear` counts how often a foe is lost in its room, `npm run why` which hits nobody
  could see coming, and `npm run solid` what looks as if it held. Run `clear` before and after you change a room or a light.

![A fight and the same room won: the figures are the brightest, until the light is](standard-rooms.jpg)

**What a color means.** Don't use one of these for anything else at full strength:

| Color              | It says                                                                                    |
| ------------------ | ------------------------------------------------------------------------------------------ |
| Red                | It hurts, now or in a moment                                                               |
| A white-hot edge   | The same, of what flies or falls                                                           |
| A lip of gold      | Solid ground, and nothing else that is long and level. Small and round, gold is money      |
| A slim comb of ice | One can drop through, and jump up through                                                  |
| Mint               | A door                                                                                     |
| A pale violet edge | A foe, and nothing else. It turns red as the foe winds up. A hero has one of cream         |
| Amber, small       | Somebody is in there: eyes and lamps                                                       |
| Violet and blue    | Nothing: they are the night, the shadow of everything. A figure of these needs a pale edge |

**A hero stays seen** before every background by three things at once, and one alone isn't enough: thick dark lead all around, a
side in full light at the upper right, and a `glow` on the wall and the floor behind. The bellguard is gold, so no large wall is;
the witch and the magpie are violet and blue, so their light is on hat, lantern, feathers and blade. Look at a new room with all
five.

**Of what a hero wears** two things are seen at most, the finest, and none on its head: `src/draw/gear/seen.ts`. One knows it by its
head before all else, so nothing new goes there.

**Things** that are found are one object each, seen from the side, with one color, one accent and a dark ground. Two that share a
shape differ in color _and_ in outline. What can be struck or used is as bright as a figure, and what is only there is not.
A shot is known by its shape and its own colors, as its glass stays as it is painted. All of them look as if they had just come out
of the furnace: a dark ring, and around it an edge of white heat that leans to where it flies. Make it with `shotGlass`, which also
lets it break into pieces of itself.

**Pages** are leaded glass too, with cream letters on dark violet and amber for what is chosen. No letter on them is smaller than
20 on a stage of 1920, and none lies on glass without lead around it or a dark plate behind it. Only what is chosen glows.

**Effects** are splinters of the same glass: few, large, with straight edges, in the colors of whatever broke. White is only
the flash of what was hit, for a tenth of a second at most. They never hide a wind-up, and never outlast the blow by much.
