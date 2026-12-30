# The bellguard

![Moves](../shots/bellguard/moves.jpg)
![A hit, held still](../shots/bellguard/hit.jpg)
![The foe bursts](../shots/bellguard/shatter.jpg)

In order: idle, run, jump, fall, wind-up, down swing, up swing, plunge, slam, dash, hurt, dead.

## What works

- He is the `bellguard()` of `docs/art/chapel.js` in ten parts, painted in the way of `glass.js`, once each, ahead of time (see
  below). He costs about 0.1 ms of script a frame in the cloud. The time to render him on a real graphics card is not measured.
- He is scaled so that the blade reaches about as far as the rules say (165), and not much further.
- Both swings are drawn back behind him, the first high and the second low. The blade is in front in the step that freezes, and
  for as long as it can hit. A test follows both through every step, for the times of a quick, a slow and a two-cut hero.
- A plunge that lands leaves the sword standing in the ground. A star shows only where something was hit, and with Heavy Heels
  the splinters fly to both sides. On the ground a weapon looks shorter rather than going through the floor.
- The helm sits loose: it lifts in a fall, clonks down on landing, and tilts late. The cape is one ribbon that bends.
- The trail is cut from where the blade really was, and falls apart into splinters. A dash and a plunge leave one as well.
- He blinks, scowls and winces. When he dies, he falls on his back and his light goes out. After the boss he cheers.

## Painting ahead of time

`preloadGlass(pictures)` in `glass/part.ts` has any glass painted, for heroes and for foes. The painter stops after each row of
pixels, and gets 4 ms of each frame. What is on screen goes first, and shows itself when it is done.

The longest frames in the first 3 s of the built game, in the cloud, with drawing on the graphics card left out:

| | Longest | The next longest |
| --- | --- | --- |
| Without glass (`main`) | 65 ms | 2 ms |
| Before | 363 and 381 ms | 1 ms |
| Now | 62 to 70 ms | 5 to 7 ms |

The 65 ms are the first frame of the game, with no glass in it. So painting holds up a frame for 7 ms at most, where it was
about 300 ms. I couldn't measure it on an M3, where the review found 257 ms. It is then painted within about a second, while the
title is shown. Start a run sooner than that, and he comes in part by part.

## One glass painter

`claude/backgrounds` paints whole rooms with a painter of its own. The two branches merge without conflicts, as mine is now
called `glass/paintPart.ts`. They come from the same recipe.

- **In common:** the `scatter` numbers, the clouds, how a pane gets its color, the lead that grows from the seams, the bevel, and
  how light turns into a color.
- **Different:** a part is cropped, clear around the outside, has 2 pixels to a unit and a second picture for the flash. A room
  fills the stage, and also makes a map of slopes and panes for the light that falls on it. A room is painted in a web worker,
  and a part in pieces between frames.
- **To make them one:**
  1. Share the recipe first: `scatter`, the clouds, the panes and the lead go into files that both use. This is small and safe.
  2. Let its `sheet.ts` cut a part: a size and a place for the picture, clear outside, and 2 pixels to a unit.
  3. Let its `shade.ts` make the flash as well, and leave out the map of slopes when nobody asks for it.
  4. Give parts to its workers. A `cut` is a function, and can't be sent to a worker. There, rooms are sent as plain plans and the
     worker makes the cuts itself, and parts need such plans too. `createPreloader` then hands out the work instead of doing it.
     What `part.ts` offers stays as it is.

## For the next heroes and foes

- **A hero:** export a `HeroGlass` instead of a `HeroLook` from its file, as `bellguard.ts` does. Only a body and a weapon are
  needed: parts that it doesn't have are left out. `anatomy` says where it differs from the bellguard: its scale, hips, neck, eyes,
  shoulders, arms and cape. Poses, trail and splinters come with it.
- **Its swings:** `swings` has a wind-up, where each cut ends, and how fast it gets there. The times come from the rules. If a hero
  cuts twice and says nothing, the second cut whirls round into the next swing's.
- **A foe:** `createPart(glass)` for stiff parts and `createRibbon` for bending ones. `createPoser` leads from any pose into the
  next. `createDrag` makes a cape, a tail or a lid come late: it only wants a speed. `createShards` and `createStreaks` know
  nothing of heroes either.

## What is weak

- The square bits and rings of `effects.ts` still fly among the splinters, and look out of place. I left them, as the other
  heroes need them. When all is glass, `createShards` can take over from them.
- Splinters of a foe have the same five colors for every foe, until foes have glass of their own.
- Only the bellguard has used `anatomy` and `swings` so far. Running, jumping and dashing are still the same for all.
- The far arm and the hilt are behind the helm in a wind-up, so it is read from the blade alone.
- Up in a jump, much of the sword is behind the helm.
- In the short turn from standing to running, the sword goes over the head each time. It may be too much with many small steps.
- The room behind him is still the placeholder. I haven't seen him in a glass room, or with its light on him.
- I looked at every move step by step, not on a real screen at full speed: how it feels is yours to judge.
- `npm run test:e2e` can't start in the cloud, as the browser that its Playwright looks for isn't there. Both tests pass with the
  headless shell that is there. With the full Chromium the smoke test fails, only because the game has no `favicon.ico`.

## Changed outside the job

- `src/draw/hero.ts` now only picks the picture and flies the moth. The old drawing moved to `heroes/placeholder.ts`, unchanged.
- `src/draw/heroes/index.ts` takes glass heroes beside drawn ones, and `src/draw/look.ts` has the type that both kinds share.
- `src/draw/view.ts` gives the painter its time in each frame.
- Nothing in `src/sim/`.
