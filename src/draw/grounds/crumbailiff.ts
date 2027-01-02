import { Container, Graphics } from "pixi.js"
import { matAt, matOf, PIN_SIZE } from "@/src/sim/foes/crumbailiff"
import type { Foe } from "@/src/sim/foes/foe"
import type { Grid } from "@/src/sim/grid"
import { mix } from "../between"
import { disc } from "../foes/pieces"
import { line, ring, wash } from "../glass/brush"
import { preloadHalos } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import {
  type At,
  createBelongings,
  createDanger,
  type Ground,
  layStrip,
  SCALE,
} from "./ground"

const OVEN = "#ffb030"

/** The pin, seen from its end as it rolls: its handle sticks out to who looks. */
export const pin: Glass = [
  disc(0, 0, 40, 40, "#c87a42", {
    light: 1.2,
    outer: 6,
    painted: {
      high: "#ffdfa6",
      deep: "#5a2040",
      round: 10,
      strokes: [
        // Rings of a tree, and flour that has stuck to it.
        line(ring(0, 0, 29), 2.4, { width: [2.4], strength: 0.45 }),
        wash(ring(0, 0, 33, 33, 0.3, 1.7), 9, 0.9, "#fff6dc"),
        wash(ring(0, 0, 33, 33, 3.3, 4.3), 8, 0.8, "#fff6dc"),
      ],
    },
  }),
  disc(0, 0, 19, 19, "#ffd884", {
    outer: 4,
    light: 1.35,
    painted: { high: "#fffbe0", deep: "#a0501a", round: 7 },
  }),
  disc(5, 0, 8, 8, "#7a3a3a", {
    outer: 3,
    painted: { high: "#e09a62", round: 4 },
  }),
]
const MIDDLE = PIN_SIZE / 2

const crumb: Glass = [
  {
    points: [-13, 0, -15, -10, -4, -19, 9, -15, 15, -4, 11, 1],
    colors: ["#ffd98a", "#ffb84a"],
    light: 1.35,
    outer: 4,
    cut: (x) => (x < 1 ? 0 : 1),
  },
]

const drawMat = (foe: Foe, grid: Grid) => {
  const { left, right } = matOf(foe, grid)
  const g = new Graphics()
  const floor: At = (x) => matAt(foe, grid, x)
  // A fringe at both ends says where it is over.
  for (const [x, way] of [
    [left, -1],
    [right, 1],
  ] as const) {
    for (let i = 0; i < 3; i += 1) {
      g.moveTo(x, floor(x) - 2 - i * 3.5)
        .lineTo(x + way * 13, floor(x) + 1 - i * 3)
        .stroke({ color: "#ffe9b0", width: 2.4, cap: "round" })
    }
  }
  layStrip(g, [left, right], floor, 30, 10, (i) => ({
    color: i % 2 ? "#3fb0a0" : "#fff0cc",
  }))
  return g
}

/** Its mat with the crumb on it, and its pin as it rolls. */
export const crumbailiff = (): Ground => {
  preloadGlass([pin, crumb])
  preloadHalos([pin])
  const mats = createBelongings((foe, grid) => {
    const { view: relic } = createPart(crumb)
    relic.scale.set(SCALE)
    relic.position.set(foe.homeX, matAt(foe, grid, foe.homeX) - 10)
    return { view: new Container({ children: [drawMat(foe, grid), relic] }) }
  })
  const pins = createBelongings(() => createDanger(pin))
  type Pin = Readonly<{ step: number; x: number; from: number }>
  const lastPins = new WeakMap<Foe, Pin>()
  return {
    view: new Container({ children: [mats.view, pins.view] }),
    keep(foes) {
      mats.keep(foes)
      pins.keep(foes)
    },
    draw(foe, scene) {
      // The one with a crown has a whole room, and no mat.
      if (foe.reign) return
      const { grid, alpha } = scene
      mats.of(foe, grid)
      const { mood, attack, moodSteps } = foe
      const { view: rolling, glow, halo } = pins.of(foe, grid)
      const isRolling = mood === "strike" && attack === "roll"
      rolling.visible = isRolling
      if (!isRolling) return
      // It is as hot as the oven that it was thrown from.
      glow.alpha = 1
      halo.tint = OVEN
      // It turns as far as it goes, and is drawn between its places.
      const was = lastPins.get(foe) ?? { step: -1, x: foe.aimX, from: foe.aimX }
      if (was.step !== moodSteps) {
        const from = was.step === moodSteps - 1 ? was.x : foe.aimX
        lastPins.set(foe, { step: moodSteps, x: foe.aimX, from })
      }
      const { from } = lastPins.get(foe) ?? was
      const x = mix(from, foe.aimX, alpha)
      rolling.position.set(x, matAt(foe, grid, x) - MIDDLE)
      rolling.rotation = x / MIDDLE
    },
  }
}
