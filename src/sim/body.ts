import {
  type Cell,
  CELL,
  cellAt,
  type Grid,
  isSlope,
  isStoneAt,
  isThin,
  roofIn,
  slantsIn,
} from "./grid"
import { type Ground, groundUnder } from "./slopes"

/** Something that moves. Speeds are in pixels per step. */
export type Body = {
  /** The middle of its feet. */
  x: number
  y: number
  /** Where it was a step ago, so that it can be drawn between steps. */
  wasX: number
  wasY: number
  width: number
  height: number
  vx: number
  vy: number
  isGrounded: boolean
  /** How the ground that it stands on rises to the right: 1 is steep, 0 even. */
  tilt: number
}

export type Box = Readonly<{
  left: number
  right: number
  top: number
  bottom: number
}>

export type Direction = 1 | -1

export const createBody = (
  x: number,
  y: number,
  width: number,
  height: number,
): Body => ({
  x,
  y,
  wasX: x,
  wasY: y,
  width,
  height,
  vx: 0,
  vy: 0,
  isGrounded: false,
  tilt: 0,
})

export const boxOf = (body: Body): Box => ({
  left: body.x - body.width / 2,
  right: body.x + body.width / 2,
  top: body.y - body.height,
  bottom: body.y,
})

/** The middle of a body, which stands on its place. */
export const middleOf = ({
  x,
  y,
  height,
}: Pick<Body, "x" | "y" | "height">) => ({ x, y: y - height / 2 })

export const overlaps = (a: Box, b: Box): boolean =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

/** A box that ends exactly at a cell's edge isn't in the next cell. */
const TINY = 0.001
/** A head that touches a corner by less than this slips past it. */
const CORNER_SLIP = 20

const firstCell = (from: number) => Math.floor((from + TINY) / CELL)
const lastCell = (to: number) => Math.floor((to - TINY) / CELL)

/** Nothing gets into a slope, but for who stands on it. */
const isStone = (cell: Cell) =>
  cell !== "empty" && (cell === "solid" || isSlope(cell))

/** Whether a cell is in the way, and not the ground that a body walks on. */
const isInWay = (
  grid: Grid,
  column: number,
  row: number,
  ground: Ground | null,
) =>
  isStone(cellAt(grid, column, row)) &&
  row < (ground?.rows.get(column) ?? Infinity)

/** How low a slanting ceiling comes down into a box, if it does. */
const roofIntoBox = (grid: Grid, box: Box): number | null => {
  if (!slantsIn(grid).roofs) return null
  let lowest = box.top + TINY
  for (let row = firstCell(box.top); row <= lastCell(box.bottom); row += 1) {
    for (
      let column = firstCell(box.left);
      column <= lastCell(box.right);
      column += 1
    ) {
      const roof = roofIn(cellAt(grid, column, row))
      if (!roof) continue
      const [left, right] = roof
      // It is lowest at one of the ends of what is over the box.
      for (const x of [box.left, box.right]) {
        const part = Math.max(0, Math.min(1, x / CELL - column))
        lowest = Math.max(lowest, row * CELL + left + (right - left) * part)
      }
    }
  }
  return lowest > box.top + TINY ? lowest : null
}

const hasSolid = (
  grid: Grid,
  box: Box,
  ground: Ground | null = null,
): boolean => {
  for (let row = firstCell(box.top); row <= lastCell(box.bottom); row += 1) {
    for (
      let column = firstCell(box.left);
      column <= lastCell(box.right);
      column += 1
    ) {
      if (isInWay(grid, column, row, ground)) return true
    }
  }
  return roofIntoBox(grid, box) !== null
}

/** Whether a body is in no stone, where it is now. */
export const isClear = (body: Body, grid: Grid): boolean => {
  const box = boxOf(body)
  // From the foot of a slope, the ground before it is found under a body that is in it.
  if (isStoneAt(grid, body.x, body.y - 2 * TINY)) return false
  return !hasSolid(grid, box, groundUnder(grid, box, body.y))
}

