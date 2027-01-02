import type { Cells } from "./cells"
import { toLayer, toRoom } from "./layers"
import type { Points } from "./shapes"
import type { Cutter, Glass } from "./sheet"

/** How large a part of a room something takes up, with all that is between its ends. */
export const shareOf = (points: Points, { width, height }: Cells) => {
  const reach = (at: 0 | 1) => {
    const along = points.filter((_, i) => i % 2 === at)
    return Math.max(...along) - Math.min(...along)
  }
  return (reach(0) * reach(1)) / (width * height)
}

/** What takes up so much of a room is its far wall, or the sky. */
export const FAR_PART = 0.25

/**
 * The great fields that a room cuts for itself go on the sheet of the far wall, so that
 * they are farther away than what stands before them. All is cut in pixels of the room.
 */
export const farBehind =
  (
    near: Cutter,
    far: Cutter,
    cells: Cells,
    note: (points: Points, glass: Glass, isFar: boolean) => void,
  ): Cutter =>
  (points, glass) => {
    const part = shareOf(points, cells)
    note(points, glass, part >= FAR_PART)
    if (part < FAR_PART) return near(points, glass)
    const { cut, light } = glass
    const moved: number[] = []
    for (let i = 0; i < points.length; i += 2) {
      const { x, y } = toLayer("wall", cells, points[i], points[i + 1])
      moved.push(x, y)
    }
    /** Asks for a place of the room what is asked for a place on the sheet. */
    const fromWall =
      <Value>(ask: (x: number, y: number) => Value) =>
      (px: number, py: number) => {
        const { x, y } = toRoom("wall", cells, px, py)
        return ask(x, y)
      }
    far(moved, {
      ...glass,
      ...(cut && { cut: fromWall(cut) }),
      ...(typeof light === "function" && { light: fromWall(light) }),
    })
  }
