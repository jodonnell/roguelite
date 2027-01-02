import { ASLEEP, ledgesOn, tallOf } from "@/src/sim/foes/tallboyarBody"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** As he ends, one drawer after the other shoots open, from the lowest up. */
const ENDS_EVERY = 5

const lordIn = (run: Run) =>
  run.rooms[run.at].foes.find(({ kind }) => kind === "tallboyar")

/** Nothing is left of him but a chest of drawers, and that is open. */
const end = (piece: Piece, run: Run) => {
  const before = piece.tall ?? ASLEEP
  if (piece.state !== "ends") {
    setState(piece, "ends")
    tell(run, piece, "ends")
    piece.tall = {
      ...before,
      sleeve: null,
      other: null,
      cover: null,
      gasps: 0,
      on: -1,
    }
    return
  }
  const opened = Math.floor(piece.steps / ENDS_EVERY)
  if (piece.steps % ENDS_EVERY === 0 && opened <= before.out.length)
    tell(run, piece, "opens")
  piece.tall = {
    ...before,
    lean: before.lean * 0.94,
    out: before.out.map((out, i) => (i < opened ? 1 : out)),
  }
}

/**
 * What of the Tallboyar one can stand on. He says what he does, and it is done here, so
 * that whoever stands on him goes along. It is still there when he is no more.
 */
export const tallboy: FurnitureKind = {
  step(piece, run) {
    const lord = lordIn(run)
    if (lord) {
      const tall = tallOf(lord)
      const isNew = tall.on >= 0 && tall.on !== piece.tall?.on
      // Old wood says so when somebody gets onto it.
      if (isNew) tell(run, piece, "creaks")
      piece.tall = tall
    } else end(piece, run)
  },
  ledges: ({ tall }) => ledgesOn(tall ?? ASLEEP),
}
