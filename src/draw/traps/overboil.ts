import { Container, Graphics } from "pixi.js"
import { farOf } from "@/src/sim/traps/trap"
import { clamp01, smooth } from "../between"
import { disc } from "../foes/pieces"
import { box as rect, ellipse } from "../glass/shapes"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { scatter } from "../glass/noise"
import { INK } from "../look"
import { type TrapLook, warningOf, WARM } from "./figure"
import { drawSteam } from "../danger/tells"

/** What swims in the soup. */
const carrot: Glass = [
  disc(0, 0, 25, 13, "#ff9a2e", {
    light: 1.25,
    outer: 4,
    cut: (x, y) => Math.floor((Math.atan2(y * 2, x) / Math.PI + 1) * 3),
  }),
  disc(0, 0, 8, 4, "#ffd488", { light: 1.4, outer: 2 }),
]
const dumpling: Glass = [
  {
    points: [
      -38, 6, -34, -14, -14, -28, 0, -34, 14, -28, 34, -14, 38, 6, 0, 17,
    ],
    colors: ["#fff0cf", "#ffe2b0", "#fff8e6"],
    light: 1.15,
    outer: 5,
    cut: (x, y) => Math.floor((Math.atan2(y + 34, x) / Math.PI) * 6),
  },
  // It is asleep, and warm.
  ...[-13, 11].map((x) => ({
    points: [x - 7, -6, x, -1, x + 7, -6, x + 7, -3, x, 3, x - 7, -3],
    colors: ["#4a2a38"],
    light: 0.5,
    outer: 0.8,
  })),
]
const leaf: Glass = [
  {
    points: [-24, 0, -8, -9, 12, -8, 26, 0, 12, 7, -8, 8],
    colors: ["#5ac87a", "#3fae62"],
    light: 1.1,
    outer: 4,
    cut: (_, y) => (y < 0 ? 0 : 1),
  },
]
/** The tap: a wheel on a stem, with a drop over it. */
const wheel: Glass = [
  {
    points: ellipse(0, 0, 33, 33, 12),
    colors: ["#4fb8c8", "#62c8d0"],
    light: 1.15,
    outer: 5,
    cut: (x, y) => Math.floor((Math.atan2(y, x) / Math.PI + 1) * 3),
  },
  disc(0, 0, 20, 20, "#241a40", { light: 0.5, outer: 3 }),
  ...[0, 1, 2].map((i) => {
    const [c, s] = [Math.cos((i * Math.PI) / 3), Math.sin((i * Math.PI) / 3)]
    return {
      points: [
        c * 24 - s * 4,
        s * 24 + c * 4,
        -c * 24 - s * 4,
        -s * 24 + c * 4,
        -c * 24 + s * 4,
        -s * 24 - c * 4,
        c * 24 + s * 4,
        s * 24 - c * 4,
      ],
      colors: ["#ffcf4a"],
      isSharp: true,
      light: 1.2,
      outer: 2.6,
    }
  }),
  disc(0, 0, 9, 9, "#ffe08a", { light: 1.4, outer: 3 }),
]
const stem: Glass = [
  {
    points: rect(-9, 0, 18, 58),
    colors: ["#e39a35", "#ffb93a"],
    isSharp: true,
    outer: 4,
    cut: (_, y) => Math.floor(y / 20),
  },
  {
    points: rect(-24, 50, 48, 13),
    colors: ["#c9803a"],
    isSharp: true,
    outer: 4,
  },
]

/** From its skin down. */
const SOUP = [
  ["#f4602e", "#ff7434"],
  ["#dc4030", "#e84c30"],
  ["#b42c3a", "#c23436"],
  ["#8c2240", "#96263c"],
]
const SKIN = "#ffb347"
const WAVE = 60

