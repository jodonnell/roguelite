import { cloudAt, noise, scatter } from "./noise"
import type { Panes } from "./sheet"

/*
 * Lays the lead between the panes, and the light in them. The room is shown
 * from two maps, four bytes to a pixel:
 *
 *   glass   the color once it is lit, and how much of the pixel is glass
 *   detail  which way glass and lead slope, right and down, and the number of
 *           the pane in 14 bits
 *
 * A sheet with holes has two things in the last byte of its glass. Up to the
 * middle it is lead, and that much of it is there. From there on it is all there,
 * and that much is glass. It works as the edge of a hole is always lead.
 */
export type Maps = Readonly<{
  glass: Uint8Array<ArrayBuffer>
  detail: Uint8Array<ArrayBuffer>
}>

const clamp = (value: number, from = 0, to = 1) =>
  Math.max(from, Math.min(to, value))
const mix = (from: number, to: number, part: number) =>
  from + (to - from) * part

/** How film takes light: it never burns out. */
const TONE_STEPS = 2048
const MOST_LIGHT = 6
const tones = Float32Array.from(
  { length: TONE_STEPS + 1 },
  (_, i) => 1 - Math.exp(-(i / TONE_STEPS) * MOST_LIGHT * 1.42),
)
const toneOf = (light: number) =>
  tones[Math.min(TONE_STEPS, (light * TONE_STEPS) / MOST_LIGHT) | 0]

const LEAD = [0.95, 0.86, 1.25] as const
const SATURATION = 1.4

/** For each pixel, the nearest place on the line between two panes. */
const findLead = (
  { ids, width, list }: Panes,
  fine: number,
  across: number,
  down: number,
  density: number,
) => {
  const lineX = new Float32Array(across * down)
  const lineY = new Float32Array(across * down)
  const half = new Float32Array(across * down).fill(-1)
  const last = width - 1

  const widthBetween = (a: number, b: number) => {
    const one = list[a]
    const other = list[b]
    if (one.shape === other.shape) return one.inner
    return one.shape > other.shape ? one.lead : other.lead
  }
  // The middle of all places in a pixel where one pane becomes another.
  for (let y = 0; y < down; y += 1) {
    for (let x = 0; x < across; x += 1) {
      let count = 0
      let sumX = 0
      let sumY = 0
      let wide = 0
      for (let v = 0; v < fine; v += 1) {
        const row = y * fine + v
        for (let u = 0; u < fine; u += 1) {
          const column = x * fine + u
          const i = row * width + column
          const id = ids[i]
          if (column < last && ids[i + 1] !== id) {
            sumX += column + 1
            sumY += row + 0.5
            wide = Math.max(wide, widthBetween(id, ids[i + 1]))
            count += 1
          }
          if (i + width < ids.length && ids[i + width] !== id) {
            sumX += column + 0.5
            sumY += row + 1
            wide = Math.max(wide, widthBetween(id, ids[i + width]))
            count += 1
          }
        }
      }
      if (count === 0) continue
      const i = y * across + x
      lineX[i] = sumX / count / fine
      lineY[i] = sumY / count / fine
      half[i] = (wide * density) / 2
    }
  }

  // Each pixel hears of the nearest one from those next to it, there and back.
  const far = new Float32Array(across * down).fill(1e6)
  for (let i = 0; i < far.length; i += 1) {
    if (half[i] < 0) continue
    const x = (i % across) + 0.5
    const y = Math.floor(i / across) + 0.5
    far[i] = Math.hypot(lineX[i] - x, lineY[i] - y) - half[i]
  }
  const hear = (i: number, x: number, y: number, from: number) => {
    if (half[from] < 0) return
    const right = lineX[from] - x
    const below = lineY[from] - y
    const now = Math.sqrt(right * right + below * below) - half[from]
    if (now >= far[i]) return
    far[i] = now
    lineX[i] = lineX[from]
    lineY[i] = lineY[from]
    half[i] = half[from]
  }
  for (let y = 1; y < down; y += 1) {
    for (let x = 1; x < across - 1; x += 1) {
      const i = y * across + x
      hear(i, x + 0.5, y + 0.5, i - 1)
      hear(i, x + 0.5, y + 0.5, i - across - 1)
      hear(i, x + 0.5, y + 0.5, i - across)
      hear(i, x + 0.5, y + 0.5, i - across + 1)
    }
  }
  for (let y = down - 2; y >= 0; y -= 1) {
    for (let x = across - 2; x > 0; x -= 1) {
      const i = y * across + x
      hear(i, x + 0.5, y + 0.5, i + 1)
      hear(i, x + 0.5, y + 0.5, i + across + 1)
      hear(i, x + 0.5, y + 0.5, i + across)
      hear(i, x + 0.5, y + 0.5, i + across - 1)
    }
  }
  return { lineX, lineY, half, far }
}

/** Evens out a map, or the edges of lead would glint in steps. */
const soften = (map: Float32Array, across: number, passes: number) => {
  for (let pass = 0; pass < passes; pass += 1) {
    for (const step of [1, across]) {
      let before = map[0]
      for (let i = step; i < map.length - step; i += 1) {
        // Down, what was there a row ago is gone: half a pixel off isn't seen.
        const above = step === 1 ? before : map[i - step]
        before = map[i]
        map[i] = above * 0.25 + map[i] * 0.5 + map[i + step] * 0.25
      }
    }
  }
}

