import { EYE_LIGHT } from "@/src/draw/glass/gaze"
import { Container, Graphics } from "pixi.js"
import { CELL, cellAt } from "@/src/sim/grid"
import { disc } from "../foes/pieces"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import type { QuirkLook } from "./look"

const puffs = (colors: readonly string[]): Glass => [
  {
    points: [
      -66, 14, -74, -4, -58, -20, -42, -22, -34, -42, -10, -50, 12, -40, 24,
      -46, 46, -38, 52, -20, 70, -12, 72, 8, 56, 20, 0, 24, -48, 22,
    ],
    colors,
    light: 1.05,
    outer: 5,
    cut: (x, y) =>
      Math.hypot(x + 10, y + 26) < 25
        ? 0
        : (x < -30 ? 1 : x < 18 ? 2 : 3) + (y < 0 ? 0 : 3),
  },
]
const calm = puffs(["#b9cdf0", "#a3b8e6", "#cfdcf6"])
const cross = puffs(["#6a68a8", "#585699", "#7a76b8"])

const lid = (x: number, way: number): Glass[number] => ({
  points: [
    x - 12,
    -12 - way * 6,
    x + 12,
    -12 + way * 6,
    x + 12,
    -8 + way * 6,
    x - 12,
    -8 - way * 6,
  ],
  colors: ["#1a1030"],
  isSharp: true,
  light: 0.3,
  outer: 1.5,
})
const eyes = (isCross: boolean): Glass => [
  disc(-16, -1, 8, 9, EYE_LIGHT, { light: 1.5, outer: 3 }),
  disc(20, -1, 8, 9, EYE_LIGHT, { light: 1.5, outer: 3 }),
  disc(-13, 1, 3.2, 4, "#1a1030", { light: 0.3, outer: 1 }),
  disc(23, 1, 3.2, 4, "#1a1030", { light: 0.3, outer: 1 }),
  ...(isCross ? [lid(-16, 1), lid(20, -1)] : []),
]
const calmEyes = eyes(false)
const crossEyes = eyes(true)

/** It points down, and is as long as 100. */
const bolt: Glass = [
  {
    points: [-9, 0, 12, 0, 3, 34, 17, 34, -8, 100, -2, 52, -17, 52],
    colors: ["#ffe27a", "#fff2b8"],
    isSharp: true,
    light: 1.6,
    outer: 4,
    cut: (_, y) => (y < 40 ? 0 : 1),
  },
]

const DROPS = 15
const ASIDE = 62
const FALLS = 11
const RAIN = "#a9d8ff"
const BOLT_STEPS = 22

export const ownCloud: QuirkLook = ({ burst, glow, shout, ring }) => {
  const body = { calm: createPart(calm).view, cross: createPart(cross).view }
  const face = {
    calm: createPart(calmEyes).view,
    cross: createPart(crossEyes).view,
  }
  const rain = new Graphics()
  const cloud = new Container({
    children: [body.calm, body.cross, face.calm, face.cross],
  })
  const halo = createHalo(bolt)
  halo.tint = "#ffd45a"
  const strike = new Container({ children: [halo, createPart(bolt).view] })
  strike.visible = false
  const before = new Container({ children: [rain, strike, cloud] })
  const drops = Array.from({ length: DROPS }, (_, i) => ({
    x: ((i * 47) % (ASIDE * 2)) - ASIDE,
    fell: (i * 71) % 260,
  }))
  let was = { x: 0, y: 0 }
  let now = was
  let sinceBolt = 1000

  return {
    before,
    step({ odd, events, freeze }) {
      for (const event of events) {
        if (event.type === "douse") {
          shout(
            "tsss",
            { x: event.x, y: event.y - 40 },
            { size: 28, color: "#cfe6ff" },
          )
          burst(event, {
            count: 9,
            colors: ["#e4f2ff", "#a9d8ff"],
            vy: -4,
            speed: 3,
            size: 18,
            gravity: -0.05,
          })
        }
        if (event.type === "bolt") {
          const { x, y, fromX, fromY } = event
          sinceBolt = 0
          const long = Math.hypot(x - fromX, y - fromY)
          strike.position.set(fromX, fromY + 14)
          strike.rotation = Math.atan2(y - fromY, x - fromX) - Math.PI / 2
          strike.scale.set(1.2, long / 100)
          glow(event, 150, "#ffe27a")
          ring(event, 110, ["#ffe27a", "#ffffff"])
          burst(event, { count: 12, colors: ["#ffe27a", "#ffffff"], speed: 9 })
        }
      }
      if (!odd.cloud || freeze > 0) return
      sinceBolt += 1
      const { x, y } = odd.cloud
      // Behind a door it is somewhere else at once.
      was = Math.hypot(x - now.x, y - now.y) > 200 ? { x, y } : now
      now = { x, y }
      for (const drop of drops) drop.fell += FALLS
    },
    draw({ odd, rooms, at }, alpha, _, time) {
      if (!odd.cloud) return
      const isCross = odd.cloud.crossSteps > 0
      const x = was.x + (now.x - was.x) * alpha
      const y = was.y + (now.y - was.y) * alpha
      const swell = isCross
        ? 1 + Math.sin(time * 0.9) * 0.04
        : 1 + Math.sin(time * 0.06) * 0.03
      cloud.position.set(x, y)
      cloud.scale.set(0.78 * swell, 0.78 / swell)
      cloud.rotation = (now.x - was.x) * 0.012
      for (const part of [body, face]) {
        part.calm.visible = !isCross
        part.cross.visible = isCross
      }
      const { grid } = rooms[at]
      rain.clear()
      for (const drop of drops) {
        const column = Math.floor((x + drop.x) / CELL)
        let row = Math.floor(y / CELL) + 1
        while (row < grid.length && cellAt(grid, column, row) === "empty")
          row += 1
        const far = Math.max(60, row * CELL - y - 14)
        const down = (drop.fell + alpha * FALLS) % far
        const top = y + 14 + down
        rain.moveTo(x + drop.x, top).lineTo(x + drop.x - 1, top + 13)
        // It splashes where it ends.
        if (far - down < 22) {
          rain
            .moveTo(x + drop.x - 8, row * CELL - 7)
            .lineTo(x + drop.x - 3, row * CELL - 2)
          rain
            .moveTo(x + drop.x + 8, row * CELL - 7)
            .lineTo(x + drop.x + 3, row * CELL - 2)
        }
      }
      rain.stroke({ color: RAIN, width: 3, alpha: 0.62, cap: "round" })
      strike.visible = sinceBolt < BOLT_STEPS
      strike.alpha = 1 - sinceBolt / BOLT_STEPS
    },
  }
}
