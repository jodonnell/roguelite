import { cosOf, sinOf } from "@/src/sim/angles"
import type { Run } from "@/src/sim/state"
import { ignite } from "./burn"
import type { Find, Thing } from "./find"
import { foesNear, heroMiddle, hit, mightOf, nip, putThing, tell } from "./harm"

const LEASH = 140
/** So many steps for once round the hero. */
const ROUND_STEPS = 80
const SIZE = 26
const BURN = 0.3
/** Off the leash it runs so fast, for so long, and hits as hard as this. */
const RUNS = 30
const RUN_STEPS = 24
const COMES_BACK = 38
const RUN_BLOW = 1.4

/** Where it is on its leash, seen from the hero. It is let out little by little. */
const onLeash = ({ age }: Thing) => {
  const far = LEASH * Math.min(1, age / 30)
  const way = (age / ROUND_STEPS) * Math.PI * 2
  return { x: cosOf(way) * far, y: sinOf(way) * far }
}

/** Away from the hero, and back to its place on the leash. */
const runOff = (run: Run, comet: Thing, since: number) => {
  const steps = comet.age - since
  if (steps <= RUN_STEPS) {
    comet.x += comet.facing * RUNS
    if (steps === RUN_STEPS) comet.struck = []
  } else {
    const { x, y } = heroMiddle(run)
    const place = onLeash(comet)
    const [toX, toY] = [x + place.x - comet.x, y + place.y - comet.y]
    // It gets faster, so that nobody can run away from it.
    const speed = COMES_BACK + (steps - RUN_STEPS) / 2
    const part = Math.min(1, speed / (Math.hypot(toX, toY) || 1))
    comet.x += toX * part
    comet.y += toY * part
    if (part === 1) comet.since = null
  }
  for (const foe of foesNear(run, comet, SIZE * 1.6)) {
    if (comet.struck.includes(foe.id)) continue
    comet.struck.push(foe.id)
    ignite(run, foe)
    hit(run, foe, mightOf(run) * RUN_BLOW, comet.wasX)
  }
}

export const cometOnALeash: Find = {
  name: "A Comet on a Leash",
  line: "It has seen a lamp-post, and would like to see it again.",
  does: "A comet circles you and burns enemies.",
  more: "Dash, and it shoots ahead.",
  theme: "fire",
  on: {
    dash(run, { direction }) {
      const comet = run.finds.things.find(
        ({ find }) => find === "cometOnALeash",
      )
      if (!comet || comet.since !== null) return
      const { x, y } = heroMiddle(run)
      Object.assign(comet, { x, y, facing: direction, since: comet.age })
      comet.struck = []
      tell(run, "cometOnALeash", { x, y }, 0)
    },
  },
  step(run) {
    const { things } = run.finds
    if (things.some(({ find }) => find === "cometOnALeash")) return
    putThing(run, {
      find: "cometOnALeash",
      ...heroMiddle(run),
      reach: SIZE,
      lasts: Infinity,
    })
  },
  move(run, comet) {
    if (comet.since !== null) {
      runOff(run, comet, comet.since)
      return
    }
    const { x, y } = heroMiddle(run)
    const place = onLeash(comet)
    comet.x = x + place.x
    comet.y = y + place.y
    if (comet.age === 1) {
      comet.wasX = comet.x
      comet.wasY = comet.y
    }
    // Each foe gets it once in half a round.
    if (comet.age % (ROUND_STEPS / 2) === 0) comet.struck = []
    for (const foe of foesNear(run, comet, SIZE)) {
      if (comet.struck.includes(foe.id)) continue
      comet.struck.push(foe.id)
      ignite(run, foe)
      nip(run, foe, mightOf(run) * BURN, x)
    }
  },
}
