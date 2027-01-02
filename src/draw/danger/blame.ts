import { Graphics } from "pixi.js"
import { type Box, boxOf, middleOf } from "@/src/sim/body"
import type { GameEvent } from "@/src/sim/events"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { trapKind } from "@/src/sim/stepTraps"
import type { Corner } from "../hud/clear"
import { STAGE_HEIGHT, STAGE_WIDTH } from "../size"
import { EDGE, EMBER, RING } from "./hot"

/*
 * Why the hero was hit. For half a second all else goes dark, but who did it, or what,
 * and the hero, and a splinter of light goes from one to the other. No rule knows of it.
 */

/** So long after a hit one sees what did it: a little more than half a second. */
export const SHOWN_STEPS = 36
/** It goes over so many steps at the end. */
const FADES = 10
const DARK = 0.5
const NIGHT = "#07030f"
/** The splinter is there after so many steps. */
const COMES = 2
const THICK = 25
/** It is never shorter than this, or nobody would see it. */
const SHORTEST = 120
/** So far the light goes around what stands in the room itself. */
const ROUND = 16

type Hurt = Extract<GameEvent, { type: "heroHurt" }>
type Place = Readonly<{ x: number; y: number }>
/** What did it: where it is, and the part of the room that stays lit for it. */
type Cause = Readonly<{ at: () => Place; lit?: Box }>

const middleOfBox = ({ left, right, top, bottom }: Box): Place => ({
  x: (left + right) / 2,
  y: (top + bottom) / 2,
})

/** The one of these boxes that is nearest to the hero. */
const nearest = ({ hero }: Run, boxes: readonly Box[]): Box | undefined => {
  const me = middleOf(hero)
  const far = ({ left, right, top, bottom }: Box) =>
    Math.hypot(
      Math.max(0, left - me.x, me.x - right),
      Math.max(0, top - me.y, me.y - bottom),
    )
  return boxes.toSorted((a, b) => far(a) - far(b))[0]
}

const litAt = (box: Box | undefined): Cause | null =>
  box ? { at: () => middleOfBox(box), lit: box } : null

const PIECE_WIDE = 50
const PIECE_HIGH = 90

/** Who or what it was, if it can be shown. */
export const causeOf = (
  run: Run,
  { foe: id, by, shot: look }: Hurt,
  shot: Shot | null,
): Cause | null => {
  const room = run.rooms[run.at]
  if (look && shot) return { at: () => middleOf(shot) }
  const foe = room.foes.find((one) => one.id === id)
  // Also at point blank, where what it threw was never shown.
  if (foe) return { at: () => middleOf(foe) }
  if (by?.type === "trap") {
    const boxes = room.traps
      .filter(({ kind }) => kind === by.kind)
      .flatMap((trap) => trapKind(trap.kind).harms(trap))
    return litAt(nearest(run, boxes))
  }
  if (by?.type === "piece") {
    const boxes = room.pieces
      .filter(({ kind }) => kind === by.kind)
      .map(({ x, y }) => ({
        left: x - PIECE_WIDE,
        right: x + PIECE_WIDE,
        top: y - PIECE_HIGH,
        bottom: y,
      }))
    return litAt(nearest(run, boxes))
  }
  if (by?.type === "spikes") {
    const { left, right, bottom } = boxOf(run.hero)
    return litAt({
      left: left - 40,
      right: right + 40,
      top: bottom - 20,
      bottom: bottom + 24,
    })
  }
  return null
}

export const createBlame = () => {
  /** Under those who did it, and under the hero. */
  const dark = new Graphics()
  /** Over all of it. */
  const sign = new Graphics()
  let told: { cause: Cause; steps: number } | null = null

  const drawDark = (seen: Corner, lit?: Box) => {
    const [wide, high] = [STAGE_WIDTH / seen.scale, STAGE_HEIGHT / seen.scale]
    // The picture shakes, and nothing bright may show at its edge.
    const over = 80
    dark.clear()
    dark
      .rect(seen.x - over, seen.y - over, wide + 2 * over, high + 2 * over)
      .fill(NIGHT)
    if (!lit) return
    const { left, right, top, bottom } = lit
    dark
      .roundRect(
        left - ROUND,
        top - ROUND,
        right - left + 2 * ROUND,
        bottom - top + 2 * ROUND,
        ROUND,
      )
      .cut()
  }

  const drawSign = (from: Place, to: Place, part: number, lit?: Box) => {
    sign.clear()
    if (lit) {
      const { left, right, top, bottom } = lit
      for (const [color, width] of [
        [EMBER, 18],
        [EDGE, 14],
        [RING, 7],
      ] as const)
        sign
          .roundRect(
            left - ROUND,
            top - ROUND,
            right - left + 2 * ROUND,
            bottom - top + 2 * ROUND,
            ROUND,
          )
          .stroke({ color, width })
    }
    const apart = Math.hypot(to.x - from.x, to.y - from.y)
    const way =
      apart > 1
        ? { x: (to.x - from.x) / apart, y: (to.y - from.y) / apart }
        : { x: 0, y: -1 }
    const long = Math.max(SHORTEST, apart)
    const root = { x: to.x - way.x * long, y: to.y - way.y * long }
    /** A place so far along it, and so far to its side. */
    const at = (along: number, aside: number) => [
      root.x + way.x * long * along * part - way.y * aside,
      root.y + way.y * long * along * part + way.x * aside,
    ]
    // Broad where it comes from, and its point is on the hero.
    for (const [color, out] of [
      [EMBER, 1.1],
      [EDGE, 0.92],
      [RING, 0.66],
      [EMBER, 0.36],
    ] as const) {
      const thick = THICK * out
      sign
        .poly([
          ...at(0.02 + (1 - out) * 0.06, 0),
          ...at(0.2, -thick),
          ...at(0.5, -thick * 0.45),
          ...at(1 - (1 - out) * 0.12, 0),
          ...at(0.5, thick * 0.45),
          ...at(0.2, thick),
        ])
        .fill(color)
    }
  }

  return {
    dark,
    sign,
    /** Who did it is before all else for so long: see `foes.ts`. */
    step(run: Run, findShot: (hurt: Hurt) => Shot | null) {
      if (told) told.steps += 1
      if (told && told.steps > SHOWN_STEPS) told = null
      const hurt = run.events.findLast(({ type }) => type === "heroHurt")
      if (hurt?.type !== "heroHurt" || hurt.damage === 0) return
      const cause = causeOf(run, hurt, findShot(hurt))
      told = cause && { cause, steps: 0 }
    },
    draw(run: Run, alpha: number, seen: Corner) {
      const isShown = told !== null
      dark.visible = isShown
      sign.visible = isShown
      if (!told || !isShown) return
      const { cause, steps } = told
      const left = Math.min(1, (SHOWN_STEPS - steps - alpha) / FADES)
      dark.alpha = DARK * Math.max(0, left)
      sign.alpha = Math.max(0, left)
      drawDark(seen, cause.lit)
      const part = Math.min(1, (steps + 1) / COMES)
      drawSign(cause.at(), middleOf(run.hero), part, cause.lit)
    },
  }
}