/** The slope under a body that has just gone aside by so much, if there is one. */
const slopeUnder = (body: Body, grid: Grid, gone: number) =>
  groundUnder(grid, boxOf(body), body.y - Math.abs(gone))

/** Lifts a body onto the slope that it has walked into. Tells whether it fits. */
const climb = (body: Body, grid: Grid, gone: number): boolean => {
  const ground = slopeUnder(body, grid, gone)
  if (ground) body.y = Math.min(body.y, ground.y)
  return !hasSolid(grid, boxOf(body), ground)
}

const holds = (
  body: Body,
  grid: Grid,
  row: number,
  from: number,
  isFlying: boolean,
  ground: Ground | null,
): boolean => {
  const { left, right } = boxOf(body)
  const isHeld = !isFlying && from <= row * CELL + TINY
  for (let column = firstCell(left); column <= lastCell(right); column += 1) {
    if (isInWay(grid, column, row, ground)) return true
    if (isHeld && isThin(cellAt(grid, column, row))) return true
  }
  return false
}

/**
 * Puts a body under a slanting ceiling that it got into by going so far. If that is
 * deeper, it came from the side, where it is a wall. Tells whether it fits.
 */
const duck = (body: Body, grid: Grid, gone: number): boolean => {
  const roof = roofIntoBox(grid, boxOf(body))
  if (roof === null) return false
  const { y } = body
  if (roof - (y - body.height) > Math.abs(gone) + TINY) return false
  body.y = roof + body.height
  const ground = groundUnder(grid, boxOf(body), y)
  // It doesn't go down into a slope or through a platform that way.
  const isFree =
    (!ground || body.y <= ground.y + TINY) &&
    !hasSolid(grid, boxOf(body), ground) &&
    !holds(body, grid, lastCell(body.y), y, false, ground)
  if (isFree) body.vy = Math.max(0, body.vy)
  else body.y = y
  return isFree
}

const moveAcross = (body: Body, grid: Grid): boolean => {
  const { x, y, vx } = body
  if (vx === 0) return false
  // In one step it would go past the end of a slope without having climbed that, or
  // into the stone behind the first.
  const most = slantsIn(grid).slopes ? body.width / 2 : CELL
  if (Math.abs(vx) > most) {
    body.vx = vx / 2
    const hasHit = moveAcross(body, grid) || moveAcross(body, grid)
    if (!hasHit) body.vx = vx
    return hasHit
  }
  body.x += vx
  const box = boxOf(body)
  if (climb(body, grid, vx) || duck(body, grid, vx)) return false
  if (roofIntoBox(grid, boxOf(body)) !== null) {
    Object.assign(body, { x, y, vx: 0 })
    return true
  }
  body.y = y
  const stop =
    vx > 0
      ? lastCell(box.right) * CELL - body.width / 2
      : (firstCell(box.left) + 1) * CELL + body.width / 2
  // What it is stuck in may be behind it. Then it stays, and isn't put through that.
  body.x = Math.abs(stop - x) > Math.abs(vx) + TINY ? x : stop
  // Under a low ceiling, a slope ends before the wall.
  if (!climb(body, grid, vx) && slopeUnder(body, grid, vx)) {
    body.x = x
    body.y = y
  }
  body.vx = 0
  return true
}

const slipPastCorner = (body: Body, grid: Grid): boolean => {
  for (const shift of [CORNER_SLIP, -CORNER_SLIP]) {
    const box = boxOf({ ...body, x: body.x + shift })
    if (hasSolid(grid, box, groundUnder(grid, box, body.y))) continue
    const edge = shift > 0 ? firstCell(box.left) : lastCell(box.right) + 1
    // Just as far as it has to, so that it doesn't jump aside.
    const x = edge * CELL + (shift > 0 ? body.width : -body.width) / 2
    // Beside a slant, the edge of a cell may not be what was in the way.
    const slipped = boxOf({ ...body, x })
    if (hasSolid(grid, slipped, groundUnder(grid, slipped, body.y))) continue
    body.x = x
    return true
  }
  return false
}

