import { Container, Graphics } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { mix, smooth } from "../between"
import { along, line, ring, spot, wash } from "../glass/brush"
import { strips } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { OVER_STEPS, TURNING_STEPS } from "@/src/sim/spells/wrongWayUp"
import { INK } from "../look"
import { glowing, popIn, type SpellLook } from "./look"

const SNOW = ["#eef0ff", "#b9c8ff", "#ffffff"]
const PINE = "#3f8f7a"
const FOOT = { deep: "#5a2c70", high: "#ffe6a0", round: 7 }

/** A small house and a pine, in a ball of glass on a foot. Its middle is at 0, 0. */
const globe: Glass = [
  {
    points: ellipse(0, -4, 36, 34),
    colors: ["#6f86ee"],
    light: 1.1,
    outer: 4.5,
    painted: {
      deep: "#2c2c90",
      high: "#dfe6ff",
      round: 18,
      strokes: [
        wash([-22, -22, -28, -8, -27, 6], 5, 0.8, "light"),
        ...along(ring(0, -6, 25, 24), 8, (x, y, _way, i) =>
          spot(ring(x, y, i % 2 ? 2.8 : 2), "#ffffff", { soft: 0.3 }),
        ),
      ],
    },
  },
  {
    points: [14, 12, 21, -12, 28, 12],
    colors: [PINE],
    isSharp: true,
    light: 1.2,
    outer: 2.5,
    painted: { deep: "#144a6a", high: "#b8ffd0", round: 5 },
  },
  {
    points: [-14, 14, -14, -5, 10, -5, 10, 14],
    colors: ["#ffcf8a"],
    isSharp: true,
    light: 1.35,
    outer: 2.5,
    painted: {
      deep: "#b0608a",
      high: "#fff4c8",
      round: 5,
      strokes: [spot([-5, 13, -5, 3, 2, 3, 2, 13], "#6a3a8c", { soft: 0.3 })],
    },
  },
  {
    points: [-20, -3, -2, -21, 16, -3],
    colors: ["#8a5ad8"],
    isSharp: true,
    light: 1.15,
    outer: 2.5,
    painted: { deep: "#3a1c80", high: "#e0c8ff", round: 5 },
  },
  {
    points: [-32, 11, -14, 9, 6, 13, 31, 10, 24, 25, 0, 31, -24, 25],
    colors: ["#f2f2ff"],
    light: 1.4,
    outer: 2.5,
    painted: { deep: "#8a96e0", high: "#ffffff", round: 8 },
  },
  {
    points: [-26, 24, 26, 24, 33, 42, -33, 42],
    colors: ["#b070d0", "#d8a0e8", "#b070d0"],
    isSharp: true,
    light: 1.1,
    outer: 4.5,
    cut: strips(0, 23),
    painted: { ...FOOT, strokes: [line([-28, 33, 0, 31, 28, 33], 2.5)] },
  },
]

/** From 1 to -1: how far a foe hangs with its feet up now. */
export const uprightOf = ({ conjured }: Run, { id }: Foe): number => {
  const hanging = conjured.find(
    ({ spell, foe }) => spell === "wrongWayUp" && foe === id,
  )
  if (!hanging) return 1
  const { look, age } = hanging
  const turned = 2 * smooth(age / 12) - 1
  return look === "falling" ? turned : -turned
}

/** How much of the room is seen to turn over: so far to each side of the hero. */
const WIDE = 1000
const HIGH = 620
const FLAKES = 54
/** Where it is held up. */
const OVERHEAD = 150

const scatter = (i: number, by: number) => (i * by) % 1

/** Snow that falls up through the whole room, and then down again. */
const drawSnow = (pen: Graphics, time: number, isOver: boolean) => {
  const fade = isOver
    ? smooth(time / 8) * smooth((OVER_STEPS - time) / 14)
    : 0.5 * smooth(time / TURNING_STEPS)
  const risen = isOver ? 60 + time * 17 : time * time * 0.18
  for (let i = 0; i < FLAKES; i += 1) {
    const near = 0.5 + scatter(i, 0.734) * 0.9
    const x = (scatter(i, 0.618) * 2 - 1) * WIDE
    const from = scatter(i, 0.377) * HIGH * 2
    const y = HIGH - ((from + risen * near) % (HIGH * 2))
    const size = 6 + near * 6
    const long = isOver ? size * 4.5 : size
    pen
      .poly([x, y - long, x + size * 0.6, y, x, y + size, x - size * 0.6, y])
      .fill({ color: SNOW[i % 3], alpha: 0.75 * fade * near })
  }
}

/** Chevrons under or over a foe say which way it falls. */
const createDraft = () => {
  const view = new Graphics()
  return {
    view,
    draw(height: number, width: number, way: 1 | -1, time: number) {
      view.clear()
      const half = Math.min(60, width / 2 + 8)
      const from = way < 0 ? 0 : -height
      for (let i = 0; i < 3; i += 1) {
        const part = (time / 16 + i / 3) % 1
        const y = from - way * (12 + (1 - part) * 74)
        const tip = way * half * 0.5
        const alpha = Math.sin(Math.PI * part) * 0.85
        const thick = 11
        view
          .poly(
            [
              [-half, y],
              [0, y + tip],
              [half, y],
              [half * 0.94, y - way * thick],
              [0, y + tip - way * thick],
              [-half * 0.94, y - way * thick],
            ].flat(),
          )
          .fill({ color: SNOW[1], alpha })
          .stroke({ color: INK, width: 2, alpha })
      }
    },
  }
}

export const wrongWayUp: SpellLook = {
  emblem: globe,
  colors: SNOW,
  light: [0.75, 0.82, 1],
  pictures: [globe],
  create({ foe }) {
    if (foe !== null) {
      const { view, draw } = createDraft()
      return {
        view,
        draw({ look, height, width }, time) {
          draw(height, width, look === "falling" ? 1 : -1, time)
        },
      }
    }
    const snow = new Graphics()
    const ball = new Container({
      children: [glowing(globe, SNOW[1], 26)],
    })
    return {
      view: new Container({ children: [snow, ball] }),
      draw({ look, height }, time) {
        const isOver = look === "over"
        ball.y = -height / 2 - OVERHEAD
        const turned = isOver ? 1 : smooth(time / TURNING_STEPS)
        const settling = isOver ? Math.exp(-time / 9) * Math.sin(time * 0.6) : 0
        ball.rotation = Math.PI * turned + settling * 0.35
        const gone = isOver ? smooth((OVER_STEPS - time) / 10) : 1
        const big = isOver ? 1.35 : 1.35 * popIn(time, 9)
        ball.scale.set(Math.max(0.01, big * mix(0.4, 1, gone)))
        ball.alpha = gone
        snow.clear()
        drawSnow(snow, time, isOver)
      },
    }
  },
}
