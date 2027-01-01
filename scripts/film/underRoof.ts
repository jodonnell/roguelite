import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import type { HeroName } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import type { Scene } from "./scenes"

/*
 * What foes do together under the roof: "pair-hat", "pair-doubles" and "pair-fitting", and
 * "house-shakes" is what happens to all of them in the house in the attic. The
 * hero follows a script: it lets itself be hit by none of it, and hits back in the end.
 */

type Keys = Partial<Input>
type Tools = Readonly<{
  inRoom: (
    take: Readonly<{
      room: RoomName
      part: number
      hero: HeroName
      column: number
      floor: number
      stage: (run: Run) => void
      press: (at: number, run: Run) => Keys
      steps: number
    }>,
  ) => Scene
  alone: (run: Run) => void
  put: (
    run: Run,
    kind: FoeName,
    where: { away: number; health: number; up?: number },
  ) => Foe
}>

const ready = (run: Run, ...foes: readonly Foe[]) => {
  run.gone = 12
  run.pairRest = 0
  for (const foe of foes) {
    Object.assign(foe, {
      stunSteps: 0,
      moodSteps: 20,
      isGrounded: true,
      facing: foe.x < run.hero.x ? 1 : -1,
    })
  }
}

export const filmsOfRoof = ({
  inRoom,
  alone,
  put,
}: Tools): Record<string, () => Scene> => ({
  "pair-hat": () =>
    inRoom({
      room: "nurseryLine",
      part: 2,
      hero: "foxglove",
      column: 26,
      floor: 15,
      stage(run) {
        alone(run)
        run.rooms[run.at].traps = []
        const light = put(run, "skylurk", { away: 7, health: 34, up: 5 })
        ready(run, light, put(run, "hatboa", { away: 5, health: 26 }))
      },
      press(at, { hero, rooms, at: here }) {
        const boa = rooms[here].foes.find(({ kind }) => kind === "hatboa")
        if (!boa) return {}
        if (boa.mood === "windup" && boa.moodSteps > 12 && boa.aimY > 0)
          return { left: hero.x > boa.x - 190 }
        if (boa.mood !== "rest" || !boa.isGrounded) return {}
        const isNear = boa.x - hero.x < 170
        return { right: !isNear, attack: isNear && at % 24 < 3 }
      },
      steps: 420,
    }),
  "pair-doubles": () =>
    inRoom({
      room: "nurseryLine",
      part: 2,
      hero: "magpie",
      column: 30,
      floor: 15,
      stage(run) {
        alone(run)
        run.rooms[run.at].traps = []
        const left = put(run, "battledore", { away: -7, health: 30, up: 3 })
        const right = put(run, "battledore", { away: 7, health: 30, up: 3 })
        ready(run, left, right)
      },
      press(at, { hero, shots }) {
        const chick = shots.find(({ look }) => look === "chick")
        if (!chick || chick.isDown) return {}
        const comes = (hero.x - chick.x) * Math.sign(chick.vx)
        const isLow = chick.y > hero.y - 90
        if (at > 330) return { attack: isLow && comes > 60 && comes < 150 }
        return { jump: isLow && comes > -60 && comes < 200 }
      },
      steps: 520,
    }),
  "pair-fitting": () =>
    inRoom({
      room: "nurseryLine",
      part: 2,
      hero: "bellguard",
      column: 30,
      floor: 15,
      stage(run) {
        alone(run)
        run.rooms[run.at].traps = []
        const worm = put(run, "tapewyrm", { away: 8, health: 28 })
        ready(run, worm, put(run, "lonesole", { away: 4, health: 32, up: 4 }))
      },
      press(_, { hero, rooms, at: here }) {
        const worm = rooms[here].foes.find(({ kind }) => kind === "tapewyrm")
        if (!worm || worm.attack !== "fitting") return {}
        // Half a stride from where it stood is between two marks.
        return { left: worm.mood === "windup" && hero.x > worm.aimY - 100 }
      },
      steps: 420,
    }),
  "house-shakes": () =>
    inRoom({
      room: "dollsHouse",
      part: 2,
      hero: "magpie",
      column: 21,
      floor: 10,
      stage(run) {
        ready(run)
        const room = run.rooms[run.at]
        room.foes = room.foes.filter(({ kind }) => kind !== "battledore")
      },
      press: (at) => ({ right: at < 14, attack: at > 20 && at < 24 }),
      steps: 150,
    }),
})
