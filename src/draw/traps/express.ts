import { Container, Graphics } from "pixi.js"
import {
  CAR,
  CARS,
  carsOf,
  INSET,
  roundOf,
  spotOn,
} from "@/src/sim/traps/express"
import type { Trap } from "@/src/sim/traps/trap"
import { line, ring, round, spot, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box as rect } from "../glass/shapes"
import { INK } from "../look"
import { redHalo, type TrapLook, WARM, warningOf } from "./figure"
import { smooth } from "../between"
import { EDGE, EMBER } from "../danger/hot"

const NIGHT = "#1a0a2c"
const TEAL = "#2f8a94"
const GOLD = "#e8a834"
/** The rails are so far from the middle of the cars, towards the outside. */
const RAIL = 40

const wheel = (x: number, r = 13): Shape => ({
  points: round(x, 38 - r, r),
  colors: [GOLD],
  light: 1,
  outer: 4.4,
  painted: {
    deep: "#8a3a5a",
    high: "#fff0a0",
    round: 7,
    strokes: [spot(round(x, 38 - r, 3.6), "ink")],
  },
})

/** A clockwork engine that looks to the left, where it goes. */
const engine = (look: Look): Glass => [
  {
    // Its key, which still turns
    points: round(26, -36, 14, 9),
    colors: [GOLD],
    light: 1.1,
    outer: 4,
    painted: {
      high: "#fff0a0",
      strokes: [spot(round(26, -36, 6, 3.4), "ink")],
    },
  },
  {
    points: [-28, -24, -31, -40, -9, -40, -12, -24],
    colors: ["#8a5688"],
    light: 0.95,
    outer: 5,
    painted: { deep: "#3a1a58", high: "#f0b0c8", round: 7 },
  },
  {
    // The boiler
    points: [-46, 16, -48, -6, -38, -22, -18, -26, 14, -26, 14, 18, -30, 19],
    colors: [TEAL],
    light: 1,
    outer: 6,
    painted: {
      deep: "#1a2c6c",
      high: "#8ae8d8",
      round: 14,
      hatch: 0.12,
      strokes: [
        line([-10, -26, -7, -6, -10, 15], 4.4),
        spot(round(2, 8, 3), "ink"),
        spot(round(2, -14, 3), "ink"),
      ],
    },
  },
  {
    // The cab, with its lamp on
    points: [10, -32, 48, -32, 44, 18, 10, 18],
    colors: ["#b8508a"],
    isSharp: true,
    light: 0.95,
    outer: 6,
    painted: { deep: "#4a1a6a", high: "#ffb0c0", round: 10, hatch: 0.12 },
  },
  {
    points: rect(19, -22, 18, 17),
    colors: ["#ffd060"],
    isSharp: true,
    light: 1.5,
    outer: 4,
    painted: { deep: "#ff9a3a", high: "#fff8d0", round: 6 },
  },
  ...lampEye(
    {
      x: -31,
      y: -4,
      size: 11,
      color: look === "angry" ? "#ff4a24" : "#ffc23a",
      high: look === "angry" ? "#ffc070" : "#fff8c0",
      inward: -1,
      dark: NIGHT,
    },
    look,
  ),
  wheel(-30),
  wheel(0),
  wheel(29, 16),
]
const engines = {
  idle: engine("tired"),
  windup: engine("wide"),
  strike: engine("angry"),
}

/** A wagon with the silver spoons of the house in it. */
const wagon = (colors: readonly [string, string, string]): Glass => [
  ...[-26, -8, 12, 28].map((x, i) => ({
    points: round(x, -20 - (i % 2) * 5, 13, 12),
    colors: ["#dfe6f8"],
    light: 1.15,
    outer: 3.6,
    painted: {
      deep: "#5a64a8",
      high: "#fffbe8",
      round: 7,
      strokes: [
        line(ring(x, -20 - (i % 2) * 5, 7, 6, 2, 5).slice(0, 26), 2, {
          strength: 0.6,
        }),
      ],
    },
  })),
  {
    points: [-46, -14, 46, -14, 40, 18, -40, 18],
    colors: [colors[0]],
    isSharp: true,
    light: 0.95,
    outer: 6,
    painted: {
      deep: colors[1],
      high: colors[2],
      round: 11,
      hatch: 0.12,
      strokes: [
        line([-15, -10, -14, 4, -13, 16], 3.4),
        line([15, -10, 14, 4, 13, 16], 3.4),
        wash([-40, 12, 0, 14, 38, 12], 7, 0.4),
      ],
    },
  },
  {
    points: rect(-48, -18, 96, 8),
    colors: [GOLD],
    isSharp: true,
    light: 1,
    outer: 3.6,
  },
  wheel(-24),
  wheel(24),
]
const wagons = [
  wagon(["#8a5688", "#3a1a58", "#f0b0c8"]),
  wagon(["#4a62b0", "#221a68", "#a8c8f8"]),
]

