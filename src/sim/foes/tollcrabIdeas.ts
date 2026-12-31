import { createPiece, type Piece } from "@/src/sim/furniture/piece"
import type { FurnitureName } from "@/src/sim/furniture"
import { CELL } from "@/src/sim/grid"
import { parts } from "@/src/sim/parts"
import { pick } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"
import { mindOf } from "./tollcrabMind"

/*
 * Once a family has beaten the Tollcrab a few times, it has thought about that, and now
 * and then has something new for them. It says so as it lands.
 */

/**
 * "guest": it throws its bell over the hero, and is bare until it has it back.
 * "echo": a little bell hangs in its hall, and answers each toll of the great one.
 */
export type Idea = "guest" | "echo"

/** So often it has to be beaten before it begins to think. */
const THINKS_AFTER = 2
/** So much more there is for whoever beats it then. */
const PAYS_MORE = 45
/** The little bell hangs so far from the wall that the hero didn't come in by. */
const ECHO_FROM_WALL = 7.5 * CELL

/** What it has thought of this time, if anything. It draws nothing from the run. */
export const ideaFor = ({ left, part, at, castle, random }: Run) => {
  const isAtHome = at === castle.boss && parts[part].boss === "bellChamber"
  const beaten = left?.beaten?.[part] ?? 0
  if (!isAtHome || beaten < THINKS_AFTER) return null
  return pick<Idea | null>({ random }, [null, "guest", null, "echo"])
}

const pieceIn =
  (kind: FurnitureName) =>
  ({ rooms, at }: Run): Piece | undefined =>
    rooms[at].pieces.find((piece) => piece.kind === kind)
/** Its own bell, when it throws that, and the little one. */
export const thrownIn = pieceIn("thrownBell")
export const echoIn = pieceIn("echoBell")

/** Hangs or lays something new into its hall. */
export const putInto = (
  run: Run,
  kind: FurnitureName,
  x: number,
  y: number,
): Piece => {
  const room = run.rooms[run.at]
  const others = [...room.foes, ...room.props, ...room.pieces]
  const id = Math.max(...others.map((one) => one.id)) + 1
  const piece = createPiece(kind, id, x, y)
  // A new list, as whoever draws them looks for that.
  room.pieces = [...room.pieces, piece]
  return piece
}

/** Its bell is on it again, or nobody has any more use for it. */
export const takeBack = (foe: Foe, run: Run) => {
  const room = run.rooms[run.at]
  if (thrownIn(run)) {
    room.pieces = room.pieces.filter(({ kind }) => kind !== "thrownBell")
  }
  mindOf(foe).isOut = false
}

/** It sees who has come, and remembers them. */
export const remember = (foe: Foe, run: Run) => {
  const mind = mindOf(foe)
  mind.idea = ideaFor(run)
  if (mind.idea === "echo") {
    const width = run.rooms[run.at].grid[0].length * CELL
    const isFromLeft = run.hero.x < width / 2
    const x = isFromLeft ? width - ECHO_FROM_WALL : ECHO_FROM_WALL
    putInto(run, "echoBell", x, foe.homeY)
  }
}

/** It has landed, and tells them what is new. */
export const announce = (foe: Foe, run: Run) => {
  const { idea } = mindOf(foe)
  if (!idea) return
  foe.purse += PAYS_MORE
  const y = foe.y - foe.height
  run.events.push({ type: "antic", foe: foe.kind, what: idea, x: foe.x, y })
}
