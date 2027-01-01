import { Particle, ParticleContainer, type PointData } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { clamp01, mix } from "../between"
import { type MarkName, markSheet } from "./paint"

/*
 * The marks that are to be seen now. They go on while a hit stops the game, as that is
 * when they are seen, and are gone as the foe flies off.
 */

type Shown = Readonly<{
  name: MarkName
  /** Whom it is on: it goes with this foe, and a newer one takes its place. */
  foe: number
  direction: number
  /** It comes from above. */
  isDown?: boolean
  color: string
  size: number
  /** For how many steps the hit stops everything. */
  freeze: number
}>

type One = Shown & {
  particle: Particle
  /** Where the foe is or was, and how far off that it is. */
  on: PointData
  off: PointData
  age: number
  turn: number
}

type Marks = Readonly<{
  view: ParticleContainer
  show: (at: PointData, how: Shown, foe?: Foe) => void
  step: () => void
  draw: (foes: readonly Foe[], alpha: number) => void
  clear: () => void
}>

/** It is gone so soon after all goes on. */
const LEAVES_AFTER = 3
const FADE_STEPS = 5
/** More than this at once are a heap. */
const MOST = 5
const TILT = 0.16

/** Whoever is hit is white at first, and a pale mark would be lost on it. */
const LEAST_COLOR = 0.68
/** Pink turns red so, and red is danger. */
const LEAST_PINK = 0.48
const strong = (color: string): number => {
  const all = parseInt(color.slice(1), 16)
  const parts = [all >> 16, (all >> 8) & 255, all & 255]
  const most = Math.max(...parts)
  const has = (most - Math.min(...parts)) / most
  const isPink = parts[0] === most && parts[2] >= parts[1]
  const wanted = isPink ? LEAST_PINK : LEAST_COLOR
  const by = has > 0 ? Math.max(1, wanted / has) : 1
  const [red, green, blue] = parts.map((part) =>
    Math.round(most - (most - part) * by),
  )
  return (red << 16) | (green << 8) | blue
}

export const createMarks = (): Marks => {
  const sheet = markSheet()
  // One that can't be seen is always there, so the card is ready for them.
  const unseen = new Particle({ texture: sheet.chip, alpha: 0 })
  const view = new ParticleContainer({
    texture: sheet.chip,
    particles: [unseen],
    dynamicProperties: {
      vertex: true,
      position: true,
      rotation: true,
      uvs: true,
      color: true,
    },
  })
  let marks: One[] = []

  const keep = (isKept: (one: One) => boolean) => {
    const kept = marks.filter(isKept)
    if (kept.length === marks.length) return
    marks = kept
    const all = view.particleChildren
    all.length = 0
    all.push(unseen, ...marks.map(({ particle }) => particle))
  }
  const lifeOf = ({ freeze }: One) => freeze + LEAVES_AFTER + FADE_STEPS

  return {
    view,
    show(at, how, foe) {
      keep((one) => one.foe !== how.foe)
      if (marks.length >= MOST) keep((one) => one !== marks[0])
      const particle = new Particle({
        texture: sheet[how.name],
        anchorX: 0.5,
        anchorY: 0.5,
        tint: strong(how.color),
        // It isn't seen until it is drawn in its place.
        alpha: 0,
      })
      view.particleChildren.push(particle)
      const on = { x: foe?.x ?? at.x, y: foe?.y ?? at.y }
      const turn = (Math.random() * 2 - 1) * TILT
      const off = { x: at.x - on.x, y: at.y - on.y }
      marks.push({ ...how, particle, on, off, turn, age: 0 })
    },
    step() {
      for (const one of marks) one.age += 1
      keep((one) => one.age <= lifeOf(one))
    },
    draw(foes, alpha) {
      for (const one of marks) {
        const { particle, freeze, size, direction, off, isDown } = one
        const foe = foes.find(({ id }) => id === one.foe)
        // Who falls by a later blow leaves it where it was.
        if (foe) {
          one.on = {
            x: mix(foe.wasX, foe.x, alpha),
            y: mix(foe.wasY, foe.y, alpha),
          }
        }
        const age = one.age + alpha
        const left = 1 - clamp01((age - freeze - LEAVES_AFTER) / FADE_STEPS)
        // Too large at once, and then as it stays.
        const big = size * (1 + 0.3 * (1 - clamp01((age - 1) / 3)))
        particle.x = one.on.x + off.x
        particle.y = one.on.y + off.y
        particle.rotation = one.turn + (isDown ? Math.PI / 2 : 0)
        particle.scaleX = big * (isDown ? 1 : direction)
        particle.scaleY = big * (0.35 + 0.65 * left)
        particle.alpha = Math.min(1, left * 1.6)
      }
    },
    clear() {
      keep(() => false)
    },
  }
}
