import type { FindName } from "@/src/sim/finds"
import { ignite } from "@/src/sim/finds/burn"
import { heroMiddle, putThing } from "@/src/sim/finds/harm"
import type { FoeName } from "@/src/sim/foes"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { lay } from "@/src/sim/trinkets/trinket"
import {
  alone,
  inRoom as inHall,
  put,
  type Scene,
  strikeAt,
  type Take,
} from "./stage"

/* All that burns or runs out on the floor: a foe's is gone at once, a hero's helps. */

/** All of its glass is painted before it begins. */
const inRoom = (take: Take): Scene => ({ ...inHall(take), paints: 2500 })

const stays = (run: Run) => {
  run.hero.health = run.stats.health
  run.hero.safeSteps = 9
}

/** A foe that has nobody but the hero in front of it. */
const against = (kind: FoeName, away: number, isAlight = false) =>
  inRoom({
    steps: 200,
    stage(run) {
      alone(run)
      const foe = put(run, kind, { away, health: 400 })
      Object.assign(foe, { stunSteps: 0, facing: -1 })
      if (isAlight) foe.alight = 150
    },
    after: (_, run) => stays(run),
  })

const sloshpots = (run: Run, ...places: number[]) => {
  alone(run)
  for (const away of places) {
    put(run, "sloshpot", { away, health: 900 }).stunSteps = 900
  }
}

/** What a find leaves on the floor, among foes that stand still. */
const left = (find: FindName, size: { reach: number; lasts: number }) =>
  inRoom({
    hero: "beekeeper",
    steps: Math.min(260, size.lasts + 20),
    stage: (run) => sloshpots(run, 4, 6),
    after(at, run) {
      if (at !== 5) return
      const { x } = run.hero
      const y = find === "spilledBreakfast" ? run.hero.y : heroMiddle(run).y
      putThing(run, { find, x: x + 160, y, ...size })
    },
  })

export const clearFloorFilms: Readonly<Record<string, () => Scene>> = {
  "floor-wax": () => against("puddlewick", 9),
  "floor-page": () => against("leaflet", 7, true),
  "floor-burning": () =>
    inRoom({
      steps: 120,
      stage(run) {
        sloshpots(run, 3, 6)
        put(run, "eiderdowager", { away: 11, health: 900 }).stunSteps = 900
      },
      after(at, run) {
        if (at === 5) for (const foe of run.rooms[run.at].foes) ignite(run, foe)
      },
    }),
  "floor-breath": () =>
    inRoom({
      steps: 90,
      stage(run) {
        sloshpots(run, 4, 7)
        run.finds.has.push("dragonsLeftovers")
      },
      press: (at, run) => strikeAt(at < 50 ? 8 : 50)(at, run),
    }),
  "floor-honey": () => left("spilledBreakfast", { reach: 130, lasts: 330 }),
  "floor-steam": () => left("quarrelsomeKettle", { reach: 115, lasts: 110 }),
  "floor-trinket": () =>
    inRoom({
      hero: "magpie",
      steps: 220,
      stage: (run) => sloshpots(run, 4, 6),
      after(at, { hero }) {
        if (at !== 5 || hero.knack?.of !== "magpie") return
        lay(
          hero.knack as Parameters<typeof lay>[0],
          "flame",
          hero.x + 200,
          hero.y,
        )
      },
    }),
  "floor-hooves": () =>
    inRoom({
      hero: "warhorse",
      steps: 90,
      stage: (run) => sloshpots(run, 6),
      after(at, run) {
        if (at % 6 !== 0 || at > 36) return
        launch(run, {
          look: "flame",
          size: 40,
          damage: 1,
          gravity: 0,
          x: run.hero.x + 60 + at * 9,
          y: run.hero.y,
          vx: 0,
          vy: 0,
          isFriendly: true,
          lasts: 40,
        })
      },
    }),
}
