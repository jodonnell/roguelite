import { Container } from "pixi.js"
import { createHot, DANGER } from "../danger/hot"
import { NO_LEAD } from "../foes/pieces"
import { lostBell } from "../foes/tollcrab"
import { alongLines, line, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"
import {
  DYING_STEPS,
  SCALE,
  shotGlass,
  type ShotView,
  turnAhead,
} from "./shotView"

/* What comes off a bell of bronze, and what it sounds like. */

/** A splinter of a bronze bell. */
const chip: Glass = [
  {
    points: [-28, 10, -14, -16, 4, -30, 14, -10, 30, 8, 8, 27, -6, 16],
    // As dark as an old bell, where a wave is as bright as its sound.
    colors: ["#a8683c"],
    isSharp: true,
    light: 0.9,
    painted: {
      deep: "#5a2440",
      high: "#e8b878",
      round: 12,
      // Where it broke, it is bright.
      strokes: [
        line([-24, 9, -11, -13, 4, -26], 5, { paint: "#fff6c0" }),
        line([4, -28, 1, -4, -5, 15], 3),
        line([1, -4, 28, 8], 3),
      ],
    },
  },
]

/** One that has stuck in the floor, point up. Its foot is in the middle. */
const shard: Glass = [
  {
    points: [-34, 4, -26, -26, -12, -14, 2, -58, 14, -22, 28, -36, 36, 4],
    colors: ["#f0a030"],
    isSharp: true,
    light: 1.25,
    painted: {
      deep: "#8a2c34",
      high: "#fff2a4",
      round: 10,
      // Where it broke, it is bright.
      strokes: [
        line([-29, 2, -23, -20], 4, { paint: "#f0c890" }),
        line([-7, -10, 2, -50], 5, { paint: "#f0c890" }),
        line([3, -44, 4, -20, -3, 1], 3),
        line([26, -29, 20, -8, 23, 2], 3),
      ],
    },
  },
]

/** The clapper of the Tollcrab's bell, with a bit of its chain. */
const clapper: Glass = [
  ...[0, 1, 2].map((i) => ({
    points: ellipse(-46 - i * 15, 0, 10, 6),
    colors: ["#d8902c"],
    light: 1,
    outer: 4,
  })),
  {
    points: ellipse(0, 0, 38, 36),
    colors: ["#f0603c"],
    light: 1.3,
    outer: 6,
    painted: {
      deep: "#8a1c3c",
      high: "#ffd08a",
      round: 26,
      strokes: [
        // A band round its middle, and the dents of all the hours it has struck.
        line([-6, -34, 4, 0, -6, 34], 5),
        line([14, -16, 21, -8, 19, 2], 3),
        line([12, 12, 18, 17], 3),
        spot([-24, -14, -16, -23, -9, -21, -17, -11], "#fff3c8"),
      ],
    },
  },
]

/** Sound that runs along the floor to the right. */
const wave: Glass = [
  {
    points: [
      -92, 0, -60, -12, -34, -46, -22, -84, 10, -98, 44, -82, 56, -54, 44, -46,
      30, -58, 14, -54, 18, -26, 46, 0,
    ],
    colors: ["#ffc03a"],
    light: 1.5,
    outer: 6,
    cut: alongLines([-78, 4, -22, -24, -2, -66, 40, -72]),
    painted: {
      deep: "#d0561e",
      high: "#fffbd4",
      round: 20,
      strokes: [
        line([-50, -14, -22, -44, -8, -82], 3.4, { paint: "#fff4b0" }),
        line([-24, -4, 2, -28, 6, -56, 30, -64], 3, { paint: "#b8481e" }),
      ],
    },
  },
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

/** The bell is smaller when it is flung, to be where it hits. */
const BELL_SCALE = 0.42

const BRIM = 170 * BELL_SCALE

/** A ring of sound is as far as it goes after so many steps. */
const RINGING_STEPS = 7

export const bellShotGlass = [lostBell, knell, chip, clapper, shard, wave]

export const bellShots = {
  bell(glow) {
    const inner = shotGlass(lostBell, glow)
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
  knell(glow) {
    const waves = [0, 1, 2].map(() => shotGlass(knell, glow))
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
  chip(glow) {
    const view = shotGlass(chip, glow)
    return {
      view,
      draw(shot, age) {
        view.rotation = age * 0.16 * Math.sign(shot.vx || 1)
        view.scale.set(SCALE)
      },
    }
  },
  shard(glow) {
    // It stands still, so it has the edge of what hurts, but not the white heat of what
    // comes at somebody: a wave behind it is seen at once.
    const inner =
      glow === DANGER
        ? new Container({
            children: [createHot(shard).under, createPart(shard).view],
          })
        : shotGlass(shard, glow)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        inner.y = shot.height / 2
        const left = (shot.lasts ?? 1e3) - age
        // It springs up as it lands, and rattles before it falls apart.
        const up = Math.min(1, 0.3 + age / 6)
        inner.scale.set(SCALE, SCALE * up)
        inner.rotation = left < DYING_STEPS ? Math.sin(age * 1.2) * 0.08 : 0
        view.alpha = Math.max(0.3, Math.min(1, left / DYING_STEPS))
      },
    }
  },
  clapper(glow) {
    const view = shotGlass(clapper, glow)
    return {
      view,
      draw(shot, age) {
        // Its chain trails behind it.
        turnAhead(view, shot)
        view.y += Math.sin(age * 0.4) * 2
        view.scale.set(SCALE)
      },
    }
  },
  wave(glow) {
    const inner = shotGlass(wave, glow)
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
} satisfies Record<string, (glow: string) => ShotView>
