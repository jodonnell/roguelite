import { Container, Graphics } from "pixi.js"
import { BIRD, birdAt, MIDNIGHT } from "@/src/sim/traps/cuckoo"
import { farOf } from "@/src/sim/traps/trap"
import { alongLines, between, line, ring, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { INK } from "../look"
import {
  drawDanger,
  drawRope,
  panesIn,
  redHalo,
  type TrapLook,
  WARM,
  warningOf,
} from "./figure"

const NIGHT = "#1a0a2c"
const TEAL = "#2f8f9a"
const OCHRE = "#d8913a"
const WOOD = "#7a4c62"

/** A stout bird that takes its work seriously. It looks to the right. */
const bird = (look: Look): Glass => [
  {
    // Its tail
    points: [-26, -8, -52, -22, -56, -8, -50, 4, -54, 14, -26, 14],
    colors: ["#2a5a8a"],
    light: 0.85,
    outer: 5,
    painted: {
      deep: "#1c2468",
      high: "#8ad0f0",
      strokes: [
        line([-28, -2, -40, -6, -52, -10], 3),
        line([-28, 6, -40, 6, -50, 6], 3),
      ],
    },
  },
  {
    points: [
      -34, 6, -30, -18, -10, -36, 16, -39, 36, -26, 41, -6, 34, 18, 12, 36, -14,
      35, -30, 24,
    ],
    colors: [TEAL, "#e8c888"],
    light: 1,
    outer: 6,
    cut: alongLines([-20, 40, 2, 14, 24, 8, 46, 6]),
    painted: {
      deep: "#1c2a72",
      high: "#c8f8d8",
      round: 26,
      hatch: 0.14,
      strokes: [
        wash([-20, 24, 0, 18, 20, 20], 10, 0.35),
        ...between([-8, 18, -4, 24, 2, 26], [18, 14, 22, 20, 28, 18], 3, (at) =>
          line(at, 3, { strength: 0.6 }),
        ),
      ],
    },
  },
  {
    // Its wing, folded as for a drawing
    points: [-26, -6, -8, -16, 10, -6, 6, 10, -12, 18, -36, 16],
    colors: ["#246a94"],
    light: 0.95,
    outer: 4,
    painted: {
      deep: "#1c2468",
      high: "#8ad8f0",
      strokes: between(
        [-24, 0, -10, -8, 4, -4],
        [-32, 13, -14, 13, 2, 7],
        4,
        (at) => line(at, 3, { strength: 0.7 }),
      ),
    },
  },
  {
    points: [34, -20, 58, -8, 34, 2, 28, -8],
    colors: ["#ffb42e"],
    light: 1.3,
    outer: 5,
    painted: {
      deep: "#c0503a",
      high: "#fff0a0",
      strokes: [line([32, -8, 44, -7, 55, -8], 3.4)],
    },
  },
  ...lampEye(
    {
      x: 17,
      y: -17,
      size: 11,
      color: look === "angry" ? "#ff4a24" : "#ffc23a",
      high: look === "angry" ? "#ffc070" : "#fff8c0",
      inward: 1,
      dark: NIGHT,
    },
    look,
  ),
]
const birds = {
  calm: bird("calm"),
  windup: bird("wide"),
  strike: bird("angry"),
}

/** Its house, with no hands on the face and a door that is never quite shut. */
const house: Glass = [
  {
    points: [-46, -26, 0, -66, 46, -26, 40, 74, -40, 74],
    colors: [WOOD, "#865670"],
    isSharp: true,
    light: 0.8,
    outer: 6,
    cut: (x) => Math.floor((x + 46) / 31),
    painted: {
      deep: "#2c1450",
      high: "#e8a88a",
      round: 12,
      hatch: 0.12,
      grain: Math.PI / 2,
      strokes: [
        line([-34, 40, -30, 56, -33, 72], 3, { strength: 0.6 }),
        line([32, 36, 30, 52, 33, 70], 3, { strength: 0.6 }),
      ],
    },
  },
  {
    points: [-64, -24, 0, -84, 64, -24, 52, -14, 0, -60, -52, -14],
    colors: [OCHRE, "#c87c38"],
    isSharp: true,
    light: 0.95,
    outer: 6,
    cut: (x) => (x < 0 ? 0 : 1),
    painted: {
      deep: "#7a2a5a",
      high: "#ffe08a",
      round: 9,
      strokes: [-40, -22, 22, 40].map((x) => {
        const y = -78 + Math.abs(x) * 0.93
        return line([x, y, x * 0.94, y + 10, x * 0.92, y + 18], 3)
      }),
    },
  },
  {
    points: ring(0, 0, 32, 31).slice(0, 24),
    colors: [NIGHT],
    light: 0.4,
    outer: 5,
    painted: { deep: "#0c0420", high: "#4a3080" },
  },
]

/** One of the jumps that it has counted. */
const pip: Glass = [
  {
    points: ring(0, 0, 9).slice(0, 24),
    colors: ["#ffcf5a"],
    light: 1.6,
    outer: 3.4,
    painted: { deep: "#ff8a2a", high: "#fff8d0" },
  },
]
/** A fir cone of lead. They wind the clock when they are pulled, or struck. */
const cone: Glass = [
  {
    points: [-11, -44, 11, -44, 19, -20, 17, 16, 0, 44, -17, 16, -19, -20],
    colors: [OCHRE],
    light: 0.95,
    outer: 5,
    painted: {
      deep: "#7a2a5a",
      high: "#ffe89a",
      round: 13,
      strokes: [-28, -12, 4, 19].flatMap((y) => [
        line([-17, y, -8, y + 8, 0, y], 3.4),
        line([0, y, 8, y + 8, 17, y], 3.4),
      ]),
    },
  },
]

/** The arm that the bird sits on: laths that fold, from its house to where it is. */
const drawLaths = (g: Graphics, from: number, to: number) => {
  const count = 12
  const step = (to - from) / count
  const high = Math.min(26, 640 / (Math.abs(step) + 14))
  for (const [color, width] of [
    [INK, 11],
    ["#a87048", 5],
  ] as const) {
    for (const side of [-1, 1]) {
      g.moveTo(from, side * high)
      for (let i = 1; i <= count; i += 1) {
        g.lineTo(from + i * step, side * (i % 2 ? -high : high))
      }
      g.stroke({ color, width, join: "round" })
    }
  }
}

const NOTCHES = 40
/** What the house climbs up and down on: a post with teeth. */
const drawPost = (g: Graphics, x: number, top: number, bottom: number) => {
  for (const [color, width] of [
    ["#120a20", 24],
    ["#5a4058", 15],
  ] as const) {
    g.moveTo(x, top).lineTo(x, bottom).stroke({ color, width })
  }
  for (let y = top + NOTCHES / 2; y < bottom; y += NOTCHES) {
    g.moveTo(x - 8, y + 5)
      .lineTo(x + 8, y - 5)
      .stroke({ color: "#120a20", width: 5 })
  }
}

export const cuckoo: TrapLook = {
  glasses: [...Object.values(birds), house, pip, cone],
  splinters: ["#8ad8f0", "#ffcf5a", "#e8c888"],
  create(trap, ceiling) {
    const { box, way } = trap
    const danger = new Graphics()
    const laths = new Graphics()
    const homeX = way > 0 ? box.left - 58 : box.right + 58
    const post = new Graphics()
    drawPost(post, homeX, box.top, box.bottom)
    const pips = Array.from({ length: MIDNIGHT }, (_, i) => {
      const view = createPart(pip).view
      view.position.set((i - (MIDNIGHT - 1) / 2) * 19, 52)
      return view
    })
    const home = new Container({
      children: [createPart(house).view, ...pips],
      x: homeX,
    })
    const looks = Object.entries(birds).map(([mood, glass]) => ({
      mood,
      view: createPart(glass).view,
    }))
    const halo = redHalo(birds.strike)
    const flier = new Container({
      children: [halo, ...looks.map(({ view }) => view)],
    })
    flier.scale.x = way
    const at = farOf(trap)
    const ropes = new Graphics()
    const top = ceiling(at.x, at.y) - at.y
    drawRope(ropes, -17, top, -50)
    drawRope(ropes, 17, top, -36)
    const cones = [-17, 17].map((x, i) => {
      const view = createPart(cone).view
      view.position.set(x, i ? 8 : -8)
      return view
    })
    const weights = new Container({
      children: [ropes, ...cones],
      x: at.x,
      y: at.y,
    })
    let lit = 0
    let y = 0
    return {
      view: new Container({
        children: [post, danger, weights, laths, home, flier],
      }),
      draw(now, part, time) {
        const warned = warningOf(now)
        const place = birdAt(now, part)
        const isOut = now.mood === "strike"
        const goesBack = now.mood === "rest"
        y = place.y
        home.position.set(homeX, y)
        home.rotation = Math.sin(time * 1.6) * warned * 0.05
        lit = now.count
        pips.forEach((view, i) => {
          const isLit = i < now.count
          view.alpha = isLit ? 1 : 0.22
          view.scale.set(isLit && i === now.count - 1 ? 1.25 : 1)
        })
        // Home it is pulled much faster than anybody could be hurt by.
        const x = isOut
          ? place.x
          : goesBack
            ? place.x + (homeX - place.x) * Math.min(1, now.moodSteps / 12)
            : homeX + way * warned * 22
        const mood = isOut ? "strike" : warned > 0 ? "windup" : "calm"
        for (const { mood: its, view } of looks) view.visible = its === mood
        flier.position.set(x, y + (isOut ? Math.sin(time * 0.9) * 2 : 0))
        const size = isOut || goesBack ? 1 : 0.62 + 0.2 * warned
        flier.scale.set(way * size, size)
        halo.alpha = isOut ? 1 : 0
        laths.clear()
        laths.y = y
        if (isOut || goesBack) drawLaths(laths, homeX, x)
        weights.y = at.y + (now.count % 2) * 10
        danger.clear()
        if (warned === 0) return
        const [low, high] = [y + BIRD.high, y - BIRD.high]
        drawDanger(
          danger,
          panesIn(box.left, high, box.right, low, 120),
          warned,
          [box.left, high, box.right, high, box.right, low, box.left, low],
        )
      },
      lights: () =>
        lit > 0
          ? [
              {
                x: homeX,
                y: y + 40,
                reach: 120,
                color: WARM,
                strength: lit / 8,
              },
            ]
          : [],
    }
  },
}
