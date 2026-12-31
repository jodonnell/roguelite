import type { Screen } from "@/src/session/game"
import type { Castle } from "@/src/sim/castle"
import { foes } from "@/src/sim/foes"
import type { Foe, FoeKind } from "@/src/sim/foes/foe"
import { isWon } from "@/src/sim/room"
import { rooms as templates } from "@/src/sim/rooms"
import { isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import type { PieceName } from "./index"
import type { Mood } from "./piece"

/** What is to be played now, and how it feels. */
export type Score = Readonly<
  Mood & {
    piece: PieceName
    /** The conductor adds a break before each drop by itself. */
    phase: "calm" | "drop" | "bright" | "apart"
  }
>

/**
 * Each castle has one of these, all through a run. Its shape says which, as nothing
 * here is to draw random numbers or to remember anything.
 */
const OF_CASTLES = ["panes", "escapement", "undercroft"] as const
const pieceOf = ({ rooms }: Castle): PieceName => {
  const shape = rooms.reduce((sum, { column, row }) => sum + column + row, 0)
  return OF_CASTLES[Math.abs(shape) % OF_CASTLES.length]
}

const kindOf = ({ kind }: Foe): FoeKind => foes[kind]

const goneOf = (lord: Foe) => 1 - lord.health / kindOf(lord).health

/** How often it has turned: at each crack in its bell, and when one is left alone. */
const turnOf = (lords: readonly Foe[]) =>
  Math.max(...lords.map(({ cracks, isAlone }) => cracks + (isAlone ? 2 : 0)))

/** It comes in, and lets itself be looked at. */
const isComing = (lord: Foe) =>
  lord.safeSteps > 0 && lord.cracks === 0 && !lord.isAlone && goneOf(lord) === 0

const CALM = { phase: "calm", force: 0, color: 0, turn: 0 } as const

/** How much more there is to hear for each foe, a champion, and a later wave. */
const FOR_ONE = 0.14
const FOR_CHAMPION = 0.4
const FOR_WAVE = 0.2

const forceOf = ({ siege }: Run["rooms"][number], here: readonly Foe[]) => {
  const waves = siege ? siege.count - 1 - siege.waves.length : 0
  const champion = here.some(({ reign }) => reign) ? FOR_CHAMPION : 0
  return Math.min(1, here.length * FOR_ONE + champion + waves * FOR_WAVE)
}

const phaseOf = (run: Run, seen: readonly Foe[]): Score["phase"] => {
  const room = run.rooms[run.at]
  if (seen.length > 0 || room.siege?.state === "shut") return "drop"
  return isWon(room) && room.lostFoes > 0 ? "bright" : "calm"
}

const scoreOfRun = (run: Run): Score | null => {
  const { at, castle, rooms, ending } = run
  // The light that runs through the castle has a music of its own, in `moments.ts`.
  if (ending === "won") return null
  const { foes: here, color } = rooms[at]
  const lords = here.filter((foe) => kindOf(foe).isBoss)
  const isTreasure = templates[castle.rooms[at].template].kind === "treasure"
  const seen = here.filter((foe) => isInSight(foe, run))
  const piece = isTreasure ? "treasure" : pieceOf(castle)
  if (lords.length > 0) {
    const gone = lords.reduce((sum, lord) => sum + goneOf(lord), 0)
    const force = Math.min(1, gone / lords.length)
    const isEntry = lords.every(isComing)
    const phase = ending ? "apart" : isEntry ? "calm" : "drop"
    return { piece: "duel", phase, force, color, turn: turnOf(lords) }
  }
  const force = forceOf(rooms[at], seen)
  const phase = ending ? "apart" : isTreasure ? "calm" : phaseOf(run, seen)
  return { piece, phase, force, color, turn: 0 }
}

/** The music for what is shown, or null for silence. */
export const scoreOf = (screen: Screen): Score | null => {
  if (screen.name === "title") return { ...CALM, piece: "daybreak", color: 1 }
  if (screen.name !== "run") return { ...CALM, piece: "pages", color: 0.4 }
  return scoreOfRun(screen.run)
}
