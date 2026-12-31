import { type FurnitureName, furniture } from "@/src/sim/furniture"
import type { FurnitureKind, Piece } from "@/src/sim/furniture/piece"
import type { Run } from "@/src/sim/state"

type Pose = (piece: Piece) => void

const asItIs: Pose = () => {}

/** How else furniture may come to rest, once somebody has played with it. */
const POSES: Partial<Record<FurnitureName, Pose>> = {
  turnpole: (piece) => {
    piece.turn = Math.PI
  },
}

/** What to do to all furniture of a room for each way in which it may be at rest. */
export const posesOf = (kinds: readonly FurnitureName[]): Pose[] => {
  if (!kinds.some((kind) => POSES[kind])) return [asItIs]
  return [asItIs, (piece) => POSES[piece.kind]?.(piece)]
}

const ledgesOf = (run: Run) =>
  run.rooms[run.at].pieces.flatMap((piece) => {
    const kind: FurnitureKind = furniture[piece.kind]
    return kind.ledges?.(piece, run) ?? []
  })

/** Where who stands here gets to when the furniture takes them from one pose to another. */
export const rideTo = (
  from: Run,
  to: Run,
  { x, y }: Readonly<{ x: number; y: number }>,
) => {
  const which = ledgesOf(from).findIndex(
    ({ left, right, y: top }) => x >= left && x <= right && top === y,
  )
  if (which < 0) return null
  const before = ledgesOf(from)[which]
  const after = ledgesOf(to)[which]
  return { x: x + after.left - before.left, y: after.y }
}
