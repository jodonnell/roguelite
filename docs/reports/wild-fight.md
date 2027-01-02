# Something new to do in a fight

**Turned down after a player tried them. Their code, clips and pictures are gone: see [trials-out](trials-out.md).**

Two ideas to try. Only bots have played them: **nobody has felt this.** Without `fun=` in the address nothing changes, and a
test holds that. Each keeps a save of its own. Add `&hero=miller` (or any other hero) to choose who you are.
I would take **crack** for the feel of fighting, and **boo** for laughs. They were not tried together.

## 1. Crack the window: `/?debug&fun=crack`

- **What it is:** each hit leaves a crack in the window. Once three hang together they shine: dash through, and all break and
  cut whoever stands there. The more, the harder. No new key. The bell ringer makes rings, the beekeeper a comb, the angler casts far.
- **Try first:** hit something four or five times, step back, dash through. Then `&hero=beekeeper` and `&hero=angler`.
- **Why it may be fun:** where you hit matters, not only how often, and you choose when the big break comes.
- **To build it properly:** about the work of one large hero: numbers for nine heroes, lords, upgrades, better glass and sounds.
- **Against it:** you also dash to dodge, so some break when you didn't mean it. Rooms get brighter, and may hide a warning.
  It adds harm, so fights get easier until the numbers fit. Bots broke 4 or 5 cracks at once; the warhorse makes the fewest.

## 2. Boo: `/?debug&fun=boo`

- **What it is:** press down when a foe is about to strike. It gets a fright and hits its friend instead, or, if it is alone,
  falls on its nose. The miller sneezes them away, the grandmother shames one from afar, foxglove turns shots round.
- **Try first:** wait for the "!" and press down with two foes near. Then `&hero=miller` and `&hero=grandmother`.
- **Why it may be fun:** the warning becomes something to want, more foes are better, and it is funny.
- **To build it properly:** less than the first: a pose for each hero, a fright for each foe, real voices, something for lords.
- **Against it:** lords, champions and the hunter only say "HMPF", so it is missing where fights matter most. Down also aims
  some weapons and knacks. Waiting for warnings may slow a fight. A game about a goose has a honk, though it turns no blows.

## The eight ideas

- Built: 1. crack the window. 2. Boo.
- Struck: 3. bow, and they must bow back: a parry in disguise. 4. Pull the rug from under them: only one more stun.
  5. Your reflection fights across the room: the same for all heroes. 6. Step on a shadow to pin it: a page of explaining.
  7. Wear a foe's hat as a disguise, and 8. call one to a duel: both known from elsewhere.

## Shared files, and what is left

- Changed: `main.ts`, `session/game.ts`, `sim/run.ts`, `state.ts`, `events.ts`, `descent.ts`, `stepFoes.ts`, `draw/view.ts`,
  `draw/foes.ts`, `draw/effects/index.ts`, `sound/events/rooms.ts`, `scripts/film/scenes.ts`: nearly all in the first commit.
- Left: fair numbers, lords, poses, sounds (nobody has heard them), a pad, both ideas in a long run.
- For AGENTS.md: "An idea to try is in `src/sim/fun/`, hangs on `run.fun`, and opens with `/?debug&fun=<name>`."
