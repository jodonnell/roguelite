import type { Glass, Shape } from "../glass/paintPart"
import { bricks } from "../glass/cuts"
import { arch, flipped, type Points } from "../glass/shapes"

/*
 * What the great doors of all lords share. Each is painted 540 high, as it is where
 * there is most room, for a doorway at the right. 0, 0 is the middle of its sill, and
 * the doorway itself begins at `FRAME.width / 2`.
 */

/** The two leaves fill this arch, and the frame stands around it. */
export const LEAVES = { width: 212, height: 396 }
export const FRAME = { width: 300, height: 444 }
/** So high is a door with all that is on top of it. */
export const DOOR_HEIGHT = 540

/** An eye in the glass of a door, which wakes when somebody comes near. */
type GateEye = Readonly<{ x: number; y: number; size: number }>

export type Gate = Readonly<{
  /**
   * What others have left before it. It is on the floor beside it, for a door at the
   * right: 0, 0 is the middle of what lies there.
   */
  sign: Glass
  /** The picture on both leaves. It comes apart in its middle. */
  leaves: Glass
  eyes: readonly GateEye[]
  /** The color of those, in their middle and around it. */
  gaze: readonly [string, string]
  /** What rises from behind the frame. */
  behind?: Glass
  /** What is around the leaves, and on top. */
  frame: Glass
  /** What lies behind them: light, and before it who waits there. */
  light: readonly string[]
  shade: Points
  /** Where the eyes in that are, which open last of all. */
  peers: readonly (readonly [x: number, y: number])[]
  /** The slab in the doorway beside it. */
  slab: readonly string[]
}>

/** A frame with nothing in it, open at its foot. */
const around = (): Points => {
  const inner = arch(0, 0, LEAVES.width, LEAVES.height)
  const back: number[] = []
  for (let i = inner.length - 2; i >= 0; i -= 2)
    back.push(inner[i], inner[i + 1])
  return [...arch(0, 0, FRAME.width, FRAME.height), ...back]
}

const TOP = FRAME.height - FRAME.width / 2

/** Its stones lie on each other, and are set as rays in the arch. */
const stones = (size: number) => {
  const laid = bricks(400, size, 3)
  return (x: number, y: number) => {
    if (y > -TOP) return (x < 0 ? 1 : 2) * 5000 + laid(0, y)
    return Math.floor((Math.atan2(y + TOP, x) / Math.PI) * 9) + 90_000
  }
}

export const frameOf = (
  colors: readonly string[],
  { deep, high }: Readonly<{ deep: string; high: string }>,
  size = 66,
): Shape => ({
  points: around(),
  colors,
  isSharp: true,
  light: 0.84,
  outer: 7,
  inner: 3.4,
  cut: stones(size),
  painted: { deep, high, round: 13, hatch: 0.12 },
})

/** The ground of both leaves, on which the picture is. */
export const leafOf = (shape: Omit<Shape, "points">): Shape => ({
  points: arch(0, 0, LEAVES.width, LEAVES.height),
  isSharp: true,
  outer: 6,
  ...shape,
})

/** The same from the other side as well. */
export const onBothSides = (...shapes: readonly Shape[]): Shape[] =>
  shapes.flatMap((shape) => {
    const { cut, painted, points } = shape
    const strokes = painted?.strokes?.map((stroke) => ({
      ...stroke,
      points: flipped(stroke.points),
    }))
    return [
      shape,
      {
        ...shape,
        points: flipped(points),
        ...(cut && { cut: (x: number, y: number) => cut(-x, y) }),
        ...(painted && { painted: { ...painted, strokes } }),
      },
    ]
  })
