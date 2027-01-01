import { type Body, moveBody } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { spillGold } from "@/src/sim/loot"
import { planOf } from "@/src/sim/rooms/plans"
import { boxAround } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { doorsFrom } from "@/src/sim/waysOn"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

export const BOOT = { wide: 52, tall: 56 } as const
/** It is a cell wide for a wall, so that one can always get behind it. */
const ROOM_FOR_IT = CELL
const KICKED = { vx: 9, vy: -10 } as const
const GRAVITY = 0.8
const FALL_SPEED = 16
const FROM_WALL = 0.7
/** What is left of its speed after each step along the floor. */
const SLIDES = 0.82
const SLOWEST = 0.4
/** It snaps to its place from this near. */
const NEAR = 0.7 * CELL
/** It is the right one of the pair. */
export const BESIDE = 30
const GOLD = 40
/** Both are glad for so long, and stamp. Then they go. */
export const STAMPS = 70
const WALK_SPEED = 3.4
/** They wait so far from the door, out of everybody's way. */
const BEFORE_DOOR = 2.5 * CELL

const matOf = (run: Run) =>
  run.rooms[run.at].pieces.find(({ kind }) => kind === "bootMat")

/** Before the door at a side from which the lord is the fewest rooms away. */
const placeToWait = (run: Run): number | null => {
  const { castle, at, rooms } = run
  const { exits, template } = castle.rooms[at]
  const far = doorsFrom(castle, castle.boss)
  const { doors } = planOf(template)
  const [best] = exits
    .filter(({ door }) => ["left", "right"].includes(doors[door].side))
    .sort((a, b) => (far.get(a.to) ?? Infinity) - (far.get(b.to) ?? Infinity))
  if (!best) return null
  return doors[best.door].side === "left"
    ? BEFORE_DOOR
    : rooms[at].grid[0].length * CELL - BEFORE_DOOR
}

const comeHome = (piece: Piece, mat: Piece, run: Run) => {
  piece.x = mat.x + BESIDE
  piece.y = mat.y
  piece.vx = 0
  piece.vy = 0
  setState(piece, "home")
  setState(mat, "full")
  tell(run, piece, "home")
  spillGold(run, GOLD, mat.x, mat.y - BOOT.tall)
}

const fly = (piece: Piece, run: Run) => {
  if (piece.vx === 0 && piece.vy === 0) return
  const body: Body = {
    ...piece,
    width: ROOM_FOR_IT,
    height: BOOT.tall,
    vy: Math.min(FALL_SPEED, piece.vy + GRAVITY),
    isGrounded: false,
    tilt: 0,
  }
  const wasFalling = piece.vy
  const { hitWall } = moveBody(body, run.rooms[run.at].grid)
  const vx = hitWall ? -FROM_WALL * piece.vx : body.vx
  piece.x = body.x
  piece.y = body.y
  piece.vy = body.isGrounded ? 0 : body.vy
  piece.vx = body.isGrounded ? vx * SLIDES : vx
  if (body.isGrounded && Math.abs(piece.vx) < SLOWEST) piece.vx = 0
  // Or it would hang in the air at the top of its way.
  if (!body.isGrounded && piece.vx === 0 && piece.vy === 0) piece.vy = 0.1
  if (hitWall || (body.isGrounded && wasFalling > 2)) tell(run, piece, "thuds")
  const mat = matOf(run)
  if (!mat || Math.abs(piece.y - mat.y) > CELL / 2) return
  const [left, right] = [piece.wasX, piece.x].sort((a, b) => a - b)
  if (mat.x > left - NEAR && mat.x < right + NEAR) comeHome(piece, mat, run)
}

const walkOff = (piece: Piece, run: Run) => {
  const to = placeToWait(run) ?? piece.x
  const way = to - piece.x
  piece.x += Math.sign(way) * Math.min(WALK_SPEED, Math.abs(way))
  if (Math.abs(way) > WALK_SPEED) return
  setState(piece, "waits")
  tell(run, piece, "waits")
}

/**
 * One of a pair of boots, that lies about. A blow kicks it, and it is to go back to the
 * other one on its mat. Then both walk to the door that is the shortest way to the lord.
 */
export const boot: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) =>
    piece.state === "" ? [boxAround(piece, BOOT.wide / 2, BOOT.tall)] : [],
  struck(piece, run, direction) {
    const away = piece.x - run.hero.x
    piece.vx = KICKED.vx * (Math.abs(away) > 4 ? Math.sign(away) : direction)
    piece.vy = KICKED.vy
    tell(run, piece, "hops")
  },
  step(piece, run) {
    if (piece.state === "") fly(piece, run)
    else if (piece.state === "home" && piece.steps > STAMPS) {
      setState(piece, "walks")
      const mat = matOf(run)
      if (mat) setState(mat, "bare")
      tell(run, piece, "walks")
    } else if (piece.state === "walks") walkOff(piece, run)
  },
}
