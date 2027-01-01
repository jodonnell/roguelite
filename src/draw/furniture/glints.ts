import { Container, Graphics } from "pixi.js"
import type { Comfort } from "@/src/session/comfort"
import type { Box } from "@/src/sim/body"
import type { Piece } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { askedOf } from "@/src/sim/stepFurniture"

/*
 * Now and then a glint runs over the part of a piece of furniture that is to be
 * struck, as light does over what is worn from being touched. It is pale, small and
 * without a sound, so that nobody takes it for the wind-up of a foe.
 */

/** So long it is between two of them, for one who is far away. */
const APART = 330
/** For one who is as near as this, the time goes so much faster. */
const NEAR = 6 * CELL
const FASTER_NEAR = 3
/** One who has struck it knows by now. */
const SLOWER_KNOWN = 0.3
const RUNS_STEPS = 34
/** It crosses no more of a long rope than this, there where the hero is. */
const LONGEST = 3.2 * CELL
/** What is left of it while there are foes about. */
const AMONG_FOES = 0.55
/** The stars behind the first one: how far behind, and how large. */
const TRAIL = [
  { behind: 0, size: 1 },
  { behind: 0.1, size: 0.52 },
  { behind: 0.19, size: 0.3 },
] as const
const STAR = 36

const star = (reach: number) => {
  const waist = reach * 0.17
  const points = Array.from({ length: 8 }, (_, i) => {
    const turn = (i * Math.PI) / 4
    const far = i % 2 ? waist : i % 4 ? reach * 0.62 : reach
    return [Math.sin(turn) * far, -Math.cos(turn) * far]
  }).flat()
  const drawn = new Graphics()
  // Pixi draws it with all else only if it is told to.
  drawn.context.batchMode = "batch"
  return drawn
    .circle(0, 0, reach * 0.44)
    .fill({ color: "#bfe4ff", alpha: 0.2 })
    .poly(points)
    .stroke({ color: "#1a1236", width: 5, alpha: 0.6, join: "round" })
    .poly(points)
    .fill("#fffdf0")
}

type Glint = {
  view: Container
  /** Counts up to `APART`, and then it runs. */
  waited: number
  /** The step of its run, or -1. */
  running: number
  /** Which of the parts it runs over. */
  turn: number
  isKnown: boolean
}

export type Glints = Readonly<{
  view: Container
  enter: (pieces: readonly Piece[]) => void
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

/** From where to where it runs: along the longer side. What is wide is crossed a little askew. */
const wayOver = (part: Box, hero: Run["hero"]) => {
  const near = (from: number, to: number, at: number) => {
    const half = Math.min(to - from, LONGEST) / 2
    const middle = Math.max(from + half, Math.min(to - half, at))
    return [middle - half, middle + half]
  }
  const [left, right] = near(part.left, part.right, hero.x)
  const [top, bottom] = near(part.top, part.bottom, hero.y - hero.height / 2)
  const [wide, high] = [right - left, bottom - top]
  const [x, y] = [(left + right) / 2, (top + bottom) / 2]
  const isWide = wide >= high
  const [out, down] = isWide
    ? [wide * 0.42, Math.min(high * 0.24, wide * 0.3)]
    : [0, high * 0.42]
  return {
    from: { x: x - out, y: y + (isWide ? down : -down) },
    to: { x: x + out, y: y + (isWide ? -down : down) },
  }
}

export const createGlints = (comfort: Pick<Comfort, "flashes">): Glints => {
  const view = new Container()
  let glints = new Map<number, Glint>()

  const start = (glint: Glint) => {
    glint.waited = 0
    glint.running = 0
    glint.turn += 1
  }

  return {
    view,
    enter(pieces) {
      for (const child of view.removeChildren()) child.destroy(true)
      glints = new Map(
        pieces.map(({ id }, i) => {
          const stars = TRAIL.map(({ size }) => star(STAR * size))
          const one = new Container({ children: stars, visible: false })
          view.addChild(one)
          // They don't all run at once.
          const waited = APART * (0.75 - ((i * 0.37) % 0.6))
          return [
            id,
            { view: one, waited, running: -1, turn: i, isKnown: false },
          ]
        }),
      )
    },
    step(run) {
      const { hero } = run
      for (const event of run.events) {
        if (event.type !== "knock") continue
        const glint = glints.get(event.id)
        if (!glint) continue
        if (event.isHit) glint.isKnown = true
        else start(glint)
      }
      for (const piece of run.rooms[run.at].pieces) {
        const glint = glints.get(piece.id)
        if (!glint) continue
        const parts = askedOf(piece, run)
        if (parts.length === 0) {
          glint.running = -1
          glint.waited = 0
          continue
        }
        if (glint.running >= 0) {
          glint.running += 1
          if (glint.running > RUNS_STEPS) glint.running = -1
          continue
        }
        const isNear = parts.some(
          ({ left, right, top, bottom }) =>
            hero.x > left - NEAR &&
            hero.x < right + NEAR &&
            hero.y > top - NEAR &&
            hero.y < bottom + NEAR,
        )
        glint.waited +=
          (isNear ? FASTER_NEAR : 1) * (glint.isKnown ? SLOWER_KNOWN : 1)
        if (glint.waited >= APART) start(glint)
      }
    },
    draw(run, alpha) {
      const { foes, pieces } = run.rooms[run.at]
      for (const piece of pieces) {
        const glint = glints.get(piece.id)
        if (!glint) continue
        const parts = askedOf(piece, run)
        const isSeen = glint.running >= 0 && parts.length > 0
        glint.view.visible = isSeen
        if (!isSeen) continue
        const part = parts[glint.turn % parts.length]
        const { from, to } = wayOver(part, run.hero)
        glint.view.alpha =
          (foes.length > 0 ? AMONG_FOES : 1) * (0.4 + 0.6 * comfort.flashes)
        glint.view.children.forEach((one, i) => {
          const age = (glint.running + alpha) / RUNS_STEPS - TRAIL[i].behind
          const along = Math.max(0, Math.min(1, age / 0.8))
          one.position.set(
            from.x + (to.x - from.x) * along,
            from.y + (to.y - from.y) * along,
          )
          one.rotation = along * 0.5
          one.scale.set(Math.sin(Math.PI * along))
        })
      }
    },
  }
}
