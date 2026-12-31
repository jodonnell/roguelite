import { Container } from "pixi.js"
import { aunt as rules, PEARLS } from "@/src/sim/furniture/aunt"
import { CELL } from "@/src/sim/grid"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import { withEyes } from "./dimmed"
import type { FurnitureLook } from "./figure"

const LIPS = ["#c98a9e", "#b87a90"]
/** Her two eyes and her mouth, from the floor under her face. */
const EYES = [
  { x: -1.6 * CELL, y: -9.8 * CELL },
  { x: 1.2 * CELL, y: -9.8 * CELL },
]
const MOUTH = { x: -0.3 * CELL, y: -7 * CELL }

const white = cutGlass((cut) =>
  cut(ellipse(0, 0, 51, 32, 26), { colors: ["#f2d48a"], light: 1.05, lead: 5 }),
)
const pupil = cutGlass((cut) => {
  cut(ellipse(0, 0, 21, 25, 20), {
    colors: ["#2f7f9a", "#3f94ac"],
    light: 0.9,
    cut: (x) => (x < 0 ? 0 : 1),
    lead: 4,
  })
  cut(ellipse(0, 0, 9, 11, 14), { colors: ["#141030"], light: 0.4, lead: 2 })
  cut(ellipse(7, -9, 5, 5, 10), { colors: ["#ffffff"], light: 1.4, lead: 0.5 })
})
/** Shut with laughter, as two bows. */
const merry = cutGlass((cut) =>
  cut(limb([-50, 12, -26, -14, 0, -22, 26, -14, 50, 12], [3, 8, 9, 8, 3]), {
    colors: ["#141030"],
    light: 0.4,
    lead: 3,
  }),
)
const brow = cutGlass((cut) =>
  cut(limb([-58, 4, -10, -20, 56, -8], [5, 11, 5]), {
    colors: ["#c9b27a", "#d8c48e"],
    light: 0.72,
    lead: 5,
  }),
)
const calm = cutGlass((cut) => {
  cut([-60, 0, -20, -14, 0, -8, 20, -14, 60, 0, 0, 5], {
    colors: LIPS,
    light: 0.72,
    lead: 5,
    isSoft: true,
  })
  cut([-60, 0, 0, 5, 60, 0, 22, 25, -22, 25], {
    colors: LIPS,
    light: 0.8,
    lead: 5,
    isSoft: true,
  })
})
const laughing = cutGlass((cut) => {
  cut([-76, -16, 0, -4, 76, -16, 54, 48, 0, 74, -54, 48], {
    colors: ["#5a2a50"],
    light: 0.5,
    lead: 8,
    isSoft: true,
  })
  cut([-58, -8, 0, 2, 58, -8, 50, 10, 0, 18, -50, 10], {
    colors: ["#f6f0e4", "#e8e2d8"],
    light: 0.95,
    cut: (x) => Math.floor((x + 60) / 20),
    lead: 4,
  })
})
const pearl = cutGlass((cut) => {
  cut(ellipse(0, 0, 25, 25, 20), {
    colors: ["#ffeee0"],
    light: 0.9,
    lead: 4,
  })
  cut(ellipse(-7, -8, 8, 7, 12), {
    colors: ["#ffffff"],
    light: 1.3,
    lead: 0.5,
  })
})
/** The largest of her toes. They are part of her that moves. */
const toe = cutGlass((cut) => {
  cut(ellipse(0, -22, 24, 34, 24), {
    colors: ["#a9b9d0"],
    light: 0.62,
    lead: 5,
  })
  cut(ellipse(-3, -34, 13, 13, 16), {
    colors: ["#c8a8b8"],
    light: 0.66,
    lead: 3,
  })
})
const TOES = [0, 1, 2, 3, 4].map((i) => ({
  x: (-69.15 + i * 0.52) * CELL,
  y: (-4.6 - i * 0.12) * CELL,
  size: 1 - i * 0.09,
}))
const STRING = [0, 1, 2, 3, 4, 5, 6, 7, 8]

