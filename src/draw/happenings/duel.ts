import { along, between, line, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { brushed } from "../folk/brushed"
import { type ActorArt, breathe, createGaze, group, hung, stride } from "./look"

type Leather = Readonly<{ color: string; deep: string; high: string }>
const VIOLET = { color: "#a078e8", deep: "#40288c", high: "#ffe0f8" }
const TEAL = { color: "#48b4b0", deep: "#24487c", high: "#e4ffd0" }

/** Two fingers to stand on, the others folded away. */
const legOf = ({ color, deep, high }: Leather): Glass => [
  brushed(limb([0, -4, 3, 16, 2, 34, 8, 40], [10.5, 10, 9, 8]), color, {
    outer: 4.4,
    painted: {
      deep,
      high,
      round: 9,
      strokes: [
        line([-5, 14, 2, 17, 9, 14], 2.2, { strength: 0.55 }),
        line([-5, 27, 1, 29, 8, 26], 2, { strength: 0.45 }),
      ],
    },
  }),
]
const palmOf = ({ color, deep, high }: Leather): Glass => [
  brushed(
    [-25, -34, -31, -56, -24, -76, 24, -76, 30, -56, 26, -36, 10, -30, -10, -29],
    color,
    {
      outer: 5.2,
      painted: {
        deep,
        high,
        round: 18,
        strokes: [
          ...between([-12, -70, -10, -54, -8, -42], [14, -70, 13, -54, 12, -42], 3, (at) =>
            line(at, 3, { strength: 0.55 }),
          ),
          wash([-22, -73, 22, -73], 9, 0.4),
        ],
      },
    },
  ),
  // The two fingers that it holds behind its back
  brushed(limb([-24, -50, -36, -42, -34, -30], [8, 8, 7]), color, {
    outer: 4,
    painted: { deep, high },
  }),
] // prettier-ignore
/** The cuff is its collar, and it looks out of the dark in there. */
const cuffOf = ({ color, deep, high }: Leather): Glass => [
  brushed(
    [-26, 0, -38, -34, -30, -40, 0, -44, 32, -40, 40, -34, 26, 0],
    color,
    {
      outer: 5,
      painted: {
        deep,
        high,
        round: 12,
        strokes: along([-24, -5, 0, -2, 24, -5], 8, (x, y) =>
          line([x - 2.4, y, x + 2.4, y], 2.4, { paint: "light" }),
        ),
      },
    },
  ),
  brushed(ellipse(1, -35, 37, 11.5), "#fff0cc", {
    outer: 4,
    light: 1.25,
    painted: { deep: "#b088c8", high: "#fffbe0" },
  }),
  brushed(ellipse(1, -28, 27, 13), "#2c1644", {
    outer: 2.6,
    light: 0.5,
    painted: {},
  }),
] // prettier-ignore
/** A hatpin, as long as a sword. */
const pin: Glass = [
  brushed([-4, -2.6, 58, -1, 76, 0, 58, 1.4, -4, 3], "#e8f0ff", {
    isSharp: true,
    outer: 3,
    light: 1.5,
  }),
  brushed(ellipse(-9, 0, 9, 9), "#ffd45a", { outer: 3.6, light: 1.35 }),
]
const thumbOf = ({ color, deep, high }: Leather): Glass => [
  brushed(limb([0, 0, 14, 4, 26, -2], [9.5, 9, 7.5]), color, {
    outer: 4,
    painted: { deep, high },
  }),
]

const createGlove = (leather: Leather, seed: number): ActorArt => {
  const [leg, palm, cuff, thumb] = [legOf, palmOf, cuffOf, thumbOf].map(
    (make) => make(leather),
  )
  return {
    high: 158,
    create() {
      const legs = [-12, 11].map((x) => hung(leg, x, -42))
      const gaze = createGaze([
        [-9, -28, 7.4],
        [12, -28, 7.4],
      ])
      const head = group(hung(cuff), gaze.view)
      head.y = -74
      const sword = hung(pin, 24, -4)
      const arm = group(sword, hung(thumb))
      arm.position.set(20, -56)
      const body = group(hung(palm), head, arm)
      return {
        view: group(...legs, body),
        draw({ does, now, since, mouth, pace }) {
          const isRunning = does === "charges"
          const { swing, lift } = stride(now, isRunning ? 5 : pace, 0.7)
          legs.forEach((one, i) => {
            one.rotation = swing * (i ? 0.75 : -0.75)
          })
          const isDown = does === "struck"
          const bow = does === "bows" ? Math.min(1, since / 14) : 0
          // Before it runs, its pin goes back and then comes down.
          const aim = does === "guards" ? -0.5 : isRunning ? 0.04 : -1.15
          arm.rotation += (aim + mouth * 0.25 - arm.rotation) * 0.3
          arm.x = 20 + (isRunning ? 6 : 0)
          body.y = -lift * 8 + breathe(now, seed) * 1.2 + (isDown ? 10 : 0)
          body.rotation = isRunning ? 0.2 : bow * 0.5 - (isDown ? 0.34 : 0)
          head.rotation = isDown ? Math.sin(since * 0.3) * 0.08 : mouth * -0.08
          head.scale.y = 1 + mouth * 0.07
          const look = isDown ? "dazed" : isRunning ? "angry" : does === "guards" ? "sly" : bow ? "shut" : "calm"
          gaze.draw(look, now + seed * 71)
        },
      }
    },
  }
} // prettier-ignore

/** Two strokes of chalk. */
const cross: Glass = [
  brushed(limb([-34, -9, 34, 5], [4, 5, 4]), "#fff6dc", {
    outer: 3,
    light: 1.35,
  }),
  brushed(limb([-30, 5, 32, -9], [4, 5, 4]), "#fff6dc", {
    outer: 3,
    light: 1.35,
  }),
]
const arrow: Glass = [
  brushed([-15, -26, 15, -26, 15, -12, 27, -12, 0, 14, -27, -12, -15, -12], "#fff6dc", {
    isSharp: true,
    outer: 4,
    light: 1.3,
    painted: { deep: "#b0a0e0" },
  }),
] // prettier-ignore
const mark: ActorArt = {
  high: 60,
  create() {
    const here = hung(arrow, 0, -120)
    const chalk = hung(cross, 0, -4)
    return {
      view: group(chalk, here),
      draw({ now, counts }) {
        // It points only as long as it is asked for.
        const isTaken = counts.still > 10 || counts.isTaken === 1
        here.y = -128 + Math.abs(Math.sin(now * 0.07)) * -14
        here.alpha += ((isTaken ? 0 : 1) - here.alpha) * 0.1
      },
    }
  },
}

const lace: Glass = [
  brushed(
    [-34, -10, -24, -22, 0, -18, 22, -24, 36, -8, 26, 6, 32, 20, 10, 16, -4, 24, -20, 14, -36, 16, -28, 2],
    "#fff4f8",
    {
      outer: 4.4,
      light: 1.35,
      painted: {
        deep: "#a890e0",
        high: "#fffdf0",
        strokes: [
          line([-24, -8, 0, 0, 24, -10], 2.4, { strength: 0.5 }),
          line([-18, 8, 2, 4, 20, 10], 2.2, { strength: 0.45 }),
        ],
      },
    },
  ),
  brushed(ellipse(8, 0, 6, 5), "#ffb0d0", { outer: 2.2 }),
] // prettier-ignore
const cloth: ActorArt = {
  high: 40,
  create() {
    const one = hung(lace)
    return {
      view: group(one),
      draw({ does, now }) {
        const isDown = does === "lies"
        one.rotation = isDown ? 0 : Math.sin(now * 0.09) * 0.35
        one.x = isDown ? 0 : Math.sin(now * 0.09) * 22
        one.y = isDown ? -6 : 0
        one.scale.set(1, isDown ? 0.4 : 0.85 + 0.15 * Math.sin(now * 0.14))
      },
    }
  },
}

export const duel = {
  glove: createGlove(VIOLET, 0),
  rightGlove: createGlove(TEAL, 1),
  mark,
  cloth,
}
