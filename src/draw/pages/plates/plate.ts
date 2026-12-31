import type { Cutter, Sheet } from "@/src/draw/glass/sheet"

type Place = Parameters<Sheet["cutterAt"]>[0]

/** Cuts panes that are lit together, by this name. */
export type On = (group: string, place?: Place) => Cutter

/** A whole page of glass. It is as large as the stage. */
export type Plate = Readonly<{
  /** Its beams come from here. */
  sun: Readonly<{ x: number; y: number }>
  /** It has pieces on it, to be shown one by one, with nothing around them. */
  isPieces?: boolean
  /** Cuts it from the back to the front. */
  draw: (on: On) => void
}>

type Turn = Readonly<{
  points: (points: readonly number[]) => number[]
  cut: (
    cut: (x: number, y: number) => number,
  ) => (x: number, y: number) => number
}>

/** Puts shapes, and the way they are cut, at a place and at an angle. */
export const turnAt = (x: number, y: number, angle: number): Turn => {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return {
    points: (points) =>
      points.map((value, i) =>
        i % 2
          ? y + points[i - 1] * sin + value * cos
          : x + value * cos - points[i + 1] * sin,
      ),
    cut: (cut) => (px, py) =>
      cut((px - x) * cos + (py - y) * sin, (py - y) * cos - (px - x) * sin),
  }
}
