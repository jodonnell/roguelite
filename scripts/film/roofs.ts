import type { Run } from "@/src/sim/state"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

/* The foes of the roofs, and of the floor under them. */

/** The foes of the last roofs but one, on an even floor there. */
const roofs = (stage: (run: Run) => void, press?: Press) => () =>
  inRoom({
    room: "bellRopes",
    part: 3,
    column: 7,
    floor: 35,
    stage(run) {
      alone(run)
      stage(run)
      // It is about to begin.
      for (const foe of run.rooms[run.at].foes) {
        Object.assign(foe, { stunSteps: 0, moodSteps: 74, facing: -1 })
      }
    },
    press,
    steps: 210,
  })

export const roofFilms: Readonly<Record<string, () => Scene>> = {
  /** The sky comes in, takes a beetle along, and is poked in the eye the next time. */
  "roof-light": () =>
    inRoom({
      room: "ironingDay",
      part: 2,
      column: 9,
      floor: 16,
      hero: "bellguard",
      stage(run) {
        alone(run)
        const lurk = put(run, "skylurk", { away: 1, health: 34, up: 5 })
        const beetle = put(run, "candleback", { away: 1, health: 30 })
        Object.assign(lurk, { stunSteps: 0 })
        Object.assign(beetle, { stunSteps: 100 })
        run.hero.safeSteps = 130
      },
      press: (at, { hero, rooms, at: here }) => {
        const [lurk] = rooms[here].foes
        const isSecond = at > 330
        if (lurk?.kind !== "skylurk") return {}
        if (!isSecond) {
          return lurk.mood === "windup" && lurk.moodSteps > 20
            ? { left: hero.x > lurk.x - 260 }
            : {}
        }
        const isUp = hero.y < lurk.y + 40
        return { attack: isUp && at % 14 < 3, right: hero.x < lurk.x - 60 }
      },
      steps: 620,
    }),
  /** A hop, and then a proper jump. */
  "roof-box": () =>
    inRoom({
      room: "ironingDay",
      part: 2,
      column: 9,
      floor: 16,
      hero: "foxglove",
      stage(run) {
        alone(run)
        const boa = put(run, "hatboa", { away: 4, health: 26 })
        Object.assign(boa, { stunSteps: 0 })
      },
      press: (at, { hero, rooms, at: here }) => {
        const [boa] = rooms[here].foes
        if (at > 200 && at < 240) return { jump: true }
        if (at < 60 || at > 200) return { jump: at === 60 }
        if (at < 66) return { jump: true }
        const isNear = boa && boa.x - hero.x < 190
        if (boa?.mood !== "rest" && boa?.solo !== "lies") return {}
        return { right: !isNear, attack: isNear && at % 24 < 3 }
      },
      steps: 330,
    }),
  "roofs-rod-hero": roofs(
    (run) => {
      put(run, "rodomontade", { away: 5, health: 40 })
    },
    (at) => ({ right: at > 70 && at < 84 }),
  ),
  "roofs-rod-struck": roofs(
    (run) => {
      put(run, "rodomontade", { away: 2, health: 40 })
    },
    (at) => ({ attack: at >= 58 && at < 60, left: at > 76 && at < 100 }),
  ),
  /** It walks and boasts, ducks, points, is stuck, and is struck itself the next time. */
  "roofs-rod-acts": () =>
    inRoom({
      room: "vaneRoof",
      part: 3,
      column: 49,
      floor: 14,
      stage(run) {
        alone(run)
        const rod = put(run, "rodomontade", { away: 5, health: 200 })
        Object.assign(rod, { stunSteps: 0, moodSteps: -10, facing: -1 })
      },
      press(at, { hero, rooms, at: here }) {
        const [rod] = rooms[here].foes
        if (rod?.kind !== "rodomontade") return {}
        // It is no nap that this is about.
        if (rod.mood === "idle" && at % 50 < 2) return { jump: true }
        const isSecond = rod.strikes > 0
        const isSet = rod.mood === "windup" && !!rod.bolt?.isSet
        if (!isSecond) return { left: isSet && hero.x > 48.2 * 60 }
        const isNear = Math.abs(rod.x - hero.x) < 150
        if (rod.mood !== "windup") return {}
        if (rod.attack !== "") return { left: hero.x > 48.2 * 60 }
        return { right: !isNear, attack: isNear && at % 12 < 2 }
      },
      steps: 560,
    }),
  "roofs-rod-other": roofs((run) => {
    put(run, "rodomontade", { away: 5, health: 40 })
    put(run, "dandelord", { away: 9, up: 4, health: 12 })
  }),
  "roofs-sock-gale": roofs(
    (run) => {
      put(run, "sockdolager", { away: 6, up: 1, health: 32 })
      put(run, "leaflet", { away: 3, up: 2, health: 12 })
    },
    (at) => ({ jump: at > 90 && at < 110, right: at > 90 && at < 130 }),
  ),
  "roofs-sock-burst": roofs(
    (run) => {
      put(run, "sockdolager", { away: 3, up: 1, health: 32 })
    },
    (at) => ({ right: at > 40 && at < 58, attack: at >= 56 && at < 58 }),
  ),
  "roofs-sock-rod": roofs((run) => {
    put(run, "sockdolager", { away: 7, up: 1, health: 32 })
    put(run, "rodomontade", { away: 3, health: 40 })
  }),
}
