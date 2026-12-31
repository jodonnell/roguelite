import { Container, Graphics } from "pixi.js"
import { cakeOf, EATS_STEPS } from "@/src/sim/champions/crumbailiff"
import { TRICK } from "@/src/sim/champions/champion"
import { floorUnder } from "@/src/sim/finds/harm"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import { walkTo } from "@/src/sim/slopes"
import { mix } from "../../between"
import { WARNING } from "../../foes/figure"
import { disc } from "../../foes/pieces"
import { along, line, spot, wash } from "../../glass/brush"
import { preloadHalos } from "../../glass/halo"
import type { Glass } from "../../glass/paintPart"
import { createPart, preloadGlass } from "../../glass/part"
import { createDanger, warn } from "../../grounds/ground"
import { INK } from "../../look"
import { lootGlass } from "../../things/loot"
import { words } from "../../words"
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

const stand: Glass = [
  {
    points: [
      -40, -26, 40, -26, 34, -18, 8, -16, 7, -8, 20, 0, -20, 0, -7, -8, -8, -16,
      -34, -18,
    ],
    colors: ["#e8b44a"],
    isSharp: true,
    light: 1.2,
    outer: 5,
    painted: { deep: "#8a3a3c", high: "#fff6b8" },
  },
]
const dome: Glass = [
  {
    points: [-36, -26, -38, -58, -26, -82, 0, -92, 26, -82, 38, -58, 36, -26],
    colors: ["#a8dcf8"],
    light: 1.3,
    outer: 5,
    painted: {
      deep: "#3a6ac0",
      high: "#ffffff",
      round: 10,
      strokes: [line([-26, -38, -28, -58, -18, -74], 5, { paint: "light" })],
    },
  },
  disc(0, -98, 8, 8, "#e8b44a", { outer: 4, light: 1.3 }),
]

const board: Glass = [
  {
    points: [
      ...along([-72, -30, 0, -34, 72, -30], 2, (x, y) => [x, y]).flat(),
      74,
      26,
      0,
      30,
      -74,
      26,
    ],
    colors: ["#3a2a78"],
    isSharp: true,
    light: 1.15,
    outer: 5,
    painted: { deep: "#180a40", high: "#9a8af0", round: 8 },
  },
]

const write = (text: string, y: number, size: number, color: string) => {
  const made = words(text, 0, y, { size, color })
  made.anchor.set(0.5)
  return made
}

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

/** The cake that it offers, and its pin with the dough on it. */
export const crumbailiff = (): Realm => {
  preloadGlass([pin, stand, dome, board, lootGlass.cake])
  preloadHalos([pin])
  const cake = createPart(lootGlass.cake).view
  cake.position.set(0, -28)
  const lid = createPart(dome).view
  lid.alpha = 0.32
  const sign = new Container({
    children: [
      createPart(board).view,
      write("eat now", -13, 27, "#ffe27a"),
      write("pay later", 12, 21, "#d8ccff"),
    ],
  })
  sign.position.set(0, -168)
  const eaten = new Graphics()
  const offer = new Container({
    children: [createPart(stand).view, cake, lid, sign, eaten],
  })
  const { view: rolling, glow, halo } = createDanger(pin)
  halo.tint = WARNING
  offer.visible = false
  rolling.visible = false
  let was = { step: -1, x: 0, from: 0 }
  return {
    view: new Container({ children: [offer, rolling] }),
    draw(lords, scene) {
      const [foe] = lords
      const { reign } = foe ?? {}
      offer.visible = reign?.pact === "offered"
      rolling.visible = false
      if (!foe || !reign) return
      const { grid, run, time, alpha } = scene
      if (offer.visible) {
        const { x, y } = cakeOf(foe, run)
        offer.position.set(x, y)
        sign.rotation = Math.sin(time * 0.05) * 0.04
        // As it is being eaten, the lid goes up.
        const part = reign.beat / EATS_STEPS
        lid.position.y = -part * 46
        lid.rotation = part * 0.3
        eaten.clear()
        if (part > 0) {
          eaten
            .roundRect(-40, 10, 80, 9, 4)
            .fill(INK)
            .roundRect(-38, 12, 76 * part, 5, 2)
            .fill("#8af06a")
        }
        return
      }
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
      glow.alpha = 0.9
    },
  }
}
