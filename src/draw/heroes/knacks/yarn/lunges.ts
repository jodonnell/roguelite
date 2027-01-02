import type { Graphics, PointData } from "pixi.js"
import { INK } from "../../../look"

/** A blade of light along a lunge, that thins out from its hilt. */
type Lunge = Readonly<{
  from: PointData
  to: PointData
  colors: readonly string[]
}> & { age: number; wide: number }

const LIFE = 11
const PANES = 6
/** Of several at once only the last is wide. The others get this slim, or they hide whoever they hit. */
const SLIM = 8

const drawLunge = (g: Graphics, lunge: Lunge, alpha: number) => {
  const { from, to, colors } = lunge
  const age = Math.max(0, lunge.age + alpha) / LIFE
  if (age >= 1) return
  const far = Math.max(1, Math.hypot(to.x - from.x, to.y - from.y))
  const along = { x: (to.x - from.x) / far, y: (to.y - from.y) / far }
  const wide = lunge.wide * (1 - age) ** 0.7
  /** It is widest behind its tip, and leaves from its hilt. */
  const widthAt = (part: number) =>
    part < 0.72 ? wide * (part / 0.72) ** 0.8 : wide * ((1 - part) / 0.28)
  const gone = age ** 1.6
  const lead = Math.min(3, lunge.wide / 5)
  const place = (part: number, side: number) => [
    from.x + along.x * far * part - along.y * widthAt(part) * side,
    from.y + along.y * far * part + along.x * widthAt(part) * side,
  ]
  const outline = (start: number, end: number, thin = 1) => [
    ...place(start, -thin),
    ...place((start + end) / 2, -thin),
    ...place(end, -thin),
    ...place(end, thin),
    ...place((start + end) / 2, thin),
    ...place(start, thin),
  ]
  for (const width of [26, 13]) {
    g.poly(outline(gone, 1)).stroke({
      color: colors[0],
      width,
      alpha: 0.13,
      join: "round",
    })
  }
  for (let i = 0; i < PANES; i += 1) {
    const start = Math.max(gone, i / PANES)
    const end = (i + 1) / PANES
    if (start >= end) continue
    g.poly(outline(start, end)).fill(colors[i % colors.length])
    g.poly(outline(start, end, 0.4)).fill({ color: "#ffffff", alpha: 0.5 })
    g.poly(outline(start, end)).stroke({
      color: INK,
      width: lead,
      join: "round",
    })
  }
}

export const createLunges = () => {
  let lunges: Lunge[] = []
  return {
    add(lunge: Omit<Lunge, "age">) {
      for (const older of lunges) older.wide = Math.min(older.wide, SLIM)
      lunges.push({ ...lunge, age: 0 })
    },
    step() {
      for (const lunge of lunges) lunge.age += 1
      lunges = lunges.filter(({ age }) => age < LIFE)
    },
    draw(g: Graphics, alpha: number) {
      for (const lunge of lunges) drawLunge(g, lunge, alpha)
    },
    clear() {
      lunges = []
    },
  }
}