export const aunt: FurnitureLook = withEyes({
  glasses: [white, pupil, merry, brow, calm, laughing, pearl, toe],
  create(piece, run) {
    const part = (glass: typeof white) => createPart(glass).view
    const eyes = EYES.map((at) => {
      const own = {
        at,
        white: part(white),
        pupil: part(pupil),
        merry: part(merry),
        brow: part(brow),
      }
      own.white.position.copyFrom(at)
      own.merry.position.copyFrom(at)
      return own
    })
    const mouths = { calm: part(calm), laughing: part(laughing) }
    mouths.calm.position.copyFrom(MOUTH)
    mouths.laughing.position.copyFrom(MOUTH)
    const pearls = STRING.map(() => part(pearl))
    const toes = TOES.map(({ x, y, size }) => {
      const view = part(toe)
      view.position.set(x, y)
      view.scale.set(size)
      return view
    })
    const face = new Container({
      children: [
        ...eyes.flatMap((eye) => [eye.white, eye.pupil, eye.merry, eye.brow]),
        mouths.calm,
        mouths.laughing,
      ],
    })
    const [sole] = rules.boxes?.(piece, run) ?? []
    let look = { x: 0, y: 0 }
    let time = 0
    return {
      view: new Container({
        x: piece.x,
        y: piece.y,
        children: [face, ...pearls, ...toes],
      }),
      trembling: toes,
      step({ hero }) {
        time += 1
        const away = {
          x: hero.x - piece.x,
          y: hero.y - 60 - (piece.y + EYES[0].y),
        }
        const far = Math.hypot(away.x, away.y) || 1
        look = {
          x: look.x + ((away.x / far) * 25 - look.x) * 0.08,
          y: look.y + ((away.y / far) * 11 - look.y) * 0.08,
        }
      },
      draw({ hero }) {
        const laughs = piece.state === "laughs"
        const shake = laughs ? Math.sin(piece.steps * 0.75) * 5 : 0
        face.y = shake
        // One brow goes up when somebody is near her sole.
        const isWary = !!sole && Math.abs(hero.x - sole.right) < 6 * CELL
        const blinks = time % 230 < 7
        eyes.forEach((eye, i) => {
          eye.white.visible = !laughs
          eye.white.scale.y = blinks ? 0.12 : 1
          eye.pupil.visible = !laughs && !blinks
          eye.merry.visible = laughs
          eye.pupil.position.set(eye.at.x + look.x, eye.at.y + look.y)
          const up = laughs ? 14 : isWary && i === 0 ? 22 : 0
          eye.brow.position.set(eye.at.x, eye.at.y - 46 - up)
          eye.brow.scale.x = i === 0 ? -1 : 1
        })
        // They curl up one after the other when she laughs, and twitch before.
        toes.forEach((one, i) => {
          const curl = laughs
            ? Math.sin(piece.steps * 0.5 - i * 0.7) * 0.42
            : isWary
              ? Math.sin(time * 0.09 - i * 0.5) * 0.09
              : 0
          one.rotation = curl
        })
        mouths.calm.visible = !laughs
        mouths.laughing.visible = laughs
        const hasPearls = piece.spin === 0
        pearls.forEach((one, i) => {
          const along = i / (STRING.length - 1)
          one.visible = hasPearls
          one.position.set(
            PEARLS.x + (along - 0.5) * 6.4 * CELL,
            PEARLS.y -
              1.2 * CELL +
              Math.sin(along * Math.PI) * 2.1 * CELL +
              shake * (1 + (i % 3)),
          )
        })
      },
      lights: () => [
        {
          x: piece.x,
          y: piece.y + EYES[0].y,
          reach: 420,
          color: [0.85, 0.9, 1],
          strength: 0.35,
        },
      ],
    }
  },
})
