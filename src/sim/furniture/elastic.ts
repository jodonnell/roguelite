import type { Box } from "@/src/sim/body"
import { fallInto } from "@/src/sim/foes/eiderdowagerFalls"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState } from "./piece"

/** So high over her feet it is sewn to her. */
const SEWN_AT = 54
/** It is as thick as this for a blade. */
const THICK = 44

const herIn = (run: Run) =>
  run.rooms[run.at].foes.find(({ kind }) => kind === "eiderdowager")

/** What it does, by what she does. */
const stateFor = ({ attack, mood }: Foe): string => {
  if (attack === "swoop") {
    if (mood === "windup") return "pinned"
    if (mood === "strike") return "slack"
  }
  if (attack === "recoil") {
    if (mood === "windup") return "tight"
    if (mood === "strike") return "pulls"
  }
  return ""
}

/** From the button at the wall to her tail. */
const band = ({ x, y }: Piece, { x: hers, width, facing }: Foe): Box => {
  const tail = hers - (facing * width) / 2
  return {
    left: Math.min(x, tail),
    right: Math.max(x, tail),
    top: y - THICK / 2,
    bottom: y + THICK / 2,
  }
}

/**
 * The elastic that the eiderdowager has sewn to herself. She buttons it to a wall before
 * she dives, and it pulls her back there, unless somebody cuts it while it is tight.
 */
export const elastic: FurnitureKind = {
  boxes(piece, run) {
    const her = herIn(run)
    return her && piece.state === "tight" ? [band(piece, her)] : []
  },
  struck(piece, run) {
    const her = herIn(run)
    if (!her) return
    setState(piece, "cut")
    fallInto(her, run, "unstrung")
  },
  step(piece, run) {
    const her = herIn(run)
    const state = her ? stateFor(her) : ""
    if (piece.state === "cut" && her?.attack === "unstrung") return
    if (piece.state !== state) setState(piece, state)
    if (!her || state !== "pinned") return
    // It is as high as she is going to come.
    piece.x = her.facing > 0 ? CELL : SCREEN_WIDTH - CELL
    piece.y = her.aimY - SEWN_AT
  },
}
