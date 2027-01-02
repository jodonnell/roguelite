import type { Run } from "@/src/sim/state"
import { alone, inRoom, type Press, put, type Scene } from "./stage"

/* The Hatboa: a whole fight with it, and one that springs up at who jumps. */

const boaIn = ({ rooms, at }: Run) =>
  rooms[at].foes.find(({ kind }) => kind === "hatboa")

const withBoa = (press: Press, steps: number) => () =>
  inRoom({
    room: "ironingDay",
    part: 2,
    column: 9,
    floor: 16,
    hero: "bellguard",
    stage(run) {
      alone(run)
      Object.assign(put(run, "hatboa", { away: 8, health: 26 }), {
        stunSteps: 0,
        facing: -1,
      })
    },
    press,
    steps,
  })

/** It stays down, and hits what hangs to the floor. */
const answers: Press = (at, run) => {
  const boa = boaIn(run)
  if (!boa) return {}
  const isNear = boa.x - run.hero.x < 290
  const isWorn = boa.mood === "rest" || boa.solo === "lies"
  return { right: !isNear, attack: isWorn && isNear && at % 24 < 3 }
}

/** It jumps as the boa lets go, every time. */
const jumps: Press = (_, run) => {
  const boa = boaIn(run)
  if (!boa) return {}
  const isNear = boa.x - run.hero.x < 290
  const isJumping =
    boa.mood === "strike" || (boa.mood === "windup" && boa.moodSteps > 46)
  return { right: !isNear, jump: isJumping }
}

export const hatboaFilms: Readonly<Record<string, () => Scene>> = {
  "hatboa-fight": withBoa(answers, 400),
  "hatboa-jump": withBoa(jumps, 330),
}
