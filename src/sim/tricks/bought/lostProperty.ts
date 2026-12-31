import { openPlace } from "@/src/sim/tricks/attic"
import type { Trick } from "./trick"

export const lostProperty: Trick = {
  begins(run, level) {
    const room = run.castle.start
    const { x, y } = openPlace(run, room)
    run.finds.bundles.push({ room, x, y, age: 0, picks: level })
  },
}
