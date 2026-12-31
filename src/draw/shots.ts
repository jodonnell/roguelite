import { Container } from "pixi.js"
import type { Shot, ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { disc, NO_LEAD } from "./foes/pieces"
import { flungBell } from "./foes/tollcrab"
import { strips } from "./glass/cuts"
import { createHalo, preloadHalos } from "./glass/halo"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { limb } from "./glass/shapes"

type ShotsView = Readonly<{
  view: Container
  draw: (run: Run, alpha: number) => void
}>

/** Shots are painted larger than they are, as foes are. */
const SCALE = 0.7
/** Whatever hurts the hero has the glow of a warning around it. */
const DANGER = "#ff3a1e"
const FRIENDLY = "#d9ff7a"
const SOUP_GLOW = "#ffd45a"

/** Ink that flies to the right, with a tail behind it. */
const blot: Glass = [
  {
    points: [
      28, 0, 20, -20, 0, -27, -20, -19, -52, -12, -30, -4, -62, 4, -28, 9, -40,
      20, -14, 21, 4, 27, 22, 18,
    ],
    colors: ["#7a3ff0", "#5a2ac8", "#9a6aff"],
    cut: (x, y) => (x < -14 ? 0 : 1) + (y < 0 ? 0 : 2),
    light: 1.15,
  },
  disc(8, -9, 6, 6, "#f0e0ff", { light: 1.7, outer: 1.6 }),
]

/** A splinter of a bronze bell. */
const chip: Glass = [
  {
    points: [-28, 10, -14, -16, 4, -30, 14, -10, 30, 8, 8, 27, -6, 16],
    colors: ["#ffcf4a", "#e39a35", "#ffb93a"],
    isSharp: true,
    light: 1.3,
    cut: strips(0.6, 22),
  },
]

/** Sound that runs along the floor to the right. */
const wave: Glass = [
  {
    points: [
      -92, 0, -60, -12, -34, -46, -22, -84, 10, -98, 44, -82, 56, -54, 44, -46,
      30, -58, 14, -54, 18, -26, 46, 0,
    ],
    colors: ["#ffd45a", "#fff2b8", "#ffb93a"],
    light: 1.5,
    cut: strips(0.35, 27),
  },
]

/** Burning wax: the pool, and one of the flames on it. */
const pool: Glass = [
  {
    points: [
      -48, 0, -40, -11, -14, -15, 14, -13, 40, -12, 48, 0, 20, 6, -22, 6,
    ],
    colors: ["#f0708f", "#ff9ab0"],
    light: 1.1,
    cut: strips(0, 24),
  },
]
const flame: Glass = [
  {
    points: [-13, 0, -14, -16, -4, -34, 2, -56, 9, -32, 15, -15, 12, 0, 0, 5],
    colors: ["#ff7a2e"],
    light: 1.7,
    outer: 4,
  },
  {
    points: [-6, 0, -6, -10, 1, -28, 7, -10, 6, 0, 0, 2],
    colors: ["#ffe27a"],
    light: 1.8,
    outer: 1.4,
  },
]

const firefly: Glass = [
  disc(-4, 0, 17, 13, "#d9ff7a", {
    light: 1.8,
    outer: 4,
    cut: (x) => (x < -6 ? 0 : 1),
  }),
  disc(15, -2, 9, 9, "#5a8a2e", { outer: 4 }),
]
const wing: Glass = [
  {
    points: [0, 0, -16, -14, -24, -36, -8, -34, 6, -14],
    colors: ["#e8fff0"],
    light: 1.3,
    outer: 3,
  },
]

/** A dollop, with a pea and a piece of carrot in it. */
const soup: Glass = [
  {
    points: [
      -62, 4, -34, -14, -14, -26, 12, -30, 32, -14, 34, 8, 18, 26, -8, 28, -30,
      16,
    ],
    colors: ["#ff8a2a", "#ffa53c", "#ff7420"],
    light: 1.4,
    cut: strips(0.6, 24),
  },
  disc(11, -8, 8, 8, "#9be04a", { light: 1.5, outer: 3 }),
  disc(-9, 9, 8, 7, "#ffe27a", { light: 1.6, outer: 3 }),
]

const KNELL_REACH = 150
/** A ring of sound. It is light, and so it has no lead. */
const knell: Glass = Array.from({ length: 10 }, (_, i) => {
  const at = (turn: number, reach: number) => {
    const way = ((i + turn) / 10) * Math.PI * 2
    return [Math.cos(way) * reach, Math.sin(way) * reach]
  }
  const [inner, outer] = [KNELL_REACH - 17, KNELL_REACH]
  return {
    points: [
      ...at(0.06, outer),
      ...at(0.5, outer + 6),
      ...at(0.94, outer),
      ...at(0.94, inner),
      ...at(0.5, inner + 4),
      ...at(0.06, inner),
    ],
    colors: [i % 2 ? "#fff2b8" : "#ffd45a"],
    light: 1.7,
    outer: NO_LEAD,
  }
})

type ShotView = Readonly<{
  view: Container
  /** What only this look does, drawn where the shot is. */
  draw: (shot: Shot, age: number) => void
}>

const withHalo = (glass: Glass, color: string) => {
  const halo = createHalo(glass)
  halo.tint = color
  return new Container({ children: [halo, createPart(glass).view] })
}

/** Points where it flies. */
const turnAhead = (view: Container, { vx, vy }: Shot) => {
  view.rotation = Math.atan2(vy, vx)
}

const FLAMES = [
  { x: -22, tall: 0.62 },
  { x: 24, tall: 0.58 },
  { x: 2, tall: 1 },
]
/** It goes out over so many steps, so that it is seen when that will be. */
const DYING_STEPS = 50

/** The bell is smaller when it is flung, to be where it hits. */
const BELL_SCALE = 0.42
const BRIM = 170 * BELL_SCALE
/** A ring of sound is as far as it goes after so many steps. */
const RINGING_STEPS = 7

/** One of her feathers, with a point to it. It flies to the right. */
const quill: Glass = [
  {
    points: [
      -46, -4, -38, -17, -8, -18, 20, -9, 48, 0, 20, 7, -10, 15, -36, 13,
    ],
    colors: ["#fff6dc", "#7ac8ff", "#ffeec4"],
    light: 1.35,
    cut: strips(0.35, 24),
    outer: 5,
  },
  {
    points: [-54, -2, 22, -1.6, 22, 1.6, -54, 2],
    colors: ["#ffcf4a"],
    light: 1.4,
    outer: 1.4,
  },
]

/** Plump in the middle, and with a tassel at each corner. */
const pillow: Glass = [
  ...[-1, 1].flatMap((side) =>
    [-1, 1].flatMap((end) => [
      {
        points: limb(
          [side * 46, end * 38, side * 56, end * 46, side * 62, end * 56],
          [4, 7, 5],
        ),
        colors: ["#ffcf4a"],
        light: 1.35,
        outer: 4,
      },
    ]),
  ),
  {
    points: [
      -52, -44, -26, -33, 0, -38, 26, -33, 52, -44, 43, -20, 49, 0, 43, 20, 52,
      44, 26, 33, 0, 38, -26, 33, -52, 44, -43, 20, -49, 0, -43, -20,
    ],
    colors: ["#fff6dc", "#ff9ccc", "#fff0e6", "#b79aff"],
    light: 1.25,
    cut: (x) => Math.floor((x + 60) / 24),
    outer: 6,
  },
  disc(0, 0, 6, 6, "#ffcf4a", { light: 1.5, outer: 3 }),
]

/** A curled feather with a fluffy end. */
const tuft: Glass = [
  disc(-10, 13, 10, 9, "#fff0e6", { light: 1.35, outer: 4 }),
  disc(9, 14, 10, 9, "#ffeec4", { light: 1.35, outer: 4 }),
  {
    points: [
      -6, 22, -22, 6, -25, -12, -14, -26, 6, -33, 26, -30, 14, -24, 20, -14, 9,
      -11, 15, 2, 7, 8, 4, 22,
    ],
    colors: ["#fff6dc", "#ffe8f0"],
    light: 1.45,
    cut: (x, y) => (x * 0.8 + y * 0.5 < -9 ? 0 : 1),
    outer: 4.5,
  },
  {
    points: limb([0, 30, -7, 4, 3, -20], [2.2, 2, 1.4]),
    colors: ["#ffcf4a"],
    light: 1.4,
    outer: 1.6,
  },
]

/** One honk: it opens to the right, as a mouth does. */
const honk: Glass = [
  [-34, 22],
  [-6, 38],
  [24, 54],
].map(([x, r], i) => ({
  points: limb(
    [
      x - r * 0.35,
      -r,
      x + r * 0.42,
      -r * 0.55,
      x + r * 0.62,
      0,
      x + r * 0.42,
      r * 0.55,
      x - r * 0.35,
      r,
    ],
    [3, 9, 11, 9, 3],
  ),
  colors: [["#fff2b8", "#ffd45a", "#ffb93a"][i]],
  light: 1.5,
  outer: 4.5,
}))

const createShotView: Readonly<Record<ShotLook, () => ShotView>> = {
  bell() {
    const inner = withHalo(flungBell, DANGER)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        // It skids along on its brim, leans back while it is fast, and rattles.
        const lean = -shot.vx * 0.012 + Math.sin(age * 0.45) * 0.06
        inner.rotation = lean
        // One end of its brim is on the floor.
        inner.y = shot.height / 2 - Math.abs(Math.sin(lean)) * BRIM - 4
        inner.scale.set(BELL_SCALE)
      },
    }
  },
  knell() {
    const waves = [0, 1, 2].map(() => withHalo(knell, DANGER))
    const view = new Container({ children: waves })
    return {
      view,
      draw(shot, age) {
        waves.forEach((one, i) => {
          const part = Math.max(0, Math.min(1, (age - i * 4) / RINGING_STEPS))
          one.scale.set((shot.height / 2 / KNELL_REACH) * (1 - (1 - part) ** 2))
          one.rotation = i * 0.3 + age * 0.02
          one.alpha = part && 1 - Math.max(0, age / (shot.lasts ?? 18) - 0.6)
        })
      },
    }
  },
  blot() {
    const view = withHalo(blot, DANGER)
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        const wobble = Math.sin(age * 0.6) * 0.1
        view.scale.set(SCALE * (1 + wobble), SCALE * (1 - wobble))
      },
    }
  },
  chip() {
    const view = withHalo(chip, DANGER)
    return {
      view,
      draw(shot, age) {
        view.rotation = age * 0.16 * Math.sign(shot.vx || 1)
        view.scale.set(SCALE)
      },
    }
  },
  wave() {
    const inner = withHalo(wave, DANGER)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        // It rises out of the floor, and rolls.
        const grown = Math.min(1, 0.4 + age / 10)
        const roll = Math.sin(age * 0.5) * 0.08
        inner.y = shot.height / 2
        inner.skew.x = -roll
        inner.scale.set(SCALE * Math.sign(shot.vx), SCALE * grown * (1 + roll))
      },
    }
  },
  puddle() {
    const flames = FLAMES.map(({ x }) => {
      const one = withHalo(flame, DANGER)
      one.position.set(x, -8)
      return one
    })
    const inner = new Container({
      children: [...flames, createPart(pool).view],
    })
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        const left = shot.lasts ? (shot.lasts - age) / DYING_STEPS : 1
        const big = Math.max(0.25, Math.min(1, age / 8, left))
        inner.y = shot.height / 2 - 2
        inner.scale.set(SCALE * (0.4 + 0.6 * big), SCALE)
        flames.forEach((one, i) => {
          const flicker = Math.sin(age / 4 + i * 2.2 + shot.x) * 0.14
          one.scale.set(
            0.7 + 0.3 * big - flicker * 0.5,
            (FLAMES[i].tall + flicker) * big * 1.05,
          )
          one.rotation = Math.sin(age / 7 + i * 1.7) * 0.12
        })
      },
    }
  },
  quill() {
    const view = withHalo(quill, DANGER)
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        view.scale.set(SCALE, SCALE * (1 + Math.sin(age * 0.9) * 0.14))
      },
    }
  },
  pillow() {
    const view = withHalo(pillow, DANGER)
    return {
      view,
      draw(shot, age) {
        // The faster it falls, the longer it gets.
        const long = Math.min(0.16, shot.vy * 0.009)
        const wobble = Math.sin(age * 0.45) * 0.05
        view.rotation = Math.sin(shot.x + age * 0.12) * 0.16
        view.scale.set(SCALE * (1 - long + wobble), SCALE * (1 + long - wobble))
      },
    }
  },
  down() {
    const view = withHalo(tuft, DANGER)
    return {
      view,
      draw(shot, age) {
        view.rotation = Math.sin(shot.x + age * 0.11) * 0.5
        view.scale.set(SCALE)
      },
    }
  },
  honk() {
    const inner = withHalo(honk, DANGER)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        const swell = Math.min(1, 0.5 + age / 12) + Math.sin(age * 0.7) * 0.07
        inner.scale.set(
          SCALE * Math.sign(shot.vx) * swell,
          SCALE * (2 - swell) * Math.min(1, 0.4 + age / 8),
        )
      },
    }
  },
  soup() {
    const view = withHalo(soup, SOUP_GLOW)
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        const wobble = Math.sin(age * 0.7) * 0.12
        view.scale.set(SCALE * (1 + wobble), SCALE * (1 - wobble))
      },
    }
  },
  firefly() {
    const wings = [createPart(wing).view, createPart(wing).view]
    const view = new Container({
      children: [wings[0], withHalo(firefly, FRIENDLY), wings[1]],
    })
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        const isBack = Math.cos(view.rotation) < 0
        view.scale.set(SCALE, isBack ? -SCALE : SCALE)
        wings.forEach((one, i) => {
          one.position.set(-2, -8)
          one.rotation = Math.sin(age * 1.4 + i) * 0.6 - i * 0.4
        })
      },
    }
  },
}

/** All that flies or burns, cut from glass. */
export const createShotsView = (): ShotsView => {
  preloadGlass([
    quill,
    pillow,
    tuft,
    honk,
    flungBell,
    knell,
    blot,
    chip,
    wave,
    pool,
    flame,
    firefly,
    wing,
    soup,
  ])
  preloadHalos([
    quill,
    pillow,
    tuft,
    honk,
    flungBell,
    knell,
    blot,
    chip,
    wave,
    flame,
    firefly,
    soup,
  ])
  const view = new Container()
  const views = new Map<Shot, ShotView>()

  return {
    view,
    draw({ shots }, alpha) {
      for (const [shot, shown] of views) {
        if (shots.includes(shot)) continue
        shown.view.destroy({ children: true })
        views.delete(shot)
      }
      for (const shot of shots) {
        let shown = views.get(shot)
        if (!shown) {
          shown = createShotView[shot.look]()
          views.set(shot, shown)
          view.addChild(shown.view)
        }
        const { x, y } = placeOf(shot, alpha)
        shown.view.position.set(x, y - shot.height / 2)
        shown.draw(shot, shot.age + alpha)
      }
    },
  }
}
