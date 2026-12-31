import { arch, ellipse, lancet, limb, box, type Points } from "./shapes"

/** A pointed or a round arch over two feet, as a rib that is so thick. */
export const rib = (
  left: number,
  right: number,
  foot: number,
  rise: number,
  thick: number,
  isPointed: boolean,
): Points => {
  const middle = (left + right) / 2
  const half = (right - left) / 2
  const count = 12
  const points: number[] = []
  for (let i = 0; i <= count; i += 1) {
    const part = (i / count) * 2 - 1
    const up = isPointed
      ? Math.sin(((1 - Math.abs(part)) * Math.PI) / 2.6) /
        Math.sin(Math.PI / 2.6)
      : Math.sqrt(Math.max(0, 1 - part * part))
    // Points lie closer together at the feet, where it is steepest.
    points.push(middle + part * half, foot - rise * up)
  }
  return limb(points, [thick])
}

/** A quarter of a vault in the corner under a ceiling, from the wall to it. */
export const cornerVault = (
  x: number,
  y: number,
  way: 1 | -1,
  reach: number,
): Points => {
  const points = [x, y, x + way * reach, y]
  /** Between a straight brace and a round vault: it fills more of the corner. */
  const bend = (turn: number, part: number) =>
    (1 - Math.sin(turn)) * 0.68 + (1 - part) * 0.32
  for (let i = 1; i < 10; i += 1) {
    const turn = ((i / 10) * Math.PI) / 2
    points.push(
      x + way * reach * bend(turn, i / 10),
      y + reach * bend(Math.PI / 2 - turn, 1 - i / 10),
    )
  }
  return [...points, x, y + reach]
}

export type Outline = "lancet" | "arch" | "flat" | "round"

/** A window that stands on the middle of its sill. */
export const windowShape = (
  outline: Outline,
  x: number,
  y: number,
  w: number,
  h: number,
): Points => {
  if (outline === "lancet") return lancet(x, y, w, Math.max(h, w))
  if (outline === "arch") return arch(x, y, w, Math.max(h, w / 2 + 1))
  if (outline === "round") {
    return ellipse(x, y - h / 2, w / 2, h / 2, 36)
  }
  // A flat one has cut corners.
  const cut = Math.min(w, h) * 0.18
  return [
    x - w / 2,
    y,
    x - w / 2,
    y - h + cut,
    x - w / 2 + cut,
    y - h,
    x + w / 2 - cut,
    y - h,
    x + w / 2,
    y - h + cut,
    x + w / 2,
    y,
  ]
}

/** A post that is thicker at its top and bottom. */
export const post = (
  x: number,
  top: number,
  bottom: number,
  wide: number,
): Points =>
  bottom - top < wide * 2
    ? box(x - wide / 2, top, wide, bottom - top)
    : [
        x - wide * 0.8,
        top,
        x + wide * 0.8,
        top,
        x + wide * 0.4,
        top + wide * 0.8,
        x + wide * 0.34,
        (top + bottom) / 2,
        x + wide * 0.46,
        bottom - wide * 0.7,
        x + wide * 0.8,
        bottom,
        x - wide * 0.8,
        bottom,
        x - wide * 0.46,
        bottom - wide * 0.7,
        x - wide * 0.34,
        (top + bottom) / 2,
        x - wide * 0.4,
        top + wide * 0.8,
      ]
