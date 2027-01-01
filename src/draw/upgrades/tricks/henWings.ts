import { Container } from "pixi.js"
import { mix } from "@/src/draw/between"
import { line, wash } from "@/src/draw/glass/brush"
import type { Glass, Shape } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { limb } from "@/src/draw/glass/shapes"
import { createSpring } from "@/src/draw/spring"
import {
  BEAT_STEPS,
  FLIES_STEPS,
  wingsOf,
} from "@/src/sim/tricks/bought/henWings"
import type { TrickView } from "./look"

const QUILLS = [
  [-52, -112, 15],
  [-84, -92, 16],
  [-106, -64, 16],
  [-112, -34, 15],
  [-102, -6, 14],
] as const
const COLORS = ["#a4c0e4", "#c8dcf6", "#ecf6ff", "#c8dcf6", "#9ab4dc"]
const AIR = { deep: "#4a5ca8", high: "#ffffff" }

/** One wing, spread to the left of the shoulder at 0, 0. */
const wing: Glass = [
  ...QUILLS.map(([x, y, wide], i): Shape => ({
    points: limb([-6, -6, x * 0.55 - 6, y * 0.6 - 8, x, y], [8, wide, 7]),
    colors: [COLORS[i]],
    light: 1.15,
    outer: 5,
    painted: {
      ...AIR,
      round: 11,
      strokes: [
        line([-8, -8, x * 0.55 - 6, y * 0.6 - 8, x * 0.94, y * 0.94], 2.4, {
          strength: 0.65,
        }),
      ],
    },
  })),
  {
    points: [10, 4, 2, -26, -20, -50, -46, -50, -58, -28, -46, -4, -20, 10],
    colors: ["#e8c890", "#ffe6b8", "#f4d8a4"],
    light: 1.12,
    outer: 5,
    inner: 2.4,
    cut: (x, y) => Math.floor((x * 0.8 + y + 200) / 26),
    painted: {
      deep: "#8a5a5a",
      high: "#fffbe8",
      round: 14,
      strokes: [wash([-40, -14, -20, 2, 0, -4], 9, 0.35)],
    },
  },
]

/** Two wings at the back of the hero, for as long as they carry it. */
export const createHenWings = (): TrickView => {
  const near = createPart(wing).view
  const far = createPart(wing).view
  far.tint = "#b8bce8"
  const behind = new Container({ children: [far, near] })
  const spread = createSpring(0, { stiffness: 0.3, damping: 0.66 })
  let last = -1
  return {
    behind,
    draw({ run, now, x, spots }) {
      const wings = wingsOf(run)
      if (run.step !== last) {
        last = run.step
        spread.step(wings.open > 0 ? 1 : 0)
      }
      const open = Math.max(0, spread.now())
      behind.visible = open > 0.04
      if (!behind.visible) return
      const { facing } = run.hero
      const isFresh = wings.breath > 0
      // Down with force and up again slowly; the tired ones are only held out.
      const part = (wings.open % BEAT_STEPS) / BEAT_STEPS
      const beat = isFresh
        ? Math.cos(part * Math.PI * 2) * 0.55
        : 0.1 + Math.sin(now * 0.3) * 0.05
      const tired = 1 - wings.breath / FLIES_STEPS
      behind.position.set(mix(x, spots.back.x, 0.6), spots.back.y - 4)
      behind.scale.set(facing * open, open)
      near.rotation = -0.05 - beat
      near.scale.set(1.02)
      far.position.set(12, -4)
      far.rotation = 0.5 - beat * 0.9
      far.scale.set(0.9)
      near.alpha = 1 - tired * 0.25
    },
  }
}
