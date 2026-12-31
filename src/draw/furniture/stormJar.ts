import { Container, Graphics } from "pixi.js"
import { JAR_HEIGHT, JAR_LID, JAR_WIDTH } from "@/src/sim/furniture/stormJar"
import { shards } from "../glass/cuts"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { box, oval, slices } from "../things/shapes"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const W = JAR_WIDTH / 2
const H = JAR_HEIGHT
const LID = JAR_LID / 2
const JAR = [
  -W + 16,
  0,
  -W,
  -20,
  -W,
  -H + 110,
  -LID + 6,
  -H + 56,
  LID - 6,
  -H + 56,
  W,
  -H + 110,
  W,
  -20,
  W - 16,
  0,
]

/** Night weather, in glass that is always a little wet. */
const night: Glass = [
  {
    points: JAR,
    colors: ["#2f4a86", "#38559a", "#2a3f78", "#40609e"],
    isSharp: true,
    light: 0.56,
    outer: 8,
    cut: shards(72, 5),
  },
]
/** The same jar on the day after. */
const day: Glass = [
  {
    points: JAR,
    colors: ["#7ac4dc", "#8ed2e4", "#6ab6d4", "#a2dce8"],
    isSharp: true,
    light: 0.72,
    outer: 8,
    cut: shards(72, 5),
  },
  {
    points: oval(0, -H * 0.56, 62, 62, 18),
    colors: ["#ffe08a", "#ffd564"],
    light: 1.1,
    outer: 6,
    cut: slices(9),
  },
  ...["#e88a5a", "#f2cc5a", "#6ac48a", "#5a8ad8"].map((color, i) => ({
    points: [
      ...Array.from({ length: 9 }, (_, j) => {
        const way = Math.PI * (1 + j / 8)
        const size = 128 - i * 13
        return [Math.cos(way) * size, -24 + Math.sin(way) * size]
      }).flat(),
      ...Array.from({ length: 9 }, (_, j) => {
        const way = Math.PI * (2 - j / 8)
        const size = 115 - i * 13
        return [Math.cos(way) * size, -24 + Math.sin(way) * size]
      }).flat(),
    ],
    colors: [color],
    isSharp: true,
    light: 0.9,
    outer: 3,
  })),
]
/** A cloud with its cheeks full. */
const cloud: Glass = [
  {
    points: [
      -104, 20, -122, -14, -86, -42, -52, -40, -24, -74, 26, -72, 52, -44, 92,
      -44, 120, -10, 100, 22, 40, 30, -40, 30,
    ],
    colors: ["#8a94c0", "#7a84b4", "#9aa4cc", "#6c76a8"],
    light: 0.66,
    outer: 6,
    cut: (x, y) => Math.floor((x + 130) / 48) + (y < -20 ? 8 : 0),
  },
  ...[-24, 26].map((x) => ({
    points: [x - 15, -10, x + 15, -14 + (x > 0 ? 8 : 0), x + 10, 2, x - 10, 2],
    colors: ["#1e1a40"],
    light: 0.3,
    outer: 3,
  })),
]
const lid: Glass = [
  {
    points: [
      -LID + 4,
      8,
      LID - 4,
      8,
      LID + 12,
      54,
      LID * 0.5,
      44,
      0,
      56,
      -LID * 0.5,
      44,
      -LID - 12,
      54,
    ],
    colors: ["#c86a9a", "#e8dcc8"],
    isSharp: true,
    light: 0.72,
    outer: 6,
    cut: (x, y) => (Math.floor((x + LID) / 28) + Math.floor(y / 26)) % 2,
  },
  lip(-LID, LID),
]
const label: Glass = [
  {
    points: box(-62, -96, 124, 58),
    colors: ["#f2e6c4"],
    isSharp: true,
    light: 0.7,
    outer: 5,
  },
  {
    // A bolt, as whoever wrote it couldn't spell the word.
    points: [10, -90, -16, -64, 0, -64, -10, -44, 18, -72, 2, -72],
    colors: ["#5a4a9a"],
    isSharp: true,
    light: 0.6,
    outer: 3,
  },
]
const FLASH = 26

export const stormJar: FurnitureLook = {
  glasses: [night, day, cloud, lid, label],
  create(piece) {
    const storm = createPart(night).view
    const summer = createPart(day).view
    const puff = createPart(cloud).view
    const top = createPart(lid).view
    const tag = createPart(label).view
    const weather = new Graphics()
    const view = new Container({
      children: [storm, weather, puff, summer, tag, top],
    })
    view.position.set(piece.x, piece.y)
    top.y = -H
    let light = 0
    let clears = piece.state === "clear" ? 1 : 0
    let bolt = 1
    return {
      view,
      step({ step }) {
        light *= 0.9
        // It grumbles by itself now and then.
        if (piece.state !== "clear" && step % 210 === 0) light = 0.45
        if (piece.state === "clear") clears = Math.min(1, clears + 0.012)
      },
      told({ what }) {
        if (what !== "thunder") return
        light = 1
        bolt += 1
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const wet = 1 - clears
        const shake =
          piece.steps < FLASH
            ? Math.sin(piece.steps * 1.8) * (1 - piece.steps / FLASH)
            : 0
        view.rotation = shake * 0.012
        top.y = -H - Math.max(0, light - 0.4) * 22 * wet
        summer.alpha = clears
        puff.alpha = wet
        puff.position.set(Math.sin(time * 0.02) * 14, -H + 190)
        puff.scale.set(1 + light * 0.08)
        weather.clear()
        if (wet === 0) return
        for (let i = 0; i < 16; i += 1) {
          const fall = (time * 7 + i * 47) % 190
          const x = -W + 24 + ((i * 61) % (JAR_WIDTH - 48))
          weather
            .moveTo(x, -H + 214 + fall)
            .lineTo(x - 4, -H + 234 + fall)
            .stroke({ color: "#9ac4f0", width: 4, alpha: 0.6 * wet })
        }
        if (light < 0.08) return
        const points = [0, -H + 216]
        for (let i = 1; i <= 5; i += 1) {
          points.push(Math.sin(bolt * 7 + i * 2.3) * 52, -H + 216 + i * 34)
        }
        for (const [width, color] of [
          [18, "#6a7cff"],
          [8, "#ffffff"],
        ] as const) {
          weather
            .poly(points, false)
            .stroke({ color, width, alpha: light * wet, join: "bevel" })
        }
      },
      lights: () => [
        {
          x: piece.x,
          y: piece.y - H * 0.5,
          reach: 760 + light * 700,
          color: clears > 0.5 ? [1, 0.88, 0.56] : [0.5, 0.62, 1],
          strength: clears > 0.5 ? clears * 1.1 : 0.4 + light * 1.9,
        },
      ],
    }
  },
}
