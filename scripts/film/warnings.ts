import type { FoeName } from "@/src/sim/foes"
import { createFoe } from "@/src/sim/stepFoes"
import { inRoom, type Scene } from "./stage"

/*
 * How foes warn, and how one is seen that no blow stops any more. `npm run warned` measures
 * the first in real fights.
 */

/** Common foes of the first two parts, side by side, as each begins to wind up in turn. */
const inTurn = (kinds: readonly FoeName[], steps = 300): Scene =>
  inRoom({
    steps,
    stage(run) {
      const room = run.rooms[run.at]
      Object.assign(room, { foes: [], props: [], pieces: [] })
      kinds.forEach((kind, i) => {
        const side = i % 2 ? -1 : 1
        const away = 190 + Math.floor(i / 2) * 130
        const x = run.hero.x + side * away
        room.foes.push(createFoe(kind, 50 + i, x, run.hero.y))
      })
    },
    after(_, run) {
      Object.assign(run.hero, { safeSteps: 9, health: 50 })
      for (const foe of run.rooms[run.at].foes) foe.health = 500
    },
  })

/** Somebody hits one foe again and again, until nothing stops it. */
const mashing = (kind: FoeName): Scene =>
  inRoom({
    steps: 230,
    hero: "grandmother",
    stage(run) {
      const room = run.rooms[run.at]
      Object.assign(room, { foes: [], props: [], pieces: [] })
      room.foes.push(createFoe(kind, 50, run.hero.x + 130, run.hero.y))
    },
    press: (at) => ({ attack: at > 20 && at % 4 < 2 }),
    after(_, run) {
      const [foe] = run.rooms[run.at].foes
      if (foe) foe.health = Math.max(foe.health, 300)
      if (foe) run.hero.facing = foe.x < run.hero.x ? -1 : 1
      run.hero.health = 50
    },
  })

export const warningFilms: Readonly<Record<string, () => Scene>> = {
  "warnings-below": () =>
    inTurn(["sloshpot", "candleback", "biter", "puddlewick", "omnibus"]),
  "warnings-quiet": () =>
    inTurn(["overdue", "leaflet", "lonesole", "fortywink", "circumspect"]),
  "warnings-thrown": () =>
    inTurn(["sloshpot", "dandelord", "eavesdropper", "battledore"], 420),
  "warnings-stubborn": () => mashing("sloshpot"),
}
