import { Container, Graphics } from "pixi.js"
import type { Shot, ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { placeOf } from "./between"
import { disc } from "./foes/pieces"
import { strips } from "./glass/cuts"
import { createHalo } from "./glass/halo"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"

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

/** So many steps the rings of a knell take to get as far as they hurt. */
const KNELL_STEPS = 8

const createShotView: Readonly<Record<ShotLook, () => ShotView>> = {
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
  // A great chip will do until the bell has a picture of its own.
  bell() {
    const view = withHalo(chip, DANGER)
    return {
      view,
      draw(shot, age) {
        view.rotation = age * 0.2 * Math.sign(shot.vx || 1)
        view.scale.set(SCALE * 2.6)
      },
    }
  },
  /** Rings of sound that go out from a bell. */
  knell() {
    const view = new Graphics()
    return {
      view,
      draw(shot, age) {
        view.clear()
        for (const late of [0, 5, 10]) {
          const part = Math.max(0, Math.min(1, (age - late) / KNELL_STEPS))
          view
            .circle(0, 0, (shot.height / 2) * part)
            .stroke({ color: "#ffe08a", width: 9, alpha: 0.8 * part })
        }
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
  preloadGlass([blot, chip, wave, pool, flame, firefly, wing, soup])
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
