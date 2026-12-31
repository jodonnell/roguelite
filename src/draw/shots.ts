import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import type { Shot, ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { chick } from "./foes/chick"
import { disc, NO_LEAD } from "./foes/pieces"
import { flungBell } from "./foes/tollcrab"
import { strips } from "./glass/cuts"
import { createHalo, preloadHalos } from "./glass/halo"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { ellipse, limb } from "./glass/shapes"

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

/** A flame that is on the hero's side: green, with a heart of gold. */
const kindFlame: Glass = [
  {
    points: [-13, 0, -14, -16, -4, -34, 2, -56, 9, -32, 15, -15, 12, 0, 0, 5],
    colors: ["#3fd0a0"],
    light: 1.6,
    outer: 4,
  },
  {
    points: [-6, 0, -6, -10, 1, -28, 7, -10, 6, 0, 0, 2],
    colors: ["#ffe27a"],
    light: 1.8,
    outer: 1.4,
  },
]

/** A swing with nobody behind it, which flies to the right. */
const charm: Glass = [
  {
    points: [
      -26, -72, 8, -56, 32, -26, 40, 0, 32, 26, 8, 56, -26, 72, -2, 34, 6, 0,
      -2, -34,
    ],
    colors: ["#bfe8ff", "#ffffff", "#8fd0ff"],
    light: 1.6,
    outer: 4,
    cut: (_, y) => Math.floor((y + 72) / 30) % 3,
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

/** A deep note, that rolls along the floor: a mouth, and what comes out of it. */
const groan: Glass = [0, 1].map((i) => ({
  points: [
    -34 + i * 40,
    4,
    -24 + i * 42,
    -44,
    -40 + i * 36,
    -88 + i * 6,
    -18 + i * 38,
    -96 + i * 6,
    2 + i * 38,
    -46,
    -12 + i * 38,
    4,
  ],
  colors: ["#5ad8d0", "#2fa8a8", "#8af0e0"],
  cut: (_: number, y: number) => Math.floor((y + 100) / 34),
  light: 1.4,
  outer: 5,
}))

/** The same note, broken: high, thin and with points. */
const squeal: Glass = [0, 1].map((i) => ({
  points: [
    -38 + i * 34,
    36,
    -14 + i * 34,
    14,
    -30 + i * 34,
    4,
    -4 + i * 34,
    -38,
    8 + i * 34,
    -40,
    -6 + i * 34,
    -2,
    10 + i * 34,
    8,
    -22 + i * 34,
    40,
  ],
  isSharp: true,
  colors: ["#f4c8ff", "#d89af4"],
  cut: (_: number, y: number) => (y < 2 ? 0 : 1),
  light: 1.55,
  outer: 4.5,
}))

/** A ball of old dust, that is no happier about it than anyone. */
const puff: Glass = [
  {
    points: [
      -34, 4, -38, -14, -22, -22, -14, -36, 6, -32, 24, -34, 28, -16, 39, -4,
      31, 14, 26, 31, 6, 29, -10, 38, -20, 24, -37, 20,
    ],
    colors: ["#d8b8e0", "#b89ac8", "#ecd8f0", "#a88ab8"],
    cut: (x, y) => (x < -6 ? 0 : x < 14 ? 1 : 2) + (y < 2 ? 0 : 3),
    light: 1.05,
  },
  disc(2, -7, 6, 8, "#2a1440", { light: 0.3, outer: 0 }),
  disc(21, -7, 6, 8, "#2a1440", { light: 0.3, outer: 0 }),
  disc(12, 12, 8, 5, "#2a1440", { light: 0.3, outer: 0 }),
]

/** A note of tin. It hangs by a thread, and that is not a good one. */
const quaver: Glass = [
  {
    points: [6, 14, 6, -44, 17, -44, 34, -22, 30, -4, 25, -18, 15, -26, 15, 14],
    isSharp: true,
    colors: ["#ffe08a"],
    light: 1.3,
    outer: 4.5,
  },
  {
    points: ellipse(-6, 16, 25, 18),
    colors: ["#d8ecf6", "#98bfe0", "#b9d8ec"],
    cut: (x) => (x < -14 ? 0 : x < 4 ? 1 : 2),
    light: 1.3,
    outer: 5,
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

const flyingChick = chick("flying")
const dizzyChick = chick("dizzy")
const CHICK_SCALE = 0.62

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

/** One that waits swells until it goes. */
const grownBy = ({ waits = 0 }: Shot, age: number) =>
  age < waits ? 0.25 + 0.6 * (age / waits) : 1
const FAR_DOWN = 1000
const FLOOR = 16 * CELL
const SHIVER_STEPS = 14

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
  charm() {
    const view = withHalo(charm, FRIENDLY)
    return {
      view,
      draw(shot, age) {
        const left = shot.lasts ? (shot.lasts - age) / 8 : 1
        view.alpha = Math.max(0, Math.min(1, left))
        const wide = Math.min(1, 0.5 + age / 8)
        view.rotation = Math.atan2(shot.vy, shot.vx)
        view.scale.set(wide, 0.7 + Math.min(0.3, age / 30))
      },
    }
  },
  chick() {
    const halo = createHalo(flyingChick)
    const flying = new Container({
      children: [halo, createPart(flyingChick).view],
    })
    const dizzy = createPart(dizzyChick).view
    const view = new Container({ children: [flying, dizzy] })
    return {
      view,
      draw(shot, age) {
        const { isDown = false, isFriendly, vx, vy } = shot
        flying.visible = !isDown
        dizzy.visible = isDown
        halo.tint = isFriendly ? FRIENDLY : DANGER
        view.scale.set(CHICK_SCALE)
        if (!isDown) {
          turnAhead(view, shot)
          view.rotation += Math.sin(age * 0.9) * 0.12
          // It is the right way up, whichever way it goes.
          view.scale.y *= vx < 0 ? -1 : 1
          return
        }
        // It tumbles, sits up, and sees stars.
        const isFalling = Math.abs(vy) > 1
        view.rotation = isFalling
          ? age * 0.3
          : -Math.PI / 2 + Math.sin(age * 0.14) * 0.3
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
  /** The sole of a boot hides it. What it does is seen as it bursts. */
  tread: () => ({ view: new Container(), draw() {} }),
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
  flame() {
    const inner = withHalo(kindFlame, FRIENDLY)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        const left = shot.lasts ? (shot.lasts - age) / DYING_STEPS : 1
        const big = Math.max(0.2, Math.min(1, age / 6, left))
        const flicker = Math.sin(age / 4 + shot.x) * 0.12
        inner.y = shot.height / 2 - 2
        inner.scale.set(big * (1 - flicker * 0.5), big * (1 + flicker))
        inner.rotation = Math.sin(age / 7 + shot.x) * 0.1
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
  groan() {
    const inner = withHalo(groan, DANGER)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        const roll = Math.sin(age * 0.5) * 0.08
        const grown = grownBy(shot, age)
        inner.y = shot.height / 2
        inner.scale.set(
          SCALE * 0.9 * Math.sign(shot.vx) * grown,
          SCALE * 0.86 * grown * (1 + roll),
        )
      },
    }
  },
  squeal() {
    const view = withHalo(squeal, DANGER)
    return {
      view,
      draw(shot, age) {
        const grown = grownBy(shot, age)
        const shrill = Math.sin(age * 1.7) * 0.1
        view.scale.set(
          SCALE * 0.95 * Math.sign(shot.vx) * grown,
          SCALE * 0.95 * grown * (1 + shrill),
        )
      },
    }
  },
  puff() {
    const view = withHalo(puff, DANGER)
    return {
      view,
      draw({ vx }, age) {
        const wobble = Math.sin(age * 0.35) * 0.07
        const grown = Math.min(1, 0.4 + age / 12)
        view.rotation = Math.sin(age * 0.2) * 0.16
        view.scale.set(
          SCALE * grown * (1 + wobble) * (Math.sign(vx) || 1),
          SCALE * grown * (1 - wobble),
        )
      },
    }
  },
  quaver() {
    const note = withHalo(quaver, DANGER)
    const thread = new Graphics()
      .rect(-1.5, -200, 3, 200)
      .fill({ color: "#ffe9c9", alpha: 0.7 })
    const way = new Graphics()
      .rect(-22, 0, 44, FAR_DOWN)
      .fill({ color: DANGER, alpha: 0.1 })
      .rect(-2, 0, 4, FAR_DOWN)
      .fill({ color: DANGER, alpha: 0.55 })
    const view = new Container({ children: [way, thread, note] })
    return {
      view,
      draw({ waits = 0, y, height }, age) {
        const left = waits - age
        const isHanging = left > 0
        way.visible = isHanging
        thread.visible = isHanging
        // It ends at the floor.
        way.scale.y = (FLOOR - y + height / 2) / FAR_DOWN
        // It is coming when it shivers.
        const isComing = left < SHIVER_STEPS
        way.alpha = Math.min(1, age / 10) * (isComing ? 1 : 0.6)
        const swing = Math.sin(age * 0.12 + waits) * 0.12
        note.rotation = isHanging
          ? isComing
            ? Math.sin(age * 1.8) * 0.14
            : swing
          : 0
        const grown = Math.min(1, age / 8)
        note.scale.set(SCALE * grown, SCALE * grown * (isHanging ? 1 : 1.12))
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
  const glowing = [
    flungBell,
    knell,
    blot,
    charm,
    flyingChick,
    chip,
    wave,
    flame,
    kindFlame,
    firefly,
    soup,
    groan,
    squeal,
    puff,
    quaver,
    quill,
    pillow,
    tuft,
    honk,
  ]
  preloadGlass([...glowing, pool, wing, dizzyChick])
  preloadHalos(glowing)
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
