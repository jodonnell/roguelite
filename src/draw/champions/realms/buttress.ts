import { floorUnder } from "@/src/sim/finds/harm"
import { layStrip } from "../../grounds/ground"
import type { Realm } from "./realm"

const DANGER = "#ff3a1e"

/** Where a loose stone is going to come down, it is red. */
export const buttress = (): Realm => ({
  draw(_, scene) {
    const { run, grid } = scene
    for (const { look, x, y, width, age, waits = 1 } of run.shots) {
      if (look !== "masonry") continue
      const floor = floorUnder(grid, x, y)
      if (floor === null) continue
      const isFalling = age > waits
      const pulse = 0.65 + 0.2 * Math.sin(scene.time * 0.4)
      const ends = [x - width * 0.6, x + width * 0.6] as const
      const alpha = isFalling ? 1 : pulse
      const red = { color: DANGER, alpha }
      layStrip(
        scene.paint,
        ends,
        () => floor,
        21,
        13,
        () => red,
      )
    }
  },
})
