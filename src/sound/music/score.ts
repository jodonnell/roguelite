import type { Screen } from "@/src/session/game"
import { foes } from "@/src/sim/foes"
import type { Foe, FoeKind } from "@/src/sim/foes/foe"
import type { PieceName } from "./index"

/** What is to be played now. The feeling, from 0 to 1, tells who plays along. */
export type Score = Readonly<{ piece: PieceName; feeling: number }>

/** The music for what is shown, or null for silence. */
export const scoreOf = (screen: Screen): Score | null => {
  if (screen.name !== "run") return { piece: "pages", feeling: 0 }
  const { at, rooms, ending } = screen.run
  if (ending === "fallen") return null
  const { foes: here, color } = rooms[at]
  const kindOf = ({ kind }: Foe): FoeKind => foes[kind]
  const lords = here.filter((foe) => kindOf(foe).isBoss)
  if (lords.length > 0) {
    // One that is alone has come half of the way, if there were two.
    const lost = lords.map((foe) => 1 - foe.health / kindOf(foe).health)
    const gone = lords.filter(({ isAlone }) => isAlone).length
    const sum = lost.reduce((all, one) => all + one, gone)
    return { piece: "boss", feeling: sum / (lords.length + gone) }
  }
  return { piece: "castle", feeling: color }
}
