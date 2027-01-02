import { Container, Graphics } from "pixi.js"
import { GIANT_WARNING, STONE_SIZE } from "@/src/sim/quirks/giantSteps"
import { mix } from "../between"
import { EDGE, EMBER } from "../danger/hot"
import { line } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import type { QuirkLook } from "./look"

/** It is as large as what it hits: 62 from side to side. */
export const stone: Glass = [
  {
    points: [
      -28, -20, -9, -31, 16, -28, 31, -9, 27, 18, 8, 31, -20, 26, -31, 4,
    ],
    colors: ["#b0a4dc", "#978bc8", "#c4b8ea"],
    isSharp: true,
    light: 1.2,
    outer: 5.5,
    cut: (x, y) => (x + y * 0.4 < -6 ? 0 : y - x * 0.5 < 2 ? 1 : 2),
    painted: {
      deep: "#3a2a80",
      high: "#fff4e0",
      round: 12,
      strokes: [
        line([-20, -14, -2, -24, 17, -21], 3, { paint: "light" }),
        line([-8, -30, -3, -14, -13, -2, -2, 9], 3),
      ],
    },
  },
]
/** Where it was in the wall until a moment ago. */
const hole: Glass = [
  {
    points: [
      -33, -23, -11, -37, 19, -33, 36, -10, 32, 21, 9, 36, -23, 31, -37, 5,
    ],
    colors: ["#1c1440"],
    isSharp: true,
    light: 0.4,
    outer: 4,
  },
]
const DUST = ["#c4b8ea", "#8d82c0", "#efe6ff"]
const WORDS = ["THOOM", "DOOM", "BOOOM"]

const createStone = () => {
  const halo = createHalo(stone)
  halo.tint = EMBER
  const rock = new Container({ children: [halo, createPart(stone).view] })
  return { rock, halo, gap: createPart(hole).view }
}

export const giantSteps: QuirkLook = ({ burst, shout }) => {
  preloadGlass([stone, hole])
  const marks = new Graphics()
  const behind = new Container()
  const before = new Container<Container>({ children: [marks] })
  const shown = new Map<number, ReturnType<typeof createStone>>()
  let landings = 0

  return {
    behind,
    before,
    step({ odd, events, freeze }, time) {
      for (const { type, x, y } of events) {
        if (type !== "quake") continue
        shout(
          WORDS[landings % WORDS.length],
          { x, y: y - 190 },
          { size: 60, color: "#efe6ff", rises: 2.5 },
        )
        landings += 1
      }
      const stones = odd.stones ?? []
      const ids = new Set(stones.map(({ id }) => id))
      for (const [id, { rock, gap }] of shown) {
        if (ids.has(id)) continue
        rock.destroy({ children: true })
        gap.destroy({ children: true })
        shown.delete(id)
      }
      for (const { id, x, y, waits } of stones) {
        if (!shown.has(id)) {
          const one = createStone()
          one.gap.position.set(x, y)
          behind.addChild(one.gap)
          before.addChild(one.rock)
          shown.set(id, one)
        }
        if (freeze > 0 || waits === 0 || Math.floor(time) % 4 !== 0) continue
        // It trickles down first, right to where the stone will be.
        burst(
          { x: x + Math.sin(time * 1.7) * 22, y: y + 18 },
          {
            count: 2,
            colors: DUST,
            vy: 5,
            speed: 1,
            size: 13,
            gravity: 0.3,
            life: 40,
          },
        )
      }
    },
    draw({ odd }, alpha, _, time) {
      marks.clear()
      for (const { id, x, y, wasY, floor, waits } of odd.stones ?? []) {
        const one = shown.get(id)
        if (!one) continue
        const isLoose = waits > 0
        const near = isLoose ? 1 - waits / GIANT_WARNING : 1
        one.rock.position.set(
          x + (isLoose ? Math.sin(time * 1.5) * 3 * near : 0),
          mix(wasY, y, alpha),
        )
        one.rock.rotation = isLoose
          ? Math.sin(time * 1.1) * 0.05 * near
          : (y - floor) * 0.0012
        one.halo.alpha = near
        // Its shadow on the floor closes in, and gets hot at its rim.
        const wide = (STONE_SIZE / 2) * (1.9 - 0.8 * near)
        marks
          .ellipse(x, floor - 3, wide, 8)
          .fill({ color: "#1a1030", alpha: 0.25 + near * 0.4 })
          .ellipse(x, floor - 3, wide, 8)
          .stroke({ color: EDGE, width: 3.5, alpha: 0.3 + near * 0.7 })
      }
    },
  }
}
