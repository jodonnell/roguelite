import { Container, Graphics } from "pixi.js"
import { middleOf, type Trap } from "@/src/sim/traps/trap"
import { disc, eyes, NIGHT } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { INK } from "../look"
import { drawDanger, redHalo, type TrapLook, warningOf } from "./figure"

const TICK = Math.PI / 4
/** The hand ends this far inside of its place, and hurts from this part of it on. */
const EDGE = 20
const FROM = 0.24
const HALF = 17

const reachOf = ({ box }: Pick<Trap, "box">) =>
  Math.min(box.right - box.left, box.bottom - box.top) / 2 - EDGE

const made = new Map<number, Glass>()
/** A hand that is this long, and points to the right: a spoon handle with a spade. */
const handGlass = (reach: number): Glass => {
  const known = made.get(reach)
  if (known) return known
  const hand: Glass = [
    {
      points: [
        0,
        -9,
        reach * 0.3,
        -13,
        reach * 0.62,
        -11,
        reach - 74,
        -8,
        reach - 74,
        8,
        reach * 0.62,
        11,
        reach * 0.3,
        13,
        0,
        9,
      ],
      colors: ["#6a8af0", "#5a78e0", "#7a9aff"],
      isSharp: true,
      light: 1.05,
      outer: 5,
      cut: (x) => Math.floor(x / 52),
    },
    {
      points: [
        reach - 84,
        0,
        reach - 66,
        -18,
        reach - 40,
        -17,
        reach,
        0,
        reach - 40,
        17,
        reach - 66,
        18,
      ],
      colors: ["#ffcf4a", "#ffe08a", "#ffb93a"],
      light: 1.25,
      outer: 5,
      cut: (x, y) => (y < 0 ? 0 : 1) + (x < reach - 48 ? 0 : 2),
    },
    disc(reach * 0.5, 0, 17, 17, "#ffcf4a", {
      light: 1.15,
      outer: 4.5,
      cut: (x) => (x < reach * 0.5 ? 0 : 1),
    }),
    disc(reach * 0.5, 0, 7, 7, NIGHT, { light: 0.4, outer: 2 }),
  ]
  made.set(reach, hand)
  return hand
}

const STARE = {
  at: [
    [-15, -8],
    [15, -8],
  ],
  size: 11,
} as const
/** The face in the middle: a stern sun, with a moustache that says ten past ten. */
const face = (mood: "calm" | "wide" | "angry"): Glass => [
  {
    points: Array.from({ length: 24 }, (_, i) => {
      const turn = (i / 24) * Math.PI * 2
      const far = i % 2 ? 48 : 62
      return [Math.cos(turn) * far, Math.sin(turn) * far]
    }).flat(),
    colors: ["#ffb93a", "#ff9f38", "#ffcf4a"],
    isSharp: true,
    light: 1,
    outer: 5,
    cut: (x, y) => Math.floor((Math.atan2(y, x) / (Math.PI * 2) + 1) * 12),
  },
  {
    points: ellipse(0, 0, 42, 42, 18),
    colors: ["#ffe9b0", "#ffdc8a"],
    light: 1.15,
    outer: 4,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < 4 ? 0 : 2),
  },
  ...eyes(STARE, mood),
  disc(0, 4, 7, 6, "#ff9f38", { light: 1.2, outer: 2.6 }),
  {
    points: limb([-30, 4, -14, 17, 0, 14, 14, 17, 30, 4], [1.5, 7, 5, 7, 1.5]),
    colors: ["#7a4a9a", "#8a5ab0"],
    light: 0.95,
    outer: 3,
    cut: (x) => (x < 0 ? 0 : 1),
  },
]
const faces = {
  idle: face("calm"),
  windup: face("wide"),
  strike: face("angry"),
}

/** One of the eight places it stops at. */
const mark = (color: string): Glass => [
  {
    points: ellipse(0, 0, 30, 30, 8),
    colors: ["#33407a", "#2c376c"],
    light: 0.75,
    outer: 4,
    cut: (x) => (x < 0 ? 0 : 1),
  },
  {
    points: [0, -18, 11, 0, 0, 18, -11, 0],
    colors: [color],
    isSharp: true,
    light: 1,
    outer: 3,
  },
]
const marks = ["#c8b06a", "#8fb0c0"].map(mark)

export const quarterhand: TrapLook = {
  glasses: [...Object.values(faces), ...marks],
  splinters: ["#ffe08a", "#7a9aff", "#ffcf4a"],
  create(trap) {
    const { box } = trap
    const reach = reachOf(trap)
    const danger = new Graphics()
    const glass = handGlass(reach)
    const halo = redHalo(glass)
    const hand = new Container({ children: [halo, createPart(glass).view] })
    const heads = Object.entries(faces).map(([mood, picture]) => ({
      mood,
      view: createPart(picture).view,
    }))
    const hub = new Container({ children: heads.map(({ view }) => view) })
    const dial = new Container({
      children: Array.from({ length: 8 }, (_, i) => {
        const view = createPart(marks[i % 2]).view
        const far = reach - 34
        view.position.set(Math.cos(i * TICK) * far, Math.sin(i * TICK) * far)
        view.rotation = i * TICK + Math.PI / 2
        return view
      }),
    })
    const rim = new Graphics()
    for (const [color, width] of [
      [INK, 13],
      ["#4a5aa0", 6],
    ] as const) {
      rim.circle(0, 0, reach - 34).stroke({ color, width })
    }
    const clock = new Container({
      children: [rim, dial, danger, hand, hub],
      x: middleOf(box),
      y: (box.top + box.bottom) / 2,
    })
    return {
      view: clock,
      draw(now, at, time) {
        const warned = warningOf(now)
        const isSweeping = now.mood === "strike"
        // It draws back a little before it goes on.
        const back = warned ** 2 * 0.07 * now.way
        const settle =
          now.mood === "rest" ? Math.sin(now.moodSteps * 1.4) * 0.02 : 0
        hand.rotation =
          at - back + settle + Math.sin(time * 2.2) * warned * 0.008
        halo.alpha = isSweeping ? 1 : warned * 0.8
        const mood = isSweeping ? "strike" : warned > 0 ? "windup" : "idle"
        for (const head of heads) head.view.visible = head.mood === mood
        hub.rotation = Math.sin(time / 34) * 0.05
        hub.scale.set(1 + (isSweeping ? 0.08 : 0))
        danger.clear()
        if (warned === 0) return
        const point = (turn: number, far: number) => [
          Math.cos(turn) * far,
          Math.sin(turn) * far,
        ]
        const [near, end] = [reach * FROM, reach + 2]
        const from = at - now.way * (HALF / reach)
        const panes = Array.from({ length: 5 }, (_, i) => {
          const a = from + (now.way * TICK * i) / 5
          const b = from + (now.way * TICK * (i + 1)) / 5
          return [
            ...point(a, near),
            ...point(a, end),
            ...point((a + b) / 2, end),
            ...point(b, end),
            ...point(b, near),
          ]
        })
        drawDanger(danger, panes, warned)
      },
    }
  },
}
