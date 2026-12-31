import { almanacFor } from "@/src/sim/almanac"
import { offerSpell } from "@/src/sim/lecterns"
import { spillCake, spillGold } from "@/src/sim/loot"
import { answerOddment } from "@/src/sim/secrets/recipe"
import { boxAround, isPeaceful } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

/** How large it is to each side, and how high its middle is over the floor. */
export const PORTHOLE = { reach: 60, high: 172 }
/** It waits for so long, and then knocks again, each knock so long after the last. */
const WAITS = 120
export const KNOCK_EVERY = 28
/** Whoever hasn't knocked for so long is done with it. */
const LISTENS = 95
const FROWNS = 70
/** Two cuts of one swing are one knock. */
const ONE_BLOW = 8
/** What is in the parcel if there is no spell to be sent. */
const GOLD = 24

const middleOf = ({ x, y }: Piece) => ({ x, y: y - PORTHOLE.high })

/** Hands in the parcel: a spell that nobody has read yet, if there is one. */
const deliver = (piece: Piece, run: Run) => {
  const { lecterns } = run.rooms[run.at]
  const before = lecterns.length
  if (almanacFor(run.gone).has("custom", "spells")) {
    offerSpell(run, run.at, piece)
  }
  if (lecterns.length > before) return
  const { x, y } = middleOf(piece)
  spillGold(run, GOLD, x, y)
  spillCake(run, x, y)
}

/**
 * A round window with somebody behind it, who knocks `length` times and waits to hear
 * the same. `spin` is how often the hero has knocked by now.
 */
export const porthole: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: ({ state, x, y }) =>
    state === "open"
      ? []
      : [
          boxAround(
            { x, y: y - PORTHOLE.high + PORTHOLE.reach },
            PORTHOLE.reach,
            2 * PORTHOLE.reach,
          ),
        ],
  struck(piece, run) {
    if (piece.state === "listens" && piece.steps < ONE_BLOW) return
    tell(run, piece, "taps", middleOf(piece))
    if (!isPeaceful(run)) return
    piece.spin = piece.state === "listens" ? piece.spin + 1 : 1
    setState(piece, "listens")
  },
  step(piece, run) {
    const { state, steps, length } = piece
    if (state === "open") return
    if (!isPeaceful(run)) {
      if (state !== "") setState(piece, "")
      piece.spin = 0
      return
    }
    const at = middleOf(piece)
    if (state === "" && steps >= WAITS) setState(piece, "knocks")
    if (piece.state === "knocks") {
      if (piece.steps >= length * KNOCK_EVERY) setState(piece, "")
      else if (piece.steps % KNOCK_EVERY === 0) tell(run, piece, "knocks", at)
    }
    if (state === "frowns" && steps >= FROWNS) setState(piece, "")
    if (state !== "listens" || steps < LISTENS) return
    const isRight = piece.spin === length
    piece.spin = 0
    setState(piece, isRight ? "open" : "frowns")
    tell(run, piece, isRight ? "opens" : "frowns", at)
    if (!isRight) return
    deliver(piece, run)
    answerOddment(run, piece, at)
  },
}