/** Where the sheet is that was cut, and how many pixels go to one of its own. */
type Frame = Readonly<{ x: number; y: number; density: number }>
const WHOLE: Frame = { x: 0, y: 0, density: 1 }

/** Whether what is behind can be seen through any of it is told by `hasHoles`. */
export const shade = (
  panes: Panes,
  fine: number,
  frame = WHOLE,
  hasHoles = false,
): Maps => {
  const { ids, width, list } = panes
  const across = width / fine
  const down = panes.height / fine
  const { lineX, lineY, half, far } = findLead(
    panes,
    fine,
    across,
    down,
    frame.density,
  )
  const { low, middle, fine: grain } = noise()
  const glass = new Uint8Array(across * down * 4)
  const detail = new Uint8Array(across * down * 4)
  // The streaks of each pane run its own way.
  const streaks = list.map((_, id) => {
    const angle = scatter(id, 3) * Math.PI
    return {
      right: Math.cos(angle),
      down: Math.sin(angle),
      x: scatter(id, 4) * 500 + 8192,
      y: scatter(id, 5) * 500 + 8192,
    }
  })
  const slopeX = new Float32Array(across * down)
  const slopeY = new Float32Array(across * down)
  const color = [0, 0, 0]
  const unit = 1 / frame.density

  for (let y = 0; y < down; y += 1) {
    for (let x = 0; x < across; x += 1) {
      const i = y * across + x
      const id = ids[(y * width + x) * fine]
      const pane = list[id]
      // Far from its edge, a hole is nothing at all.
      if (hasHoles && pane.isHole && far[i] > 2) continue
      const streak = streaks[id]
      const atX = frame.x + x * unit
      const atY = frame.y + y * unit
      const toX = x + 0.5 - lineX[i]
      const toY = y + 0.5 - lineY[i]
      const length = Math.hypot(toX, toY) || 1
      const out = far[i] * unit

      const along = atX * streak.right + atY * streak.down
      const aside = atY * streak.right - atX * streak.down
      const streaked = cloudAt(
        middle,
        along * 0.35 + streak.x,
        aside * 1.5 + streak.y,
      )
      const cloudy = cloudAt(low, atX * 1.1 + streak.x, atY * 1.1 + streak.y)
      const grainy = cloudAt(grain, atX + streak.x, atY + streak.y)
      const { even } = pane
      let uneven =
        1 +
        (streaked - 0.5) * mix(1.1, 0.25, even) +
        (cloudy - 0.5) * mix(1.3, 0.5, even) +
        (grainy - 0.5) * mix(0.3, 0.12, even)
      // Small bubbles.
      if (even === 0 && grainy > 0.7) uneven += (grainy - 0.7) * 1.4

      // It is darker near the lead, with a bright bevel right at it.
      const edge = mix(0.55, 1, clamp(out / mix(15, 7, even)))
      const isBevel = out > 0 && out < 1.8
      const bevel = isBevel
        ? 0.35 * (0.5 - (0.5 * (toX + toY)) / (Math.abs(toX) + Math.abs(toY)))
        : 0
      const light = pane.light * (uneven * edge + bevel)
      const clear = clamp(far[i] + 0.5)
      const wide = half[i] > 0 ? half[i] : 1
      const shine = Math.max(0, -(toX * 0.6 + toY * 0.8) / wide)
      const lead = 0.05 + 0.13 * Math.min(1, shine) ** 2
      const hot = Math.max(0, light - 0.85) * 0.5

      for (let part = 0; part < 3; part += 1) {
        const tint = pane.color[part]
        const lit = tint * light + hot * (0.12 + tint * 0.8)
        color[part] = toneOf(lead * LEAD[part] * (1 - clear) + lit * clear)
      }
      const grey = color[0] * 0.3 + color[1] * 0.55 + color[2] * 0.15
      const to = i * 4
      for (let part = 0; part < 3; part += 1) {
        const vivid = grey + (color[part] - grey) * SATURATION
        glass[to + part] = 255 * clamp(vivid)
      }
      glass[to + 3] = !hasHoles
        ? 255 * clear
        : pane.isHole
          ? 127 * (1 - clear)
          : 128 + 127 * clear

      const isLead = out < 0
      const slope = isLead
        ? Math.min(1, length / wide)
        : -clamp(1 - out / 7) * 0.6
      slopeX[i] = (toX / length) * slope + (streaked - 0.5) * 1.1
      slopeY[i] = (toY / length) * slope + (cloudy - 0.5) * 1.1
      detail[to + 2] = id & 255
      detail[to + 3] = id >> 8
    }
  }
  for (const map of [slopeX, slopeY]) soften(map, across, 2)
  for (let i = 0; i < slopeX.length; i += 1) {
    detail[i * 4] = 127.5 + 127.5 * clamp(slopeX[i], -1)
    detail[i * 4 + 1] = 127.5 + 127.5 * clamp(slopeY[i], -1)
  }
  return { glass, detail }
}
