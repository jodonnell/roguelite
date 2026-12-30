# The bellguard

![Moves](../shots/bellguard/moves.jpg)
![A hit, held still](../shots/bellguard/hit.jpg)
![The foe bursts](../shots/bellguard/shatter.jpg)

In order: idle, run, jump, fall, wind-up, down swing, up swing, plunge, slam, dash, hurt, dead.

## What works

- He is the `bellguard()` of `docs/art/chapel.js` in ten parts, painted in the way of `glass.js`, once each. That takes about
  0.2 s in the cloud, when a page first shows him. He costs 0.1 ms of script a frame there. The time to render him on a real
  graphics card is not measured.
- He is scaled so that the blade reaches about as far as the rules say (165), and not much further.
- A swing is drawn back, cuts with the blade in front in the step that freezes, goes a little too far and lingers. The next one
  comes up again. A test holds the blade in front for wind-ups of 1, 5 and 13 steps.
- The helm sits loose: it lifts in a fall, clonks down on landing, and tilts late. The cape is one ribbon that bends.
- The trail is cut from where the blade really was, and falls apart into splinters. A dash and a plunge leave one as well.
- He blinks, scowls and winces. When he dies, he falls on his back and his light goes out. After the boss he cheers.

## For the next heroes and foes

- **A hero:** export a `HeroGlass` instead of a `HeroLook` from its file, as `bellguard.ts` does. Poses, cape, trail and splinters
  come with it. A hero without a cape or an arm needs a small change in `joinParts` first: all parts are asked for.
- **A foe:** `createPart(glass)` for stiff parts and `createRibbon` for bending ones. `createPoser` in `pose.ts` leads from any
  pose into the next, and `createSpring` makes things come late. `createShards` and `createStreaks` know nothing of heroes.
- All heroes would move alike now. Slow or two-handed ones want their own swings in `moves.ts`.

## What is weak

- The square bits and rings of `effects.ts` still fly among the splinters, and look out of place. I left them, as the other
  heroes need them. When all is glass, `createShards` can take over from them.
- Splinters of a foe have the same five colors for every foe, until foes have glass of their own.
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
- Nothing in `src/sim/`.
