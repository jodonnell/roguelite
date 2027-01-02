import { Graphics, type PointData } from "pixi.js"
import { INK } from "../../look"

/*
 * Sound in the shape of the bell that it comes from: a ring of panes that flies
 * outward from it, and thins out as it goes.
 */

type Wave = PointData & {
  reach: number
  colors: readonly string[]
  /** How much of it there is: 1 for the first of a peal, and less for its echoes. */
  thick: number
  /** Below 0 it has yet to start. */
  age: number
  life: number
  /** The bell is open below, where it stands. */
  floor: number
}

type BellWaves = Readonly<{
  view: Graphics
  /** A peal of this many waves, one after the other. */
  peal: (
    at: PointData,
    reach: number,
    count: number,
    colors: readonly string[],
    floor?: number,
  ) => void
  step: () => void
  draw: (alpha: number) => void
  clear: () => void
}>

const LIFE = 20
/** Between the waves of a peal. */
const APART = 4
const PANE_LENGTH = 74
const LEAST_PANES = 14
const MOST_PANES = 44

/** How far the outline of a bell is from its middle, this way: about 1. */
const outline = (turn: number): PointData => {
  const [x, y] = [Math.cos(turn), Math.sin(turn)]
  // Narrow shoulders at the top, and a wide rim that is nearly flat below.
  const rim = y > 0 ? 1 + 0.14 * Math.sin(Math.min(1, y * 1.5) * Math.PI) : 1
  const shoulder = y < 0 ? 1 - 0.13 * Math.sin(-y * Math.PI) : 1
  return { x: x * rim * shoulder, y: y > 0.62 ? 0.62 + (y - 0.62) * 0.5 : y }
}

export const createBellWaves = (): BellWaves => {
  const view = new Graphics()
  let waves: Wave[] = []

  const drawWave = (wave: Wave, alpha: number) => {
    const { reach, colors, thick, age, life } = wave
    const part = Math.min(1, (age + alpha) / life)
    if (part <= 0) return
    const far = reach * (0.16 + 0.84 * (1 - (1 - part) ** 2.6))
    const wide = (0.13 * Math.min(reach, 420) + 6) * thick * (1 - part) ** 0.9
    if (wide < 1) return
    const count = Math.max(
      LEAST_PANES,
      Math.min(MOST_PANES, Math.round((far * Math.PI * 2) / PANE_LENGTH)),
    )
    // Bright where it is struck, and quiet by the time that it is everywhere.
    const shown = 1 - 0.65 * part
    // The panes come apart as they fly.
    const share = 1 - part * 0.5
    const at = (turn: number, distance: number) => {
      const { x, y } = outline(turn)
      return [
        wave.x + x * distance,
        Math.min(wave.floor + 4, wave.y + y * distance),
      ]
    }
    for (let i = 0; i < count; i += 1) {
      const from = ((i + 0.5 - share / 2) / count) * Math.PI * 2 - Math.PI / 2
      const over = (share / count) * Math.PI * 2
      const turns = [0, 0.5, 1].map((bend) => from + over * bend)
      if (at(turns[1], far - wide / 2)[1] > wave.floor) continue
      const points = [
        ...turns.flatMap((turn) => at(turn, far)),
        ...turns.toReversed().flatMap((turn) => at(turn, far - wide)),
      ]
      view
        .poly(points)
        .fill({ color: colors[i % colors.length], alpha: shown })
        .stroke({
          color: INK,
          alpha: shown,
          width: Math.min(3.5, 1 + wide * 0.16),
          join: "bevel",
        })
    }
  }

  return {
    view,
    peal({ x, y }, reach, count, colors, floor = Infinity) {
      for (let i = 0; i < count; i += 1) {
        waves.push({
          x,
          y,
          reach: reach * (1 - i * 0.16),
          colors,
          floor,
          thick: 1 - i * 0.28,
          age: 1 - i * APART,
          life: LIFE + reach / 120,
        })
      }
    },
    step() {
      for (const wave of waves) wave.age += 1
      waves = waves.filter(({ age, life }) => age < life)
    },
    draw(alpha) {
      view.clear()
      for (const wave of waves) drawWave(wave, alpha)
    },
    clear() {
      waves = []
      view.clear()
    },
  }
}
