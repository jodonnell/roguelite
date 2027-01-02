import { TRICK } from "@/src/sim/champions/champion"
import { isStray } from "@/src/sim/champions/crumbailiff"
import { floorUnder } from "@/src/sim/finds/harm"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import { walkTo } from "@/src/sim/slopes"
import { mix } from "../../between"
import { WARNING } from "../../foes/figure"
import { disc } from "../../foes/pieces"
import { line, spot, wash } from "../../glass/brush"
import { preloadHalos } from "../../glass/halo"
import type { Glass } from "../../glass/paintPart"
import { preloadGlass } from "../../glass/part"
import { createDanger, warn } from "../../grounds/ground"
import type { Realm } from "./realm"

const DOUGH = "#ffe6b0"
const R = 60

/** The end of the pin, with all that sticks to it. It is cut 120 wide. */
const pin: Glass = [
  {
    points: Array.from({ length: 22 }, (_, i) => {
      const way = (i / 22) * Math.PI * 2
      const r = R - (i % 2 ? 6 : 0) - (i % 5 === 0 ? 3 : 0)
      return [Math.cos(way) * r, Math.sin(way) * r]
    }).flat(),
    colors: [DOUGH],
    light: 1.2,
    outer: 6,
    painted: {
      deep: "#c07a5a",
      high: "#ffffff",
      round: 20,
      strokes: [
        // It is rolled up in layers.
        line([44, 6, 30, 34, -6, 44, -38, 24, -44, -10, -22, -38, 12, -40], 4, {
          strength: 0.7,
        }),
        line([30, -26, 40, -8], 4, { strength: 0.6 }),
        wash([-40, -26, -46, 4, -30, 32], 10, 0.5, "#e8a878"),
        // And a spoon that has been missed for a while.
        spot([-34, -4, -24, -10, -20, 2, -30, 8], "#7ab8e8"),
      ],
    },
  },
  disc(0, 0, 27, 27, "#c07a42", {
    light: 1.1,
    outer: 5,
    painted: { deep: "#5a2040", high: "#ffd89a", round: 12 },
  }),
  disc(0, 0, 11, 11, "#8a3a9a", { outer: 4 }),
]

const endOf = (grid: Grid, foe: Foe) => {
  let far = 0
  while (far < 14 * CELL) {
    const x = foe.x + foe.facing * (far + CELL / 2)
    const floor = walkTo(grid, foe, x)
    if (floor === null || isStoneAt(grid, x, floor - CELL / 2)) break
    far += CELL / 2
  }
  return foe.x + foe.facing * far
}

/** Its pin, with the dough on it. */
export const crumbailiff = (): Realm => {
  preloadGlass([pin])
  preloadHalos([pin])
  const { view: rolling, glow, halo } = createDanger(pin)
  halo.tint = WARNING
  rolling.visible = false
  let was = { step: -1, x: 0, from: 0 }
  return {
    view: rolling,
    draw(lords, scene) {
      const [foe] = lords
      const { reign } = foe ?? {}
      rolling.visible = false
      if (!foe || !reign) return
      const { grid, alpha } = scene
      if (foe.attack !== TRICK) return
      if (foe.mood === "windup") {
        const floor = (at: number) => floorUnder(grid, at, foe.y - 70) ?? foe.y
        warn(scene, [foe.x, endOf(grid, foe)], floor, foe.moodSteps / 30)
      }
      if (foe.mood !== "strike") return
      rolling.visible = true
      if (was.step !== foe.moodSteps) {
        const from = was.step === foe.moodSteps - 1 ? was.x : foe.aimX
        was = { step: foe.moodSteps, x: foe.aimX, from }
      }
      const x = mix(was.from, was.x, alpha)
      const half = reign.dough / 2
      rolling.scale.set(half / R)
      rolling.position.set(x, foe.aimY - half)
      rolling.rotation = x / half
      // It is red for as long as it can hurt the hero.
      halo.visible = !isStray(foe)
      glow.alpha = isStray(foe) ? 0 : 0.9
    },
  }
}
