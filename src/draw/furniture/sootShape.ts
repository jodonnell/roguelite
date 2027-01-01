import { Container } from "pixi.js"
import {
  FITS_STEPS,
  SHAPE,
  shadowAt,
  THROWS_AFTER,
} from "@/src/sim/furniture/sootShape"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { clamp01, placeOf, smooth } from "../between"
import { line, wash } from "../glass/brush"
import { shards } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { limb } from "../glass/shapes"
import { glassOf } from "../hero"
import { createFigure } from "../heroes/figure"
import type { HeroFigure } from "../look"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK } from "../secrets/paint"

/** Many suppers have burned here. Around the middle of the foot of the shape. */
const soot: Glass = [
  {
    points: [
      -176, 0, -168, -70, -186, -120, -158, -190, -162, -246, -112, -274, -84,
      -300, -20, -292, 24, -304, 92, -286, 128, -252, 160, -226, 154, -160, 180,
      -112, 162, -60, 172, 0,
    ],
    colors: ["#2c1f42", "#352650", "#241a3a", "#30224a"],
    light: 0.5,
    outer: 0,
    inner: 1.8,
    cut: shards(66, 5),
    painted: {
      deep: "#120a24",
      high: "#54407c",
      round: 40,
      strokes: [
        wash([-140, -30, -120, -160, -130, -240], 44, 0.5),
        wash([140, -20, 120, -150, 110, -260], 44, 0.5),
        wash([-60, -286, 40, -292], 26, 0.4),
      ],
    },
  },
]
/** Whoever stood here has kept the wall clean behind it: round, and proud of its hat. */
const body: Glass = [
  {
    points: [
      -62, 0, -70, -30, -78, -78, -70, -122, -50, -146, -56, -168, -44, -188,
      44, -188, 56, -168, 50, -146, 70, -122, 78, -78, 70, -30, 62, 0, 16, 0, 8,
      -16, -8, -16, -16, 0,
    ],
    colors: ["#d8a888", "#e8c0a0", "#c89880", "#f0ccac"],
    light: 0.92,
    outer: 3.6,
    inner: 1.8,
    cut: (x, y) =>
      Math.floor((y + (Math.floor((x + 200) / 58) % 2) * 22 + 300) / 46) * 9 +
      Math.floor((x + 200) / 58),
    painted: {
      deep: "#6c3c64",
      high: "#fff0d8",
      round: 14,
      relief: 0.35,
      depth: 0.5,
    },
  },
]
const HAT_AT = -186
/** Around the middle of its band. */
const hat: Glass = [
  {
    points: [
      -44, 0, -46, -26, -66, -44, -62, -76, -36, -88, -14, -98, 14, -98, 38,
      -88, 64, -74, 66, -44, 46, -26, 44, 0,
    ],
    colors: ["#e8c0a0", "#f4d8bc", "#d8a888", "#f8e4cc"],
    light: 0.98,
    outer: 3.6,
    inner: 1.8,
    cut: (x, y) => (y > -26 ? 9 : Math.floor((x + 100 + y * 0.12) / 34)),
    painted: {
      deep: "#7c4c74",
      high: "#fffaec",
      round: 15,
      relief: 0.5,
      depth: 0.5,
      strokes: [
        line([-45, -24, 0, -18, 45, -24], 2.4, { strength: 0.6 }),
        line([-22, -30, -28, -66], 1.8, { strength: 0.5 }),
        line([20, -30, 26, -68], 1.8, { strength: 0.5 }),
      ],
    },
  },
]
/** The wick is at -60, and small: that is why it throws so much. */
const candle: Glass = [
  {
    points: [-26, 0, -30, -8, 0, -12, 30, -8, 26, 0],
    colors: ["#ffd564", "#f0b040"],
    light: 1,
    outer: 4.2,
    cut: (x) => (x < 4 ? 0 : 1),
    painted: { ...GILT, round: 4 },
  },
  {
    points: limb([25, -8, 40, -16, 34, -26, 24, -18], [3, 3, 3, 2.6]),
    colors: ["#ffc23e"],
    light: 1,
    outer: 3.4,
    painted: GILT,
  },
  {
    points: [
      -12, -9, -13, -30, -10, -40, -4, -44, 6, -42, 12, -38, 12, -24, 15, -9,
    ],
    colors: ["#f8ecd4", "#e8d4c0"],
    light: 1.05,
    outer: 4,
    inner: 1.8,
    cut: (x) => (x < 3 ? 0 : 1),
    painted: {
      deep: "#9c6c8c",
      high: "#ffffff",
      round: 7,
      strokes: [line([-7, -38, -8, -26, -6, -20], 2.2)],
    },
  },
]
const flame: Glass = [
  {
    points: [0, -26, 8, -10, 7, 0, 0, 5, -7, 0, -7, -9],
    colors: [OPAL[3], "#ffc860"],
    light: 1.5,
    outer: 2.6,
    inner: 0.01,
    cut: (_, y) => (y < -8 ? 0 : 1),
    painted: { ...MILK, deep: "#e08a40" },
  },
]
const SHADE = 0x140824
/** How dark a shadow is near the light, and how soon it is lost farther off. */
const DARKEST = 0.86
const LOST_AT = 520
/** The palest and largest thing in its room is low while there are foes. */
const IN_FIGHT = 0.45

