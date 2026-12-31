import { Container, Graphics } from "pixi.js"
import { HEIGHT, OPENING_STEPS, WIDTH } from "@/src/sim/spells/sameDoorTwice"
import { smooth } from "../between"
import { line, ring, spot, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { arch } from "../glass/shapes"
import { INK } from "../look"
import { glowing, popIn, type SpellLook } from "./look"

const LEAF = ["#4a66e8", "#6c8cff"]
const FRAME = "#c8a0f0"
const BRASS = "#ffd46a"
/** What is behind it: the evening of the other place. */
const BEYOND = ["#fff2c0", "#ffc9a0", "#c79af0", "#7a68d8"]
const THICK = 9

const PAINT = { deep: "#241a88", high: "#c8d8ff", round: 8 }

/** The leaf of it hangs from its left side, at 0. Its foot is at 0. */
const leafOf = (wide: number, high: number): Shape[] => {
  const [half, top] = [wide / 2, -high]
  return [
    {
      points: arch(half, 0, wide, high),
      colors: LEAF,
      isSharp: true,
      light: 1.15,
      outer: 4.5,
      cut: (x) => Math.floor(x / (wide / 3)) % 2,
      painted: {
        ...PAINT,
        strokes: [
          line([wide / 3, top + 8, wide / 3, -4], 2.6, { width: [2.6] }),
          line([(wide * 2) / 3, top + 8, (wide * 2) / 3, -4], 2.6, {
            width: [2.6],
          }),
          wash([6, top * 0.36, wide - 6, top * 0.36], 5, 0.5),
          line([4, top * 0.3, wide * 0.7, top * 0.32], 3.2, { paint: BRASS }),
          line([4, top * 0.68, wide * 0.7, top * 0.66], 3.2, { paint: BRASS }),
        ],
      },
    },
    {
      points: ring(wide * 0.82, top * 0.46, wide * 0.075),
      colors: [BRASS],
      light: 1.5,
      outer: 3,
    },
  ]
}

const frameOf = (wide: number, high: number, thick: number): Shape => ({
  // Out along one side and back along the other, so that it is hollow.
  points: [
    ...arch(0, 0, wide + thick * 2, high + thick),
    ...reversed(arch(0, 0, wide, high)),
  ],
  colors: [FRAME, "#a878dc"],
  isSharp: true,
  light: 1.15,
  outer: 4,
  cut: (x, y) => (Math.floor(y / 36) + (x < 0 ? 1 : 0)) & 1,
  painted: { deep: "#4a2090", high: "#fff0ff", round: 5 },
})

function reversed(points: readonly number[]): number[] {
  const found: number[] = []
  for (let i = points.length - 2; i >= 0; i -= 2) {
    found.push(points[i], points[i + 1])
  }
  return found
}

const [INNER, HIGH] = [WIDTH - THICK, HEIGHT - 4]
const frame: Glass = [frameOf(INNER, HIGH, THICK)]
const leaf: Glass = leafOf(INNER, HIGH)

/** Two of them, one behind the other, and both ajar. */
const small = (x: number, y: number, size: number): Shape[] => {
  const beyond: Shape = {
    points: arch(x, y, 30 * size, 56 * size),
    colors: [BEYOND[0], BEYOND[1]],
    isSharp: true,
    light: 1.5,
    outer: 3.5,
    cut: (_, at) => (at < y - 26 * size ? 0 : 1),
    painted: {
      deep: "#b870c0",
      high: "#fffce8",
      round: 8,
      strokes: [
        spot(
          [-9, 0, -4, -20, 3, -20, 9, 0].map(
            (at, i) => at * size + (i % 2 ? y - 2 : x + 3),
          ),
          "#8a68d0",
          { strength: 0.55 },
        ),
      ],
    },
  }
  const ajar: Shape = {
    points: [-16, 0, -16, -44, -11, -53, 0, -50, 0, 6].map(
      (at, i) => at * size + (i % 2 ? y : x),
    ),
    colors: [LEAF[1]],
    isSharp: true,
    light: 1.15,
    outer: 3.5,
    painted: PAINT,
  }
  return [beyond, ajar]
}
const emblem: Glass = [...small(20, 18, 0.88), ...small(-15, 38, 1.12)]

const FLASHES = 14
const LASTS = 600
const CLOSES = 24

export const sameDoorTwice: SpellLook = {
  emblem,
  colors: [...LEAF, BRASS],
  light: [0.7, 0.75, 1],
  pictures: [frame, leaf],
  behind: ["door"],
  create() {
    const light = new Graphics()
    const swinging = glowing(leaf, LEAF[1], 10)
    swinging.x = -INNER / 2
    const around = glowing(frame, FRAME, 22)
    const view = new Container({ children: [light, around, swinging] })
    const hole = new Graphics()
      .poly([...arch(0, 0, INNER, HIGH)])
      .fill("#ffffff")
    view.addChildAt(hole, 1)
    light.mask = hole
    /** When something last came through. */
    let passed = -FLASHES
    return {
      view,
      draw({ age, x }, time, { run }) {
        for (const event of run.events) {
          if (event.type !== "spell" || event.deed !== "worked") continue
          if (event.spell === "sameDoorTwice" && event.x === x) passed = age
        }
        const came = popIn(time, OPENING_STEPS)
        view.scale.set(0.3 + 0.7 * came, Math.max(0.02, came))
        const shut = smooth((time - LASTS + CLOSES) / CLOSES)
        const open = smooth((time - 6) / 14) * (1 - shut)
        // The leaf is nearly edge on when it stands open.
        swinging.scale.x = 1 - 0.7 * open
        swinging.skew.y = -0.24 * open
        const flash = Math.max(0, 1 - (time - passed) / FLASHES)
        light.clear()
        light
          .rect(-WIDTH, -HEIGHT * 1.1, WIDTH * 2, HEIGHT * 1.2)
          .fill(BEYOND[3])
        // Rings of evening light, that go off into the distance.
        for (let i = 0; i < 6; i += 1) {
          const far = (i + ((time / 40) % 1)) / 6
          const size = 1 - far
          light
            .poly([...arch(0, -34 * far, INNER * size, HIGH * size)])
            .fill({ color: BEYOND[2 - (i % 3)], alpha: 0.35 + 0.35 * far })
            .stroke({ color: INK, width: 2, alpha: 0.35 })
        }
        light
          .rect(-WIDTH, -HEIGHT * 1.1, WIDTH * 2, HEIGHT * 1.2)
          .fill({ color: "#fffbe0", alpha: 0.75 * flash })
      },
    }
  },
}
