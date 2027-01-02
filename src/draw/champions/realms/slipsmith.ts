import { Container, Graphics } from "pixi.js"
import { floorUnder } from "@/src/sim/finds/harm"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import { placeOf } from "../../between"
import { line, spot } from "../../glass/brush"
import type { Glass } from "../../glass/paintPart"
import { createPart, preloadGlass } from "../../glass/part"
import { warn } from "../../grounds/ground"
import { INK } from "../../look"
import type { Realm } from "./realm"

/** What oil shines in. */
const SHEEN = ["#5ae0ff", "#c08aff", "#8affc0", "#ffb0f0"]

/** What has been taken is of the color of what heals. */
const LIFE = ["#8af06a", "#e8ffb0"]
/** The jar is full with so much. */
const FULL = 45
const MOST_WARNED = 16 * CELL

const jar: Glass = [
  {
    points: [
      -22, 0, -27, -10, -27, -38, -18, -47, 18, -47, 27, -38, 27, -10, 22, 0,
    ],
    colors: ["#a8dcf8"],
    light: 1.3,
    outer: 5,
    painted: {
      deep: "#3a6ac0",
      high: "#ffffff",
      round: 12,
      strokes: [
        line([-18, -36, -20, -20, -17, -8], 4, { paint: "light" }),
        spot([12, -38, 19, -34, 19, -24, 13, -28], "#ffffff"),
      ],
    },
  },
  {
    points: [-20, -46, 20, -46, 22, -58, -22, -58],
    colors: ["#e8b44a"],
    isSharp: true,
    light: 1.2,
    outer: 4.5,
    painted: { deep: "#8a3a3c", high: "#fff6b8" },
  },
]

/** The end of the floor, that way: as far as it can slide. */
const endOf = (grid: Grid, foe: Foe) => {
  let far = 0
  while (far < MOST_WARNED) {
    const x = foe.x + foe.facing * (far + CELL / 2)
    if (isStoneAt(grid, x, foe.y - foe.height * 0.7)) break
    if (floorUnder(grid, x, foe.y - 20) === null) break
    far += CELL / 2
  }
  return foe.x + foe.facing * far
}

/** What it has of the hero, in a jar on its back, and the way that it slides. */
export const slipsmith = (): Realm => {
  preloadGlass([jar])
  const glow = new Graphics()
  const glass = createPart(jar).view
  glass.alpha = 0.72
  const held = new Container({ children: [glass, glow] })
  held.visible = false
  return {
    view: held,
    draw(lords, scene) {
      const [foe] = lords
      const stolen = foe?.reign?.stolen ?? 0
      held.visible = stolen > 0
      if (!foe) return
      const { paint, grid, alpha, time } = scene
      const { x, y } = placeOf(foe, alpha)
      const floor = (at: number) => floorUnder(grid, at, foe.y - 70) ?? foe.y
      if (foe.mood === "windup") {
        warn(scene, [foe.x, endOf(grid, foe)], floor, foe.moodSteps / 24)
      }
      if (foe.mood === "strike") {
        // It leaves a track of all colors but red.
        SHEEN.forEach((color, i) => {
          const from = x - foe.facing * (30 + foe.moodSteps * 5 + i * 22)
          const wide = Math.abs(x - from)
          paint
            .roundRect(Math.min(x, from), y - 5 - i * 2.5, wide, 5, 2.5)
            .fill({ color, alpha: 0.75 })
        })
      }
      if (!held.visible) return
      const bob = Math.sin(time * 0.3) * (Math.abs(foe.vx) > 1 ? 5 : 1.5)
      held.position.set(x - foe.facing * 46, y - foe.height * 0.62 + bob)
      held.rotation = -foe.facing * (0.14 + bob * 0.012)
      const full = Math.min(1, stolen / FULL)
      const r = 8 + full * 10 + Math.sin(time * 0.2) * 1.5
      glow.clear()
      glow.circle(0, -22, r * 2.4).fill({ color: LIFE[0], alpha: 0.22 })
      glow.circle(0, -22, r * 1.6).fill({ color: LIFE[0], alpha: 0.3 })
      glow.circle(0, -22, r).fill(LIFE[0]).stroke({ color: INK, width: 3 })
      glow.circle(-r * 0.2, -22 - r * 0.2, r * 0.55).fill(LIFE[1])
    },
  }
}
