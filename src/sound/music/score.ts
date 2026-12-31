import type { Screen } from "@/src/session/game"
import { foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import type { PieceName } from "./index"

/** What is to be played now. The feeling, from 0 to 1, tells who plays along. */
export type Score = Readonly<{ piece: PieceName; feeling: number }>

/** The music for what is shown, or null for silence. */
export const scoreOf = (screen: Screen): Score | null => {
  if (screen.name !== "run") return { piece: "pages", feeling: 0 }
  const { at, rooms, ending } = screen.run
  // The end of a run has a music of its own, in `moments.ts`.
  if (ending) return null
  const { foes: here, color } = rooms[at]
  for (const { kind, health } of here) {
    const { isBoss, health: most }: FoeKind = foes[kind]
    if (isBoss) return { piece: "boss", feeling: 1 - health / most }
  }
  return { piece: "castle", feeling: color }
}
