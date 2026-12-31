import { INK } from "@/src/draw/look"
import { KNOCKS_AFTER, knocksOf } from "@/src/sim/tricks/bought/doorKnocker"
import type { TrickView } from "./look"

/** Where a door has burst, a knocker still hangs, and swings back to knock. */
export const createDoorKnocker = (): TrickView => ({
  draw({ run, alpha, over }) {
    for (const { x, y, left } of knocksOf(run).knocks) {
      const part = (left - alpha) / KNOCKS_AFTER
      if (part > 1) continue
      const raised = Math.sin(Math.min(1, part * 1.25) * Math.PI) * 1.1
      const at = { x, y: y - 96 }
      over
        .circle(at.x, at.y, 15)
        .fill("#ffcf5a")
        .stroke({ color: INK, width: 5 })
      const ring = {
        x: at.x + Math.sin(raised) * 40,
        y: at.y + Math.cos(raised) * 40,
      }
      over.circle(ring.x, ring.y, 26).stroke({ color: INK, width: 19 })
      over.circle(ring.x, ring.y, 26).stroke({ color: "#ffb93a", width: 10 })
    }
  },
})
