import { Container, Graphics } from "pixi.js"
import type { FindName } from "@/src/sim/finds"
import { MIRROR_LASTS } from "@/src/sim/finds/answeringMirror"
import type { Thing } from "@/src/sim/finds/find"
import { CARPET_WAITS, CARPET_WRAPS } from "@/src/sim/finds/flightyCarpet"
import { NAIL_HOLDS } from "@/src/sim/finds/skyNail"
import { MAT_LIES } from "@/src/sim/finds/welcomeMat"
import { foeWith } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { clamp01, placeOf } from "../between"
import { answeringMirror } from "../finds/answeringMirror"
import {
  carpetPiece,
  carpetRoll,
  fringe,
  TILE,
  wrapped,
} from "../finds/flightyCarpet"
import { nailInSky } from "../finds/skyNail"
import { matEdge } from "../finds/welcomeMat"
import { INK } from "../look"
import { createCrowd } from "../things/crowd"

/*
 * The finds that change how one moves: a carpet in the air, a mat on a head, a mirror
 * in the way of a blow, and a nail to hang from.
 */

type Place = Readonly<{ x: number; y: number }>
type Moment = Readonly<{ run: Run; alpha: number; now: number }>
type Show = (thing: Thing, at: Place, moment: Moment) => void

/** From then on one sees that it won't wait much longer. */
const TREMBLES = 70
/** How far over the middle of the hero the nail is. */
const NAIL_OVER = 112
/** How far before the hero the mirror is held. */
const MIRROR_AHEAD = 54

export const createMovesView = () => {
  const cords = new Graphics()
  const crowd = createCrowd([
    carpetPiece,
    fringe,
    carpetRoll,
    wrapped,
    matEdge,
    nailInSky,
    answeringMirror.emblem,
  ])

  /** It lies as flat as it holds, and only its ends flutter. */
  const lies: Show = (carpet, at, { run, alpha, now }) => {
    const { reach, since, facing, age, lasts } = carpet
    const old = age + alpha
    const foe = foeWith(run, carpet.foe)
    if (carpet.foe !== null) {
      if (!foe) return
      const { x, y } = placeOf(foe, alpha)
      const left = lasts - old
      // It pulls tight, and whoever is in it kicks.
      const tight = 1 + 0.5 * (1 - clamp01((CARPET_WRAPS - left) / 7)) ** 2
      const kick = Math.sin(now * 0.55) * Math.max(0, Math.sin(now * 0.12))
      const high = Math.max(64, foe.height * 0.72)
      crowd.put(wrapped, {
        x: x + kick * 3,
        y: y - high / 2,
        angle: kick * 0.07,
        wide: ((foe.width + 34) / 100) * tight,
        high: (high / 100) * (2 - tight),
        alpha: clamp01(left / 8),
      })
      return
    }
    const falls = since === null ? 0 : clamp01((old - since) / 9)
    const hurry =
      since === null ? clamp01((old - CARPET_WAITS + TREMBLES) / TREMBLES) : 0
    const fade = since === null ? 1 : clamp01((lasts - old) / 12)
    const pieces = Math.max(1, Math.round((reach * 2) / TILE))
    const wide = (reach * 2) / pieces
    /** How far a place of it is off from flat, where -1 and 1 are its ends. */
    const lift = (part: number) => {
      const end = Math.abs(part) ** 3
      const wave = Math.sin(now * 0.16 + part * 5) * (2 + hurry * 5)
      // Its ends come after it when it falls.
      return wave * (0.25 + end + falls) - falls * 46 * end
    }
    for (let i = 0; i < pieces; i += 1) {
      const from = -1 + (i * 2) / pieces
      const to = -1 + ((i + 1) * 2) / pieces
      const [a, b] = [lift(from), lift(to)]
      crowd.put(carpetPiece, {
        x: at.x + ((from + to) / 2) * reach,
        y: at.y + (a + b) / 2,
        angle: Math.atan2(b - a, wide),
        wide: wide / TILE,
        alpha: fade,
      })
    }
    for (const side of [-1, 1] as const) {
      const isOpen = since !== null || old > 9 || side !== facing
      crowd.put(isOpen ? fringe : carpetRoll, {
        x: at.x + side * (reach + (isOpen ? 2 : 6)),
        y: at.y + lift(side) + (isOpen ? 0 : 4),
        angle: isOpen ? 0 : facing * old * 0.7,
        wide: isOpen ? side : 1.1 - old * 0.05,
        high: isOpen ? 1 : 1.1 - old * 0.05,
        alpha: fade,
      })
    }
  }

  /** It is pressed flat, springs back, and slips off in the end. */
  const lands: Show = ({ foe: id, age }, at, { run, alpha }) => {
    const foe = foeWith(run, id)
    if (!foe) return
    const old = age + alpha
    const spring = Math.exp(-old * 0.16) * Math.cos(old * 0.62)
    const gone = clamp01((old - MAT_LIES + 12) / 12)
    const size = Math.max(0.8, Math.min(1.6, foe.width / 84))
    crowd.put(matEdge, {
      x: at.x + gone * 26,
      y: at.y - 4 + spring * 13 + gone * 18,
      angle: gone * 0.6 + Math.sin(old * 0.4) * 0.05,
      wide: size * (1 + 0.22 * spring),
      high: size * (1 - 0.4 * spring),
      alpha: 1 - gone,
    })
  }

  /** It is there for as long as one word takes. */
  const answers: Show = ({ age, facing }, at, { alpha }) => {
    const old = age + alpha
    const comes = clamp01(old / 5)
    const goes = clamp01((old - MIRROR_LASTS + 9) / 9)
    const size = 0.86 * (comes + 0.28 * Math.sin(comes * Math.PI)) + goes * 0.2
    crowd.put(answeringMirror.emblem, {
      x: at.x + facing * MIRROR_AHEAD,
      y: at.y - 20 - goes * 14,
      angle: facing * (0.24 * (1 - comes) + 0.1),
      wide: size,
      high: size,
      alpha: 1 - goes,
    })
  }

  const hangs: Show = ({ age }, at, { run, alpha }) => {
    const left = run.finds.tallies.skyNail ?? 0
    if (left === 0) return
    const old = age + alpha
    const part = clamp01(left / NAIL_HOLDS)
    const size = clamp01(old / 4) * (0.62 + 0.14 * part ** 4)
    const nail = { x: at.x, y: at.y - NAIL_OVER }
    const fade = clamp01(left / 7)
    for (const side of [-1, 1]) {
      const to = { x: at.x + side * 20, y: at.y - 34 }
      for (const [width, color] of [
        [8, INK],
        [3.4, "#ffc85a"],
      ] as const) {
        cords
          .moveTo(nail.x, nail.y)
          .lineTo(to.x, to.y)
          .stroke({ color, width, alpha: fade })
      }
    }
    crowd.put(nailInSky, {
      ...nail,
      wide: size,
      high: size,
      angle: 0.05 * Math.sin(old * 0.5) * part,
      alpha: fade,
    })
  }

  const shows: Partial<Record<FindName, Show>> = {
    flightyCarpet: lies,
    welcomeMat: lands,
    answeringMirror: answers,
    skyNail: hangs,
  }

  return {
    view: new Container({ children: [cords, crowd.view] }),
    draw(run: Run, alpha: number) {
      cords.clear()
      const moment = { run, alpha, now: run.step + alpha }
      for (const thing of run.finds.things) {
        shows[thing.find]?.(thing, placeOf(thing, alpha), moment)
      }
      crowd.finish()
    },
  }
}
