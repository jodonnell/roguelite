import { Container } from "pixi.js"
import { LASTS, LIES, STOOLS } from "@/src/sim/spells/flightOfStools"
import { mix, smooth } from "../between"
import { along, line, spot, ring, wash } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { limb, soften } from "../glass/shapes"
import { glowing, popIn, SCALE, type SpellLook } from "./look"

const VELVET = "#2f9f98"
const WOOD = "#c98a4e"
const FRINGE = "#f4d9b0"

const leg = (x: number, out: number): Shape[] => [
  {
    points: limb(
      [x, -30, x + out * 5, -22, x + out * 2, -13, x + out * 7, -5],
      [6.5, 7.5, 4.5, 4.5],
    ),
    colors: [WOOD],
    light: 1.15,
    outer: 3.6,
    painted: { deep: "#6a2f5a", high: "#ffe2a8", round: 6 },
  },
  // Somebody has given it slippers, so that it doesn't scratch the floor.
  {
    points: soften([
      x + out * 1,
      -8,
      x + out * 12,
      -9,
      x + out * 20,
      -3,
      x + out * 16,
      0,
      x + out * 1,
      0,
    ]),
    colors: ["#9a78d8"],
    light: 1.2,
    outer: 3.4,
    painted: { deep: "#40287c", high: "#e8d4ff", round: 5 },
  },
]

/** A fat cushion on bandy legs, that has never been asked. */
const stoolWith = (look: "calm" | "wide" | "shut"): Glass => [
  ...leg(-25, -1),
  ...leg(25, 1),
  {
    points: soften([
      -47, -38, -44, -53, -24, -60, 0, -61, 24, -60, 44, -53, 47, -38, 38, -29,
      0, -26, -38, -29,
    ]),
    colors: [VELVET],
    light: 1.2,
    outer: 4.6,
    painted: {
      deep: "#173a78",
      high: "#c8ffe0",
      round: 17,
      hatch: 0.12,
      strokes: [
        wash([-28, -54, 0, -57, 26, -54], 5, 0.6, "light"),
        line([-40, -49, -22, -53, 0, -54], 2.2),
        line([40, -49, 22, -53, 0, -54], 2.2),
        spot(ring(0, -54, 3.6), FRINGE),
      ],
    },
  },
  {
    points: limb([-43, -30, 0, -27, 43, -30], [4.5, 5, 4.5]),
    colors: [FRINGE],
    light: 1.2,
    outer: 3.2,
    painted: {
      deep: "#a8627a",
      high: "#fff6d8",
      round: 4,
      strokes: along([-41, -30, 0, -27, 41, -30], 12, (x, y) =>
        line([x, y - 4, x, y + 5], 1.8),
      ),
    },
  },
  ...[-12, 12].flatMap((x, i) =>
    lampEye(
      {
        x,
        y: -41,
        size: 7,
        color: "#ffc23a",
        high: "#fff8c0",
        inward: i === 0 ? 1 : -1,
        dark: "#12203c",
      },
      look,
    ),
  ),
]
const calm = stoolWith("calm")
const wide = stoolWith("wide")
const shut = stoolWith("shut")

/** Two of them, on their way up. */
const smaller = (glass: Glass, size: number, x: number, y: number): Glass =>
  glass.map(({ points, outer = 4, painted, ...shape }) => ({
    ...shape,
    outer: outer * 0.72,
    points: points.map((value, i) => value * size + (i % 2 ? y : x)),
    painted: {
      ...painted,
      round: (painted?.round ?? 6) * size,
      strokes: painted?.strokes?.map((stroke) => ({
        ...stroke,
        points: stroke.points.map((value, i) => value * size + (i % 2 ? y : x)),
        width: stroke.width.map((value) => value * size),
      })),
    },
  }))
const emblem: Glass = [
  ...smaller(calm, 0.52, -15, 38),
  ...smaller(wide, 0.52, 15, 2),
]

/** How large those are that wait, how far apart, and how high over the head. */
const WAITING = 0.44
const APART = 44
const OVERHEAD = 44
const TIRED = 110

/** They trot along over the hero's head, and one sees how many are left. */
const createQueue = () => {
  const stools = Array.from({ length: STOOLS - 1 }, () => {
    const part = glowing(calm, "#8ff0d8", 10)
    part.scale.set(WAITING)
    return part
  })
  const view = new Container({ children: stools })
  let middle = 0
  let last = 0
  return {
    view,
    draw(left: number, height: number, time: number) {
      const gone = Math.max(0, time - last)
      last = time
      // The others close up when one goes.
      const wanted = -((left - 1) * APART) / 2
      middle = middle ? mix(middle, wanted, 1 - 0.8 ** gone) : wanted
      stools.forEach((stool, i) => {
        stool.visible = i < left
        const trot = time * 0.22 - i * 0.9
        const come = popIn(time - 4 - i * 3, 10)
        const isLate = LASTS - time < TIRED && Math.sin(time * 0.5) < 0
        stool.position.set(
          middle + i * APART,
          -height - OVERHEAD - Math.abs(Math.sin(trot)) * 9,
        )
        stool.rotation = Math.sin(trot) * 0.13
        stool.scale.set(Math.max(0.01, WAITING * come * (isLate ? 0.8 : 1)))
        stool.alpha = isLate ? 0.55 : 1
      })
    },
  }
}

/** One that was jumped from: it is squashed, turns over, and lies there. */
const createStool = () => {
  const faces = {
    wide: glowing(wide, "#8ff0d8", 12),
    shut: createPart(shut).view,
  }
  const inner = new Container({ children: Object.values(faces) })
  // It turns about its middle.
  for (const face of Object.values(faces)) face.y = 30
  let isDown = false
  let turned = 0
  return {
    view: inner,
    draw(look: string, side: number, time: number) {
      isDown = look === "fallen"
      faces.wide.visible = !isDown
      faces.shut.visible = isDown
      const squashed = isDown
        ? 0.32 * Math.exp(-time / 5) * Math.cos(time * 0.7)
        : 0.45 * Math.exp(-time / 4)
      if (!isDown) turned = side * Math.PI * smooth((time - 3) / 15)
      // It ends on its back or on its feet, whichever is nearer.
      inner.rotation = isDown
        ? Math.abs(turned) > Math.PI / 2
          ? Math.PI
          : 0
        : turned
      const gone = isDown ? smooth((LIES - time) / 8) : 1
      inner.scale.set(
        SCALE * (1 + squashed) * mix(0.6, 1, gone),
        SCALE * (1 - squashed) * mix(0.6, 1, gone),
      )
      inner.y = -22 + squashed * 16
      inner.alpha = gone
    },
  }
}

export const flightOfStools: SpellLook = {
  emblem,
  colors: ["#5fd0bc", "#c8ffe0", FRINGE, "#9a78d8"],
  light: [0.5, 1, 0.9],
  pictures: [calm, wide, shut],
  create({ look }) {
    if (look === "flight") {
      const queue = createQueue()
      return {
        view: queue.view,
        draw: ({ reach, height }, time) => queue.draw(reach, height, time),
      }
    }
    const stool = createStool()
    return {
      view: new Container({ children: [stool.view] }),
      draw(thing, time) {
        stool.draw(thing.look, thing.count % 2 ? 1 : -1, time)
      },
    }
  },
}