/** Where a car is drawn: it goes round a corner in a bend. */
const poseOf = (trap: Trap, far: number) => {
  const [a, b] = [spotOn(trap, far - 44), spotOn(trap, far + 44)]
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    turn: Math.atan2(b.y - a.y, b.x - a.x) + Math.PI,
  }
}
/** How far along the line a car is, by where the rules have it. */
const farOfCar = (trap: Trap, at: number, i: number) => {
  const { x, y, right, down } = carsOf(trap, at)[i]
  const { left, right: end, top, bottom } = trap.box
  const wide = end - left - 2 * INSET
  const high = bottom - top - 2 * INSET
  if (right > 0) return x - left - INSET
  if (down > 0) return wide + y - top - INSET
  if (right < 0) return wide + high + end - INSET - x
  return 2 * wide + high + bottom - INSET - y
}

export const express: TrapLook = {
  glasses: [...Object.values(engines), ...wagons],
  splinters: ["#dfe6f8", "#ffe08a", TEAL],
  create(trap) {
    const { box } = trap
    const round = roundOf(trap)
    const line_ = new Graphics()
    const signal = new Graphics()
    const out = RAIL - INSET
    const rails = (grow: number) => [
      box.left - out - grow,
      box.top - out - grow,
      box.right - box.left + 2 * (out + grow),
      box.bottom - box.top + 2 * (out + grow),
    ]
    // Sleepers first, and then a rail of brass that is bent at its corners.
    const steps = Math.round(round / 62)
    for (let i = 0; i < steps; i += 1) {
      const { x, y, right, down } = spotOn(trap, ((i + 0.5) * round) / steps)
      const [toX, toY] = [down, -right]
      for (const [color, width, far] of [
        [INK, 17, 5],
        ["#6a4c70", 9, 3],
      ] as const) {
        line_
          .moveTo(x + toX * (RAIL - 9 - far), y + toY * (RAIL - 9 - far))
          .lineTo(x + toX * (RAIL + 1 + far), y + toY * (RAIL + 1 + far))
          .stroke({ color, width, alpha: 0.9 })
      }
    }
    const [x, y, w, h] = rails(0)
    for (const [color, width] of [
      [INK, 13],
      ["#b8803a", 6],
    ] as const) {
      line_.roundRect(x, y, w, h, 60).stroke({ color, width })
    }
    const front = Object.entries(engines).map(([mood, glass]) => ({
      mood,
      view: createPart(glass).view,
    }))
    const cars = Array.from({ length: CARS }, (_, i) => {
      const glass = i === 0 ? engines.idle : wagons[(i - 1) % wagons.length]
      const halo = redHalo(glass)
      const shown =
        i === 0 ? front.map(({ view }) => view) : [createPart(glass).view]
      return { halo, view: new Container({ children: [halo, ...shown] }) }
    })
    let head = { x: 0, y: 0 }
    let glare = 0
    return {
      view: new Container({
        children: [line_, signal, ...cars.map(({ view }) => view).reverse()],
      }),
      draw(now, at, time) {
        const warned = warningOf(now)
        const goes = now.mood === "strike"
        const face = goes ? "strike" : warned > 0 ? "windup" : "idle"
        for (const { mood, view } of front) view.visible = mood === face
        // It rolls back a little, to get going.
        const back = smooth(warned * 1.4) * 22
        cars.forEach(({ view, halo }, i) => {
          const pose = poseOf(now, farOfCar(now, at, i) - now.way * back)
          const shake = Math.sin(time * 1.9 + i) * (goes ? 1.2 : warned * 3.4)
          view.position.set(pose.x, pose.y + shake)
          view.rotation = pose.turn
          halo.alpha = goes ? 0.9 : warned
          if (i === 0) head = pose
        })
        glare = goes ? 1 : warned
        signal.clear()
        if (glare === 0) return
        // The rails sing before its front: a glint runs along them, as far as it soon gets.
        const lead = now.way > 0 ? 0 : CARS - 1
        const from = farOfCar(now, at, lead)
        const reach = goes ? 420 : 900 * warned
        for (let i = 0; i < 4; i += 1) {
          const run = (time / 24 + i / 4) % 1
          const far = CAR / 2 + reach * run
          const spotAt = (more: number) => {
            const place = spotOn(now, from + now.way * (far + more))
            return [
              place.x + place.down * RAIL,
              place.y - place.right * RAIL,
            ] as const
          }
          const alpha = (1 - run) * (0.4 + 0.6 * glare)
          for (const [color, width] of [
            [EMBER, 8],
            [EDGE, 4],
          ] as const)
            signal
              .moveTo(...spotAt(0))
              .lineTo(...spotAt(34))
              .stroke({ color, width, alpha, cap: "round" })
        }
      },
      lights: () => [
        {
          ...head,
          reach: 150 + 90 * glare,
          color: WARM,
          strength: 0.35 + 0.5 * glare,
        },
      ],
    }
  },
}
