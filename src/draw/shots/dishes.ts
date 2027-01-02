import { Container } from "pixi.js"
import { line, ring, spot, wash } from "@/src/draw/glass/brush"
import type { Glass } from "@/src/draw/glass/paintPart"
import { limb, soften } from "@/src/draw/glass/shapes"
import { DANGER } from "../danger/hot"
import { shotGlass, type ShotView, withHalo } from "./shotView"

/*
 * What the Butlerfly serves: china, his tray and the wedding pudding, which can be sent
 * back to him, and soup, which can't be. The china is pale and blue, and the soup is red.
 */

const oval = (x: number, y: number, a: number, b = a) =>
  ring(x, y, a, b).slice(0, 48)
const CHINA = { deep: "#5a68c8", high: "#ffffff", round: 9 }
const SILVER = { deep: "#4a4aa0", high: "#ffffff", round: 22 }

/** From above, as it turns in the air: a swallowtail is painted on it, as on all of them. */
export const plate: Glass = [
  {
    points: oval(0, 0, 33),
    colors: ["#f2f4ff"],
    light: 1.35,
    outer: 5.5,
    painted: {
      ...CHINA,
      strokes: [
        line(ring(0, 0, 26), 3.4, { paint: "#4a78e8" }),
        line(ring(0, 0, 18), 2.4, { paint: "#8a9ae0", strength: 0.7 }),
        spot([0, -2, 11, -11, 13, 0, 6, 3, 8, 12, 0, 4], "#4a78e8"),
        spot([0, -2, -11, -11, -13, 0, -6, 3, -8, 12, 0, 4], "#4a78e8"),
      ],
    },
  },
]

/** The tray of silver, from above: as he winds up to throw it, and as it flies. */
export const trayGlass: Glass = [
  {
    points: ring(0, 0, 58, 58).slice(0, 48),
    colors: ["#c8d4f8", "#a8b8ec"],
    light: 1.3,
    outer: 6,
    cut: (x, y) => (Math.hypot(x, y) > 42 ? 1 : 0),
    inner: 3.4,
    painted: {
      deep: "#4a4aa0",
      high: "#ffffff",
      round: 14,
      strokes: [
        line(ring(0, 0, 50), 3, { paint: "#ffcf6a" }),
        line([12, -32, 30, -14, 34, 8], 8, { paint: "light" }),
        line([-32, 4, -22, 24, -4, 34], 4, { strength: 0.5 }),
      ],
    },
  },
]
/** From the side, as it stands in his tower: with its foot on 0, 0. */
const plateFlat: Glass = [
  {
    points: soften([-38, -13, 38, -13, 24, -3, 14, 0, -14, 0, -24, -3]),
    colors: ["#f2f4ff"],
    light: 1.35,
    outer: 4.5,
    painted: {
      ...CHINA,
      round: 5,
      strokes: [line([-32, -9, 0, -7, 32, -9], 3, { paint: "#4a78e8" })],
    },
  },
]

/** With its foot on 0, 0. */
export const cloche: Glass = [
  {
    points: oval(0, -72, 8, 8),
    colors: ["#ffcf6a"],
    light: 1.4,
    outer: 4.5,
    painted: { deep: "#a8501e", high: "#fffbd0", round: 5 },
  },
  {
    points: soften([
      -46, -8, -44, -36, -28, -58, 0, -66, 28, -58, 44, -36, 46, -8,
    ]), // prettier-ignore
    colors: ["#c8d4f8"],
    light: 1.3,
    outer: 6,
    painted: {
      ...SILVER,
      strokes: [
        line([22, -52, 34, -36, 37, -16], 7, { paint: "light" }),
        line([-34, -40, -20, -54], 3, { strength: 0.6 }),
        wash([-40, -14, 0, -10, 40, -14], 9, 0.4),
      ],
    },
  },
  {
    points: [-54, -12, 54, -12, 50, 0, -50, 0],
    colors: ["#ffcf6a"],
    light: 1.3,
    outer: 5,
    painted: { deep: "#a8501e", high: "#fffbd0", round: 5 },
  },
]

/** The pudding of the wedding, with its foot on 0, 0, and its flames over it. */
export const pudding: Glass = [
  {
    points: soften([
      -52, -14, -58, -52, -40, -88, 0, -102, 40, -88, 58, -52, 52, -14, 0, -4,
    ]), // prettier-ignore
    colors: ["#b8603a"],
    light: 1.15,
    outer: 7,
    painted: {
      deep: "#4a1858",
      high: "#ffd890",
      round: 26,
      hatch: 0.12,
      strokes: (
        [
          [-30, -40],
          [-8, -28],
          [18, -44],
          [34, -26],
          [-18, -62],
          [6, -60],
        ] as const
      ).map(([x, y]) => spot(oval(x, y, 5, 4), "#3a1048")),
    },
  },
  {
    points: soften([
      -44, -80, -20, -104, 18, -106, 44, -82, 40, -60, 28, -70, 18, -50, 4, -68,
      -12, -48, -24, -70, -38, -58,
    ]), // prettier-ignore
    colors: ["#fff2d0"],
    light: 1.35,
    outer: 5,
    painted: { deep: "#b88ac0", high: "#ffffff", round: 9 },
  },
  {
    points: [-62, -10, 62, -10, 50, 0, -50, 0],
    colors: ["#f2f4ff"],
    light: 1.3,
    outer: 5,
    painted: { ...CHINA, round: 5 },
  },
]
const flame = (high: number): Glass => [
  {
    points: soften([0, 0, -17, -12, -13, -high * 0.55, 3, -high, 9, -high * 0.5,
      17, -12]), // prettier-ignore
    colors: ["#ff6a2a"],
    light: 1.5,
    outer: 4,
    painted: {
      deep: "#d0201a",
      high: "#fff0a0",
      round: 10,
      strokes: [
        spot(soften([0, -4, -7, -12, 0, -high * 0.5, 7, -12]), "#fff6c0"),
      ],
    },
  },
]
const FLAMES = [flame(46), flame(60), flame(42)]

