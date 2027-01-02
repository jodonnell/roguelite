import { Container, Graphics } from "pixi.js"
import { middleOf } from "@/src/sim/traps/trap"
import { clamp01 } from "../between"
import { disc, NIGHT } from "../foes/pieces"
import { box as rect } from "../glass/shapes"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { redHalo, type TrapLook, warningOf, WARM } from "./figure"
import { drawSteam } from "../danger/tells"

/** Its body in the floor, below 0, with a window to see it glow. */
const body: Glass = [
  {
    points: [-88, 0, 88, 0, 90, 26, 84, 78, 70, 98, -70, 98, -84, 78, -90, 26],
    colors: ["#4fb8c8", "#3f9fb8", "#62c8d0"],
    light: 0.85,
    outer: 6,
    cut: (x, y) => Math.floor((x + 90) / 36) + (y < 60 ? 0 : 7),
  },
  {
    points: [-60, 30, 60, 30, 56, 74, -56, 74],
    colors: [NIGHT],
    light: 0.4,
    outer: 5,
  },
  {
    points: rect(-90, -4, 180, 15),
    colors: ["#ffd564", "#ffc23e", "#ffe08a"],
    isSharp: true,
    light: 1.1,
    outer: 5,
    cut: (x) => Math.floor((x + 90) / 45),
  },
  ...[-33, 33].map((x) => ({
    points: rect(x - 27, -3, 54, 8),
    colors: [NIGHT],
    isSharp: true,
    light: 0.35,
    outer: 2,
  })),
]
/** The wires behind its window. */
const coils: Glass = [38, 52, 66].map((y) => ({
  points: [
    -52,
    y,
    -30,
    y - 5,
    -10,
    y + 1,
    12,
    y - 5,
    32,
    y + 1,
    52,
    y - 3,
    52,
    y + 3,
    32,
    y + 7,
    12,
    y + 1,
    -10,
    y + 7,
    -30,
    y + 1,
    -52,
    y + 6,
  ],
  colors: ["#ff7a2e"],
  light: 1.8,
  outer: 0,
}))
/** A slice, with the burnt marks that make a face of it. */
const slice: Glass = [
  {
    points: [
      -24, 32, -25, -4, -31, -16, -24, -31, 0, -34, 24, -31, 31, -16, 25, -4,
      24, 32,
    ],
    colors: ["#b8682a", "#a45a22"],
    light: 0.95,
    outer: 5,
  },
  {
    points: [
      -17, 25, -18, -5, -22, -15, -17, -23, 0, -26, 17, -23, 22, -15, 18, -5,
      17, 25,
    ],
    colors: ["#ffc46a", "#ffd488", "#f7b052"],
    light: 1.2,
    outer: 2.4,
    cut: (x, y) => (x < -2 ? 0 : 1) + (y < 2 ? 0 : 2),
  },
  disc(-8, -8, 4, 6, "#5a2a18", { light: 0.6, outer: 1 }),
  disc(9, -8, 4, 6, "#5a2a18", { light: 0.6, outer: 1 }),
  {
    points: [-9, 8, 0, 4, 9, 8, 7, 15, 0, 12, -7, 15],
    colors: ["#5a2a18"],
    light: 0.6,
    outer: 1,
  },
]
const lever: Glass = [
  {
    points: rect(-6, -44, 12, 48),
    colors: ["#e39a35"],
    isSharp: true,
    outer: 4,
  },
  disc(0, -52, 19, 16, "#ffcf4a", {
    light: 1.3,
    outer: 5,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < -52 ? 0 : 2),
  }),
]

export const toaster: TrapLook = {
  glasses: [body, coils, slice, lever],
  splinters: ["#ffc46a", "#b8682a", "#ffe08a"],
  create({ box, way }) {
    const x = middleOf(box)
    const steam = new Graphics()
    const wires = createPart(coils).view
    const machine = new Container({
      children: [createPart(body).view, wires],
      x,
      y: box.bottom,
    })
    const slices = [-33, 33].map((aside) => {
      const halo = redHalo(slice)
      const view = new Container({
        children: [halo, createPart(slice).view],
      })
      return { view, halo, aside }
    })
    const handle = createPart(lever).view
    const leverX = way > 0 ? box.right + 24 : box.left - 24
    // They come out of the slots, so what is still in there isn't seen.
    const above = new Graphics()
      .rect(
        box.left - 60,
        box.top - 80,
        box.right - box.left + 120,
        box.bottom - box.top + 78,
      )
      .fill("white")
    const toast = new Container({
      children: slices.map(({ view }) => view),
      mask: above,
    })
    let glow = 0
    return {
      view: new Container({
        children: [steam, handle, above, toast, machine],
      }),
      draw(trap, at, time) {
        const warned = warningOf(trap)
        const isOut = trap.mood === "strike"
        glow = warned > 0 ? warned : isOut ? 1 - trap.moodSteps / 60 : 0
        wires.alpha = 0.12 + 0.88 * clamp01(glow)
        machine.y = box.bottom + Math.sin(time * 2.1) * warned * 2.6
        machine.scale.set(1 + warned * 0.05, 1 - warned * 0.08)
        const pushed = warned > 0 ? 1 : 0
        handle.position.set(leverX, box.bottom + pushed * 22)
        handle.rotation = Math.sin(time * 1.7) * warned * 0.05
        slices.forEach(({ view, halo, aside }, i) => {
          view.position.set(
            x + aside,
            box.bottom - 32 - at + (isOut ? 0 : 52 - warned * 27),
          )
          const turn = isOut ? trap.moodSteps * 0.13 : 0
          view.rotation = Math.sin(turn) * (i ? 0.35 : -0.35)
          halo.alpha = isOut ? 0.95 : warned
        })
        steam.clear()
        // It smokes as high as the slices are going to fly.
        if (warned > 0)
          for (const { aside } of slices)
            drawSteam(
              steam,
              { x: x + aside, top: box.top, bottom: box.bottom - 8 },
              warned,
              time + aside,
            )
      },
      lights: () =>
        glow > 0.05
          ? [
              {
                x,
                y: box.bottom - 20,
                reach: 170 + 120 * glow,
                color: WARM,
                strength: glow,
              },
            ]
          : [],
    }
  },
}