export const overboil: TrapLook = {
  glasses: [carrot, dumpling, leaf, wheel, stem],
  splinters: ["#f0582e", "#ffb347", "#ffd488"],
  create(trap) {
    const { box } = trap
    const wide = box.right - box.left
    const back = new Graphics()
    const soup = new Graphics()
    const swimmers = [dumpling, carrot, leaf, carrot, dumpling, leaf]
      .slice(0, Math.max(2, Math.round(wide / 170)))
      .map((glass, i, all) => ({
        view: createPart(glass).view,
        x: box.left + ((i + 0.5) / all.length) * wide,
        big: 0.85 + scatter(i, 5) * 0.4,
      }))
    const far = farOf(trap)
    const tap = createPart(wheel).view
    const valve = new Container({
      children: [createPart(stem).view, tap],
      x: far.x,
      y: far.y,
    })
    let turned = 0
    let level = 0
    let warned = 0
    /** How high the soup is above its middle, here and now. */
    const swell = (x: number, time: number, wild: number) =>
      (Math.sin(x / 57 + time / 13) * 5 + Math.sin(x / 31 - time / 9) * 3) *
      wild
    return {
      view: new Container({ children: [back, valve] }),
      front: new Container({
        children: [soup, ...swimmers.map(({ view }) => view)],
      }),
      draw(now, at, time) {
        warned = warningOf(now)
        level = at
        // Some of it always stands in the bottom, and simmers.
        const deep = Math.max(9 + smooth(warned) * 30, at)
        const top = box.bottom - deep
        const wild = 0.5 + warned + (now.mood === "strike" ? 0.8 : 0)
        const count = Math.round(wide / WAVE)
        const surface = Array.from({ length: count * 4 + 1 }, (_, i) => {
          const x = box.left + (i / (count * 4)) * wide
          return [
            x,
            top + swell(x, time, wild * Math.min(1, deep / 30)),
          ] as const
        })
        soup.clear()
        /** The foot of the lead between two panes, which sways. */
        const foot = (i: number, down: number) =>
          box.left +
          (i / count) * wide +
          (i === 0 || i === count
            ? 0
            : Math.sin(time / 40 + i * 1.7) * 14 * down)
        // It is paler and hotter near its skin, and darker below.
        const layers = [0, 74, 190, 1e4].filter((far) => far < deep)
        layers.forEach((from, layer) => {
          const to = Math.min(deep, layers[layer + 1] ?? deep)
          for (let i = 0; i < count; i += 1) {
            const above =
              layer === 0
                ? surface.slice(i * 4, i * 4 + 5).flat()
                : [
                    foot(i, from / 200),
                    top + from,
                    foot(i + 1, from / 200),
                    top + from,
                  ]
            const pane = [
              ...above,
              foot(i + 1, to / 200),
              top + to,
              foot(i, to / 200),
              top + to,
            ]
            const color = SOUP[layer][(i + layer) % 2]
            soup.poly(pane).fill({ color, alpha: 0.66 + layer * 0.08 })
            if (deep > 40) {
              soup.poly(pane).stroke({ color: INK, width: 3.5, alpha: 0.5 })
            }
          }
        })
        soup.poly(surface.flat(), false).stroke({ color: INK, width: 13 })
        soup.poly(surface.flat(), false).stroke({ color: SKIN, width: 7 })
        soup
          .poly(surface.map(([x, y]) => [x, y - 1.5]).flat(), false)
          .stroke({ color: "#fff0b0", width: 2 })
        // Bubbles come up all over, and more of them before it boils over.
        const bubbles = Math.round((wide / 90) * (1 + warned * 3))
        for (let i = 0; i < bubbles; i += 1) {
          const life = 34 + scatter(i, 3) * 50
          const part = ((time + scatter(i, 9) * life) % life) / life
          const x =
            box.left +
            scatter(i, Math.floor(time / life + scatter(i, 9))) * wide
          const big = 4 + scatter(i, 4) * (7 + warned * 13)
          const y =
            Math.min(box.bottom, top + (1 - part) * Math.min(deep, 90)) - 2
          soup.circle(x, y, big * (0.4 + part * 0.6))
          soup
            .fill({ color: SKIN, alpha: 0.85 })
            .stroke({ color: INK, width: 2.5 })
        }
        swimmers.forEach(({ view, x, big }, i) => {
          const y = top + swell(x, time, wild) - 9 * big
          view.position.set(x + Math.sin(time / 60 + i) * 14, y)
          view.rotation = Math.sin(time / 19 + i * 2) * 0.16 * wild
          view.scale.set(big)
          view.visible = deep > 24
        })
        const isOff = now.count < 0
        turned += ((isOff ? Math.PI * 2.5 : 0) - turned) * 0.12
        tap.rotation = turned + Math.sin(time * 1.5) * warned * 0.12
        // Somebody should turn it: it swells when it matters.
        const calls =
          !isOff && (warned > 0 || now.way > 0) && now.mood !== "idle"
        tap.scale.set(1 + (calls ? 0.08 + 0.08 * Math.sin(time / 5) : 0))
        back.clear()
        // It has boiled over before, and left its rim where it gets to.
        back
          .rect(box.left, box.top, wide, 9)
          .fill({ color: "#8a5a52", alpha: 0.4 })
        for (let i = 0; i < wide / 90; i += 1)
          back
            .rect(
              box.left + scatter(i, 21) * (wide - 9),
              box.top + 9,
              9,
              8 + 26 * scatter(i, 22),
            )
            .fill({ color: "#8a5a52", alpha: 0.3 })
        for (let i = 0; warned > 0 && i < wide / 190; i += 1)
          drawSteam(
            back,
            {
              x: box.left + (i + 0.5) * 190,
              top: box.top,
              bottom: box.bottom - deep,
            },
            warned,
            time + i * 17,
          )
      },
      lights: () => {
        const strength = clamp01(Math.max(warned, level / 120)) * 0.9
        return strength > 0.05
          ? [0.25, 0.75].map((part) => ({
              x: box.left + part * wide,
              y: box.bottom - level,
              reach: 320,
              color: WARM,
              strength,
            }))
          : []
      },
    }
  },
}