/** Soup, in a bowl that is far too full, and far too hot. */
export const broth: Glass = [
  {
    points: limb([-10, -20, -18, -34, -6, -44, -12, -60], [3, 5, 4, 1.5]),
    colors: ["#ff8a5a"],
    light: 1.5,
    outer: 0,
    painted: {},
  },
  {
    points: limb([12, -20, 6, -32, 16, -42, 10, -54], [3, 5, 4, 1.5]),
    colors: ["#ff8a5a"],
    light: 1.5,
    outer: 0,
    painted: {},
  },
  {
    points: soften([-36, -14, 36, -14, 32, 8, 16, 24, -16, 24, -32, 8]),
    colors: ["#ff3a1e", "#b82a3a"],
    light: 1.4,
    outer: 6,
    cut: (_, y) => (y > -2 ? 1 : 0),
    inner: 3.4,
    painted: {
      deep: "#8a0e2a",
      high: "#ffd070",
      round: 10,
      strokes: [
        line([-24, 8, 0, 14, 24, 8], 3, { paint: "#ffc070", strength: 0.7 }),
      ],
    },
  },
  {
    points: oval(0, -14, 36, 8),
    colors: ["#ffb040"],
    light: 1.55,
    outer: 4.5,
    painted: {
      deep: "#f04a1a",
      high: "#fff6c0",
      strokes: [spot(oval(-10, -15, 5, 2), "#fff6c0")],
    },
  },
]

export const dishGlass = [
  plate,
  trayGlass,
  plateFlat,
  cloche,
  pudding,
  broth,
  ...FLAMES,
]

/** How large they are drawn: about as large as the rules have them. */
const SIZE = { plate: 0.84, pudding: 0.78, broth: 0.86, tray: 0.72 }

const burning = () =>
  FLAMES.map((glass, i) => {
    const one = withHalo(glass, "#ff7a2a")
    one.position.set((i - 1) * 27, i === 1 ? -98 : -84)
    return one
  })
const flicker = (flames: readonly Container[], age: number) =>
  flames.forEach((one, i) => {
    one.scale.set(
      1 + Math.sin(age * 0.5 + i * 2) * 0.12,
      1 + Math.sin(age * 0.37 + i * 1.7) * 0.22,
    )
  })

/** One of them in his tower. What it is drawn in goes from its foot up. */
export const createDish = (name: "plate" | "cloche" | "pudding") => {
  const glass = { plate: plateFlat, cloche, pudding }[name]
  const flames = name === "pudding" ? burning() : []
  const view = new Container({ children: [...flames, withHalo(glass, "#fff")] })
  view.scale.set(name === "plate" ? 1 : name === "cloche" ? 0.66 : 0.72)
  return {
    view,
    draw: (time: number) => flicker(flames, time),
  }
}

export const dishShots = {
  plate(glow) {
    const view = new Container({ children: [shotGlass(plate, glow)] })
    view.scale.set(SIZE.plate)
    return {
      view,
      draw(shot, age) {
        view.rotation = age * 0.17 * (Math.sign(shot.vx) || 1)
      },
    }
  },
  /** It wheels through the air, and flashes as it turns. */
  tray(glow) {
    const view = new Container({ children: [shotGlass(trayGlass, glow)] })
    return {
      view,
      draw(shot, age) {
        view.rotation = age * 0.2 * (Math.sign(shot.vx) || 1)
        view.scale.set(
          SIZE.tray,
          SIZE.tray * (0.8 + 0.2 * Math.cos(age * 0.35)),
        )
      },
    }
  },
  pudding(glow) {
    const flames = burning()
    const inner = new Container({
      children: [...flames, shotGlass(pudding, glow)],
    })
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        flicker(flames, age)
        const wobble = Math.sin(age * 0.3)
        inner.y = shot.height / 2
        inner.scale.set(SIZE.pudding * (1 + wobble * 0.05), SIZE.pudding * (1 - wobble * 0.05)) // prettier-ignore
        inner.skew.x = -Math.sign(shot.vx) * (0.12 + wobble * 0.08)
      },
    }
  },
  broth() {
    const inner = shotGlass(broth, DANGER)
    inner.scale.set(SIZE.broth)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        view.rotation = Math.sin(age * 0.2) * 0.3 + shot.vx * 0.02
      },
    }
  },
} satisfies Record<string, (glow: string) => ShotView>
