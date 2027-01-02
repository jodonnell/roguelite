import { foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { interrupt } from "@/src/sim/trinkets/startle"
import type { Find, Thing } from "./find"
import { putThing, tell } from "./harm"

/** So long it is worn, if nothing gives the thief away before. */
export const FACE_STEPS = 330
/** One that is robbed again and again knows the trick. */
const LORD_STEPS = 150

/** So long they need to see who it was, as the thief may stand in the midst of them. */
const PUZZLED_STEPS = 40

/** The face that is worn now. It lies in the room as the place of the theft. */
export const faceOf = ({ finds }: Run): Thing | undefined =>
  finds.things.find(({ find }) => find === "borrowedFace")

export const isMasked = (run: Run): boolean => faceOf(run) !== undefined

/** It falls off, and that is seen. */
const dropFace = (run: Run) => {
  if (!isMasked(run)) return
  takeOff(run)
  const { hero } = run
  hero.safeSteps = Math.max(hero.safeSteps, PUZZLED_STEPS)
  tell(run, "borrowedFace", { x: hero.x, y: hero.y - 80 }, 38)
}

const takeOff = (run: Run) => {
  run.finds.things = run.finds.things.filter(
    ({ find }) => find !== "borrowedFace",
  )
}

export const borrowedFace: Find = {
  name: "The Borrowed Face",
  line: "It was hardly worn. The ears are still warm.",
  does: "Steal: nobody attacks you until you attack.",
  more: "They all run to where you stole.",
  theme: "thorns",
  hero: "magpie",
  on: {
    knack(run, { what, x, y }) {
      if (what === "threw" || what === "threw back") dropFace(run)
      if (what !== "stole" && what !== "snatched") return
      takeOff(run)
      const passed = run.hero.knack?.of === "magpie" && run.hero.knack.passed
      const foe = passed ? foeWith(run, passed.foe) : null
      const isLord = !!foe && !!(foes[foe.kind] as FoeKind).isBoss
      putThing(run, {
        find: "borrowedFace",
        x,
        // Where its feet are, as they go for those.
        y: foe?.y ?? y,
        kind: foe?.kind ?? null,
        lasts: isLord ? LORD_STEPS : FACE_STEPS,
      })
      tell(run, "borrowedFace", { x, y }, 0)
    },
  },
  step(run) {
    const { move } = run.hero
    if (["swing", "plunge", "hurt"].includes(move)) dropFace(run)
    const face = faceOf(run)
    if (!face) return
    run.lure = { x: face.x, y: face.y }
    for (const foe of run.rooms[run.at].foes) interrupt(run, foe)
  },
}
