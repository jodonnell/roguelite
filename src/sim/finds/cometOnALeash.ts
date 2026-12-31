import type { Find } from "./find"
import { foesNear, heroMiddle, mightOf, nip, putThing } from "./harm"

const LEASH = 140
/** So many steps for once round the hero. */
const ROUND_STEPS = 80
const SIZE = 26
const BURN = 0.45

export const cometOnALeash: Find = {
  name: "A Comet on a Leash",
  line: "It has seen a lamp-post, and would like to see it again.",
  does: "A small comet runs round you, and singes the foes that it meets.",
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
    const { x, y } = heroMiddle(run)
    // It is let out little by little.
    const far = LEASH * Math.min(1, comet.age / 30)
    const way = (comet.age / ROUND_STEPS) * Math.PI * 2
    comet.x = x + Math.cos(way) * far
    comet.y = y + Math.sin(way) * far
    if (comet.age === 1) {
      comet.wasX = comet.x
      comet.wasY = comet.y
    }
    // Each foe gets it once in half a round.
    if (comet.age % (ROUND_STEPS / 2) === 0) comet.struck = []
    for (const foe of foesNear(run, comet, SIZE)) {
      if (comet.struck.includes(foe.id)) continue
      comet.struck.push(foe.id)
      nip(run, foe, mightOf(run) * BURN, x)
    }
  },
}
