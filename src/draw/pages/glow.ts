import { createAir } from "@/src/draw/glass/air"
import { MOST_PANES } from "@/src/draw/glass/sheet"
import type { PaintedPlate } from "./paintPlate"

/*
 * How lit the panes of a page are. Panes are lit in groups, and light runs
 * through a group from pane to pane.
 */

type Way = Readonly<{
  /** From where it runs. Without it, all of the group changes at once. */
  from?: Readonly<{ x: number; y: number }>
  /** How many pixels it runs in a second. */
  speed?: number
  /** How strongly the panes flash as they change: 1 is a glare. */
  flash?: number
}>

export type Glow = Readonly<{
  /** Four bytes for each pane: how lit, its flash, its light when unlit, chance. */
  panes: Uint8Array<ArrayBuffer>
  air: Uint8Array<ArrayBuffer>
  /** Brings a group to this light, from 0 to 1. */
  turn: (group: string, level: number, way?: Way) => void
  /** Panes flash, and are then as lit as before. */
  flash: (group: string, way?: Way) => void
  /** All goes out at once. */
  darken: () => void
  /** Goes on by this many seconds. Tells whether anything has changed. */
  step: (seconds: number) => boolean
}>

const SPEED = 1100
/** How long a pane takes to change, and its flash to go. */
const CATCH_SECONDS = 0.22
const FLASH_SECONDS = 0.65
/** A pane changes up to this much later than its place says. */
const MOST_DELAY = 0.12

const smooth = (value: number) => {
  const part = Math.max(0, Math.min(1, value))
  return part * part * (3 - 2 * part)
}

export const createGlow = (plate: PaintedPlate): Glow => {
  const { count, paneX, paneY, unlit, chance, groups, groupOf } = plate
  const panes = new Uint8Array(MOST_PANES * 4)
  const air = createAir(plate)
  const was = new Float32Array(count)
  const to = new Float32Array(count)
  const start = new Float64Array(count).fill(-Infinity)
  const flashStart = new Float64Array(count).fill(-Infinity)
  const flashOf = new Float32Array(count)
  const wanted = new Map<string, number>()
  let now = 0
  let changesUntil = 0
  let isNew = true

  for (let pane = 0; pane < count; pane += 1) {
    panes[pane * 4 + 2] = unlit[pane] * 255
    panes[pane * 4 + 3] = chance[pane] * 255
  }
  const levelOf = (pane: number) =>
    was[pane] +
    (to[pane] - was[pane]) * smooth((now - start[pane]) / CATCH_SECONDS)

  const forEach = (
    group: string,
    { from, speed = SPEED }: Way,
    found: (pane: number, start: number) => void,
  ) => {
    const number = groups.indexOf(group)
    if (number < 0) return
    for (let pane = 1; pane < count; pane += 1) {
      if (groupOf[pane] !== number) continue
      const far = from
        ? Math.hypot(paneX[pane] - from.x, paneY[pane] - from.y) / speed +
          chance[pane] * MOST_DELAY
        : 0
      changesUntil = Math.max(changesUntil, now + far + FLASH_SECONDS)
      found(pane, now + far)
    }
  }
  const flash: Glow["flash"] = (group, way = {}) =>
    forEach(group, way, (pane, at) => {
      flashStart[pane] = at
      flashOf[pane] = way.flash ?? 1
    })

  return {
    panes,
    air: air.map,
    flash,
    turn(group, level, way = {}) {
      if ((wanted.get(group) ?? 0) === level) return
      wanted.set(group, level)
      forEach(group, way, (pane, at) => {
        was[pane] = levelOf(pane)
        to[pane] = level
        start[pane] = at
      })
      if (way.flash) flash(group, way)
    },
    darken() {
      wanted.clear()
      for (const list of [was, to]) list.fill(0)
      flashStart.fill(-Infinity)
      changesUntil = now
    },
    step(seconds) {
      const isDone = now > changesUntil && !isNew
      now += seconds
      if (isDone) return false
      isNew = false
      for (let pane = 0; pane < count; pane += 1) {
        panes[pane * 4] = levelOf(pane) * 255
        const age = (now - flashStart[pane]) / FLASH_SECONDS
        const bright = age > 0 ? smooth(age * 8) * (1 - smooth(age)) : 0
        panes[pane * 4 + 1] = bright * flashOf[pane] * 255
      }
      air.light(panes)
      return true
    },
  }
}
