import { type FurnitureName, allFurniture } from "@/src/sim/furniture"
import {
  type FurnitureKind,
  type Ledge,
  NOWHERE,
  type Piece,
} from "@/src/sim/furniture/piece"
import { ASLEEP } from "@/src/sim/foes/tallboyarBody"
import { LIFT_RISE } from "@/src/sim/furniture/bookLift"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"

type Pose = (piece: Piece) => void

const asItIs: Pose = () => {}

/** How else furniture may come to rest, once somebody has played with it. */
const POSES: Partial<Record<FurnitureName, Pose>> = {
  fuse: (piece) => {
    piece.state = "hangs"
  },
  bookLift: (piece) => {
    piece.y -= LIFT_RISE
  },
  bud: (piece) => {
    piece.state = "open"
  },
  countingBeads: (piece) => {
    piece.turn = 1
  },
  seesaw: (piece) => {
    piece.turn = 1
  },
  diary: (piece) => {
    piece.vx = 1
  },
  rose: (piece) => {
    piece.state = "open"
  },
  suds: (piece) => {
    piece.y -= 6 * CELL
  },
  toad: (piece) => {
    piece.state = "holds"
    piece.turn = 1
  },
  // He opens, drawer by drawer, for whoever gets the better of him.
  tallboy: (piece) => {
    piece.tall = { ...ASLEEP, out: ASLEEP.out.map(() => 1) }
  },
  towerClock: (piece) => {
    piece.spin = 1
  },
  turnpole: (piece) => {
    piece.turn = Math.PI
  },
  weatherPair: (piece) => {
    piece.turn = 1
  },
}

/** What to do to all furniture of a room for each way in which it may be at rest. */
export const posesOf = (kinds: readonly FurnitureName[]): Pose[] => {
  if (!kinds.some((kind) => POSES[kind])) return [asItIs]
  return [asItIs, (piece) => POSES[piece.kind]?.(piece)]
}

export const ledgesOf = (run: Run) =>
  run.rooms[run.at].pieces.flatMap((piece) => {
    const kind: FurnitureKind = allFurniture()[piece.kind]
    return kind.ledges?.(piece, run) ?? []
  })

/** Where who stands here gets to when the furniture takes them from one pose to another. */
export const rideTo = (
  from: readonly Ledge[],
  to: readonly Ledge[],
  { x, y }: Readonly<{ x: number; y: number }>,
) => {
  const which = from.findIndex(
    ({ left, right, y: top }) => x >= left && x <= right && top === y,
  )
  if (which < 0) return null
  const before = from[which]
  const after = to[which]
  if (after.y === NOWHERE.y) return null
  return { x: x + after.left - before.left, y: after.y }
}
