import type { Screen } from "@/src/session/game"
import { OPENING } from "@/src/session/opening"
import type { Castle } from "@/src/sim/castle"
import { foes } from "@/src/sim/foes"
import type { Foe, FoeKind } from "@/src/sim/foes/foe"
import { rooms as templates } from "@/src/sim/rooms"
import type { PieceName } from "./index"

/** What is to be played now. The feeling, from 0 to 1, tells who plays along. */
export type Score = Readonly<{ piece: PieceName; feeling: number }>

/**
 * Each castle has one of two pieces, all through a run. Its shape says which, as
 * nothing here is to draw random numbers or to remember anything.
 */
const pieceOf = ({ rooms }: Castle): PieceName => {
  const shape = rooms.reduce((sum, { column, row }) => sum + column + row, 0)
  return shape % 2 === 0 ? "castle" : "loft"
}

const kindOf = ({ kind }: Foe): FoeKind => foes[kind]

const goneOf = (lord: Foe) => 1 - lord.health / kindOf(lord).health

/**
 * From 0, as they come, to 1, as the last one falls. For one that came alone, each
 * crack in its bell is a third of the way: the music never gets there before it, and
 * goes on with it at once. Of two, the one that is left has come half of the way.
 */
const despairOf = (lords: readonly Foe[]) => {
  const fallen = lords.filter(({ isAlone }) => isAlone).length
  const came = lords.length + fallen
  if (came === 1) {
    const [{ cracks }] = lords
    return Math.max(cracks / 3, Math.min(goneOf(lords[0]), (cracks + 0.99) / 3))
  }
  return lords.reduce((sum, lord) => sum + goneOf(lord), fallen) / came
}

/** The music for what is shown, or null for silence. */
export const scoreOf = (screen: Screen): Score | null => {
  if (screen.name === "title") return { piece: "daybreak", feeling: 1 }
  if (screen.name === "opening") {
    // The first toll puts an end to it.
    const isGood = screen.steps < OPENING.tolls[0]
    return isGood ? { piece: "daybreak", feeling: 1 } : null
  }
  if (screen.name !== "run") return { piece: "pages", feeling: 0 }
  const { at, castle, rooms, ending } = screen.run
  // The end of a run has a music of its own, in `moments.ts`.
  if (ending) return null
  const { foes: here, color } = rooms[at]
  const lords = here.filter((foe) => kindOf(foe).isBoss)
  if (lords.length > 0) return { piece: "boss", feeling: despairOf(lords) }
  const { kind } = templates[castle.rooms[at].template]
  const isCalm = kind === "treasure" || kind === "nook"
  return { piece: isCalm ? "treasure" : pieceOf(castle), feeling: color }
}