const rise = (body: Body, grid: Grid) => {
  body.y += body.vy
  const box = boxOf(body)
  const ground = groundUnder(grid, box, body.y)
  if (duck(body, grid, body.vy)) return
  if (!hasSolid(grid, box, ground) || slipPastCorner(body, grid)) return
  if (roofIntoBox(grid, box) !== null) {
    // Its feet have just passed a ledge, and it isn't put down through that again.
    body.y -= body.vy
    body.vy = 0
    return
  }
  body.y = (firstCell(box.top) + 1) * CELL + body.height
  body.vy = 0
}

const fall = (
  body: Body,
  grid: Grid,
  isFlying: boolean,
  /** How far down a slope it follows the ground that it stood on. */
  follows: number,
) => {
  const from = body.y
  const ground = groundUnder(grid, boxOf(body), from)
  body.y += body.vy
  const row = lastCell(body.y)
  if (ground && body.y >= ground.y - follows - TINY) {
    body.y = ground.y
    body.tilt = ground.tilt
  } else if (holds(body, grid, row, from, isFlying, ground)) body.y = row * CELL
  else return
  body.vy = 0
  body.isGrounded = true
}

/** Lifts a body or lets it fall by its speed, and stops it at a ceiling or a floor. */
const moveDown = (
  body: Body,
  grid: Grid,
  isFlying: boolean,
  follows: number,
) => {
  const { vy } = body
  if (Math.abs(vy) <= CELL) {
    if (vy < 0) rise(body, grid)
    else fall(body, grid, isFlying, follows)
    return
  }
  // In one step it would go past what is only one cell thick.
  for (let half = 0; half < 2; half += 1) {
    body.vy = vy / 2
    moveDown(body, grid, isFlying, follows)
    if (body.vy === 0) return
  }
  body.vy = vy
}

/** Leaves a body where it is, and draws it so. */
export const holdStill = (body: Pick<Body, "x" | "y" | "wasX" | "wasY">) => {
  body.wasX = body.x
  body.wasY = body.y
}

/** Moves a body by its speed, and stops it at what is solid. */
export const moveBody = (
  body: Body,
  grid: Grid,
  /** Then no platform holds it. */
  isFlying = false,
): { hitWall: boolean } => {
  holdStill(body)
  const stood = body.isGrounded && !isFlying
  body.isGrounded = false
  body.tilt = 0
  const hitWall = moveAcross(body, grid)
  moveDown(body, grid, isFlying, stood ? Math.abs(body.x - body.wasX) : 0)
  return { hitWall }
}

/**
 * A slanting ceiling pushes down whoever goes in under it. Something that holds a body up
 * there, and isn't of stone, stops it instead. Otherwise it would be stuck in between.
 */
export const stopAtSlant = (body: Body, grid: Grid) => {
  if (isClear(body, grid) || !isClear({ ...body, x: body.wasX }, grid)) return
  body.x = body.wasX
  body.vx = 0
}

/** Whether a body stands on nothing but what one can drop through. */
export const canDrop = (body: Body, grid: Grid): boolean => {
  if (!body.isGrounded) return false
  const { left, right } = boxOf(body)
  const row = firstCell(body.y)
  for (let column = firstCell(left); column <= lastCell(right); column += 1) {
    if (isStone(cellAt(grid, column, row))) return false
  }
  return true
}

/** Lets go of the platform that a body stands on. It can't of a floor. */
export const dropThrough = (body: Body, grid: Grid): boolean => {
  if (!canDrop(body, grid)) return false
  body.y += 1
  body.isGrounded = false
  return true
}

/** Whether the floor ends just ahead of a body that stands on it. */
export const isLedgeAhead = (
  body: Body,
  grid: Grid,
  direction: Direction,
): boolean => {
  const { left, right } = boxOf(body)
  const column = direction > 0 ? firstCell(right) : lastCell(left)
  const row = firstCell(body.y)
  const ground = groundUnder(grid, boxOf(body), body.y)
  if (ground) {
    const end = direction > 0 ? ground.last : ground.first
    const isWalled = isStone(cellAt(grid, end + direction, row - 1))
    return (column - end) * direction > 0 && !isWalled
  }
  const below = cellAt(grid, column, row)
  return !isStone(below) && !isThin(below)
}