export const sootShape = secretLook({
  glasses: [soot, body, hat, candle, flame],
  create(piece) {
    const wall = createPart(soot).view
    const cook = createPart(body).view
    const toque = createPart(hat).view
    const halo = createHalo(body, 40)
    halo.blendMode = "add"
    const place = new Container({ children: [wall, halo, cook] })
    place.x = piece.vx * SHAPE.aside
    toque.position.set(place.x, HAT_AT)
    const light = createPart(flame).view
    const glow = createHalo(flame, 46)
    glow.blendMode = "add"
    const fire = new Container({ children: [glow, light], y: -48 })
    const shadow = new Container({ tint: SHADE })
    let figure: HeroFigure | null = null
    let isOf: { weapon: unknown; worn: unknown } | null = null
    const view = new Container({
      children: [place, shadow, toque, createPart(candle).view, fire],
    })
    view.position.set(piece.x, piece.y)
    let kept = 0
    let shines = 1
    const isKept = () => piece.state === "fits"

    const figureOf = (run: Run) => {
      const { weapon, gear } = run
      if (figure && isOf?.weapon === weapon && isOf.worn === gear.worn)
        return figure
      figure?.view.destroy({ children: true })
      figure = createFigure(glassOf(run))
      isOf = { weapon, worn: gear.worn }
      shadow.addChild(figure.view)
      return figure
    }
    return {
      view,
      trembling: [],
      step(run) {
        // What is on the wall is the hero itself, with all that it does.
        if (!isKept()) figureOf(run).step({ ...run, events: [] })
        kept = isKept() ? kept + 1 : 0
        const isQuiet = isWon(run.rooms[run.at])
        shines += ((isQuiet ? 1 : IN_FIGHT) - shines) * 0.05
        const gray = Math.round(255 * shines) * 0x10101
        place.tint = gray
        toque.tint = gray
      },
      draw(run, alpha) {
        const time = run.step + alpha
        const { x, y } = placeOf(run.hero, alpha)
        const away = x - piece.x
        const flickers = Math.sin(time / 5) * 0.008 + Math.sin(time / 13) * 0.01
        if (!isKept() && figure) {
          figure.draw(run, alpha)
          const { size, aside } = shadowAt(away)
          shadow.pivot.set(x, y)
          shadow.scale.set(size * (1 + flickers))
          shadow.position.set(aside, (y - piece.y) * size)
          const isUp = piece.y - y > 300 || y > piece.y + 4
          shadow.alpha =
            isUp || piece.state === "gone"
              ? 0
              : DARKEST * smooth(1 - Math.abs(away) / LOST_AT)
        } else {
          // It stays as the hero goes on, and bows.
          const bows = Math.sin(smooth((kept - 12) / 46) * Math.PI)
          shadow.position.set(place.x, 0)
          shadow.scale.set(
            SHAPE.size * (1 + bows * 0.04),
            SHAPE.size * (1 - bows * 0.13),
          )
          shadow.alpha = DARKEST * (1 - smooth((kept - THROWS_AFTER + 18) / 18))
        }
        const fills = clamp01(piece.spin / FITS_STEPS)
        const isDone = piece.state !== ""
        halo.tint = opalTint(time)
        halo.alpha =
          0.16 +
          Math.sin(time / 26) * 0.07 +
          (piece.state === "gone" ? 0 : fills * 0.7)
        // The hat comes off the wall, and down where one can take it.
        const lifts = isKept() ? smooth((kept + alpha - 26) / 22) : 0
        const drops = isKept() ? clamp01((kept + alpha - 48) / 26) ** 2 : 0
        toque.visible = piece.state !== "gone"
        toque.y = HAT_AT - lifts * 26 + drops * 190
        toque.x = place.x - piece.vx * drops * 20
        toque.rotation = lifts * -0.22 * piece.vx + drops * 0.9 * piece.vx
        toque.scale.set(1 - drops * 0.45)
        light.scale.set(1 + flickers * 6, 1 + Math.sin(time / 7) * 0.08)
        light.skew.x = Math.sin(time / 11) * 0.1
        glow.tint = opalTint(isDone ? time : 270)
        glow.alpha = 0.7
      },
      lights: () => [
        {
          x: piece.x,
          y: piece.y - 60,
          reach: 520,
          strength: 0.62,
          color: [1, 0.78, 0.46],
        },
        opalLight(piece.x + place.x, piece.y - 150, 0.3, piece.steps, 300),
      ],
    }
  },
})
