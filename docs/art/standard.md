# How characters are drawn

All heroes, foes and bosses are leaded glass that an old master has painted: few panes, round forms, two lights, and fine
brushwork burnt in. This is how to draw one more, so that it looks as if the same hand had made them all.

![Seven of them, near, at the size they have in the game, and from their outline alone](standard-cast.jpg)

## What the bellguard teaches

He is the one that all others are measured by. Put yours beside him, and ask of it what is true of him:

1. **One great calm shape says who it is.** He is a bell with feet. Fill the figure with one color: is it still known?
2. **Two colors that belong together, and one accent.** Gold and teal, and a bit of leather. Nothing else shouts.
3. **Eyes that glow out of the dark.** No white cartoon eyes: there is somebody in there, and you don't know who.
4. **One material that one believes:** bronze, with a rim, a chip and a loop to hang it by. Each figure has its own: petals,
   feathers, wax, shell, wool, flour.
5. **Few panes, and detail in one place only.** The eye rests on the rest. Small panes are at his rim, and nowhere else.

And with that a little wit: something about each of them is slightly wrong, such as a bell that is too large for him.

## A character in five lines

1. Write down its one great shape, two colors and an accent, and draw that shape with 1 to 3 panes, cut by `alongLines`.
2. Give each shape `painted`: `deep` and `high` for its shadow and its light, `round` for how plump it is, `hatch` for the shadow.
3. Brush on `strokes` that follow the form (`between`, `along`, `wash`, `line`), and put ornament in one place only.
4. Eyes come from `lampEye`, with a look for each mood. Give the figure a `glow`, and make no part red.
5. Look at it large and at game size, in a dark and in a lit room, and take away half of the lines. Then look again.

![A hat in four steps: its shape, its panes, its light, and the brush](standard-steps.jpg)

Copy `src/draw/heroes/foxglove.ts` for a hero, and `src/draw/foes/candleback.ts` for a foe. One takes three or four rounds
of looking, and the third step is nearly all of it: a figure that isn't good without brushwork won't be good with it.

## The tools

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

## What holds for all of them

- **Light** falls from the upper right, and a cold light comes back from the lower left. The painter does both. Don't paint
  a light of your own against it.
- **Lead** is 5 to 6 around a figure, 3.5 to 4.5 around a small part, and 2 to 3 between panes. Under 2 it is gone in the game.
- **Red is danger and nothing else.** Shots, wind-ups and eyes in an attack are red. What is always there is wine, coral or
  rust at most. A wind-up is seen by its pose too, not by its light alone.
- **What is seen is what is hit.** Nothing that looks solid is more than about 20 pixels outside of where it hurts or can be
  hurt. `test/draw/reach.test.ts` checks the arms. A plume, a flame or a scarf may go further.
- **They are the brightest things in a room.** A shell may be dark, but then its eyes and one great part glow.
- **Faces are painted with tenderness.** Even a foe is tired or proud of something. A look changes with the mood.
- **It is a drawing that moves.** Each part ends round where it is hung up, so that no gap opens when it turns. Paint where
  the next part throws its shadow with a `wash`, not with a line, as it moves.
- **All of it is our own.** Think of the thing itself, how a foxglove or a tollbooth is made, and not of another game.

## Before you push it

1. Every pose at game size, also hurt, tired and thrown down. Does each part still belong to the figure?
2. In a dark room and in a lit one, beside the bellguard. Is it as calm as he is?
3. With six of its kind at once. Can you count them?
4. Turn it into gray in your mind: is its face still the first thing that you see?
