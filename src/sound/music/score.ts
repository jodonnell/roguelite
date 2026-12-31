import type { Screen } from "@/src/session/game"
import type { Castle } from "@/src/sim/castle"
import { foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { rooms as templates } from "@/src/sim/rooms"
import { isTitle } from "../coming"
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

/** The music for what is shown, or null for silence. */
export const scoreOf = (screen: Screen): Score | null => {
  if (isTitle(screen.name)) return { piece: "daybreak", feeling: 1 }
  if (screen.name !== "run") return { piece: "pages", feeling: 0 }
  const { at, castle, rooms, ending } = screen.run
  // The end of a run has a music of its own, in `moments.ts`.
  if (ending) return null
  const { foes: here, color } = rooms[at]
  for (const { kind, health } of here) {
    const { isBoss, health: most }: FoeKind = foes[kind]
    if (isBoss) return { piece: "boss", feeling: 1 - health / most }
  }
  const isTreasure = templates[castle.rooms[at].template].kind === "treasure"
  return { piece: isTreasure ? "treasure" : pieceOf(castle), feeling: color }
}
