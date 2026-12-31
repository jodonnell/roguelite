import { fan } from "@/src/draw/glass/cuts"
import { arch, box } from "@/src/draw/glass/shapes"
import { WINDOW } from "@/src/draw/pages/hen/camera"
import { GO_PLACE, TAIL } from "@/src/session/feathers"
import { cutHenDoors } from "./henDoors"
import type { Plate } from "./plate"
import { cutFrame, cutPanel, cutWall } from "./wall"

/** What stands around the hen of the house: the sky, a panel for words, and the door. */
export const upgradesPlate: Plate = {
  sun: { x: 700, y: -700 },
  draw(on) {
    cutWall(on)
    const { x: middle, foot, width, height } = WINDOW
    const outline = arch(middle, foot, width, height)
    cutFrame(on, "frame", arch(middle, foot + 28, width + 56, height + 56))
    on("sky")(outline, {
      colors: ["#243a94", "#2c3e9c", "#3a3694", "#22488e"],
      light: 0.62,
      unlit: 0.3,
      cut: fan(TAIL.x, TAIL.y, 11, [1, 330, 500, 660]),
      lead: 5,
    })

    cutHenDoors(on)
    cutPanel(on, "panel", arch(1640, 806, 440, 664))
    const { x, y } = GO_PLACE
    const door = [
      x - 220,
      y + 90,
      x - 220,
      y - 48,
      x - 130,
      y - 82,
      x,
      y - 98,
      x + 130,
      y - 82,
      x + 220,
      y - 48,
      x + 220,
      y + 90,
    ]
    cutFrame(
      on,
      "door",
      door.map((value, i) =>
        i % 2 ? y + (value - y) * 1.17 : x + (value - x) * 1.08,
      ),
    )
    on("door")(door, {
      colors: ["#e88a2e", "#f59f3e", "#d8702e", "#ffb450"],
      light: 0.8,
      unlit: 0.36,
      cut: fan(x, y + 130, 22, [150]),
    })
    on("door")(box(x - 220, y + 78, 440, 12), {
      colors: ["#ffd564", "#ffc23e"],
      light: 1,
      unlit: 0.6,
      cut: (px) => Math.floor(px / 62),
      lead: 4,
    })
  },
}
