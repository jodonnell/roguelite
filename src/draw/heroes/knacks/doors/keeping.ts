import { Container } from "pixi.js"
import { line, ring, spot, wash } from "@/src/draw/glass/brush"
import { type Look, lampEye } from "@/src/draw/glass/gaze"
import { createHalo } from "@/src/draw/glass/halo"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { BEDS } from "@/src/sim/heroes/knacks/door/keep"
import { BRASS, FRAME, toneOf, WOOD } from "./colors"

/*
 * The door of the spare room has three round windows, one over the other. Each is dark
 * until there is somebody behind it, who looks out.
 */

const HALF = 40
const SPRING = -96

const arch = (less: number, foot: number): number[] => {
  const round = HALF - less
  const top = Array.from({ length: 9 }, (_, i) => {
    const turn = Math.PI * (1 + i / 8)
    return [Math.cos(turn) * round, SPRING + Math.sin(turn) * round]
  })
  return [-round, foot, ...top.flat(), round, foot]
}
/** From the lowest to the highest. */
const windows = Array.from({ length: BEDS }, (_, i) => -28 - i * 35)
const WINDOW = 13.5

const door: Glass = [
  {
    points: arch(0, 0),
    colors: [FRAME.color],
    isSharp: true,
    outer: 5,
    painted: toneOf(FRAME, 8),
  },
  {
    points: arch(9, -5),
    colors: [WOOD.color],
    isSharp: true,
    light: 1.12,
    outer: 3.6,
    painted: {
      ...toneOf(WOOD, 14),
      strokes: [
        ...[-24, 24].map((x) =>
          line([x, -10, x * 0.96, -60, x * 0.9, -108], 1.8, {
            paint: "#143a58",
            strength: 0.6,
          }),
        ),
        wash([20, -112, 27, -80], 5, 0.5, "light"),
      ],
    },
  },
  ...windows.map((y) => ({
    points: ring(0, y, WINDOW + 4.5).slice(0, 24),
    colors: [BRASS.color],
    light: 1.15,
    outer: 3.4,
    painted: toneOf(BRASS, 4),
  })),
  ...windows.map((y) => ({
    points: ring(0, y, WINDOW).slice(0, 24),
    colors: ["#1b2a4a"],
    light: 0.8,
    outer: 2.6,
    painted: { deep: "#120c30", high: "#4a6aa0", round: 5 },
  })),
  {
    points: ring(27, -46, 5).slice(0, 24),
    colors: [BRASS.color],
    light: 1.25,
    outer: 3,
    painted: toneOf(BRASS, 3),
  },
]
/** Who has checked in has the light on. */
const lit: Glass = [
  {
    points: ring(0, 0, WINDOW).slice(0, 24),
    colors: ["#ffb84a"],
    light: 1.5,
    outer: 2.6,
    painted: {
      deep: "#a04a5a",
      high: "#fff0a8",
      round: 9,
      strokes: [
        // Somebody's head, before the lamp.
        spot([-9, 12, -10, 0, -6, -6, 0, -8, 6, -6, 10, 0, 9, 12], "#2a1038"),
      ],
    },
  },
]
const eyesOf = (look: Look): Glass =>
  [-4.6, 4.6].flatMap((x) =>
    lampEye(
      {
        x,
        y: 0,
        size: 4.2,
        color: "#ffe89a",
        high: "#fffbe0",
        inward: x < 0 ? 1 : -1,
        dark: "#2a1038",
      },
      look,
    ),
  )
const calm = eyesOf("wide")
const cross = eyesOf("angry")

export const keepingPictures = [door, lit, calm, cross]

export const createKeeping = () => {
  const halo = createHalo(door)
  halo.tint = "#8affdc"
  const rooms = windows.map((y) => {
    const lamp = createHalo(lit, 14)
    lamp.tint = "#ffb84a"
    const [quiet, angry] = [calm, cross].map((glass) => createPart(glass).view)
    const eyes = new Container({ children: [quiet, angry] })
    const view = new Container({ children: [lamp, createPart(lit).view, eyes] })
    view.y = y
    return { view, eyes, quiet, angry }
  })
  const view = new Container({
    children: [
      halo,
      createPart(door).view,
      ...rooms.map(({ view: one }) => one),
    ],
  })
  return {
    view,
    /** `towards` is the side that he is on, and `rage` how soon they break out. */
    draw(
      kept: number,
      now: Readonly<{ time: number; towards: number; rage: number }>,
      wound: number,
    ) {
      const { time, towards, rage } = now
      rooms.forEach(({ view: room, eyes, quiet, angry }, i) => {
        room.visible = i < kept
        const isBlinking = (time + i * 47) % 130 < 6
        eyes.scale.y = isBlinking ? 0.12 : 1
        const jolt = Math.sin(time * 1.1 + i * 2) * rage
        eyes.position.set(towards * 2.6 + jolt * 2, jolt)
        quiet.visible = rage === 0
        angry.visible = rage > 0
      })
      halo.alpha = 0.3 + wound * 0.45
      view.rotation = Math.sin(time * 1.3) * 0.045 * rage
      view.x = Math.sin(time * 1.9) * 2.4 * rage
    },
  }
}
