import type { Tale } from "@/src/session/belfry"
import type { Screen } from "@/src/session/game"
import { OPENING } from "@/src/session/opening"
import { foes } from "@/src/sim/foes"
import type { Foe, FoeKind } from "@/src/sim/foes/foe"
import { isHuntedHere } from "@/src/sim/hunter/hunter"
import { isHome } from "@/src/sim/legacy"
import { lordDoorIn } from "@/src/sim/lordDoors"
import { isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { type Hunted, huntedIn } from "./hunted"
import type { PieceName } from "./index"
import { lordSoundOf } from "../lords"

/** What is to be played now. */
export type Score = Readonly<{
  piece: PieceName
  /** Which part of it, for the boss: it goes on with each crack. Else 0. */
  part: number
  /** From 0 to 1, how much a fight weighs on it. */
  weight: number
  /** From 0 to 1, how much color there is where it is heard. */
  color: number
  /** The piece before may come to its own end first, as it was won. */
  closes?: true
  /** It doesn't begin yet, and until then there is silence. */
  isStill?: true
  /** The hero has fallen, and the piece ends with that. */
  hasFallen?: true
  /** What there is to be heard of the hunter, where it could be. */
  hunted?: Hunted
}>

const kindOf = ({ kind }: Foe): FoeKind => foes[kind]
const goneOf = (lord: Foe) => 1 - lord.health / kindOf(lord).health

const LAST_PART = 2
/** By then two lords together have lost so much of their health. */
const PAIR_TURNS_AT = 0.4

/** A crack in the bell of one that came alone, and of two, how far both have come. */
const partOf = (lords: readonly Foe[]) => {
  if (lords.some(({ isAlone }) => isAlone)) return LAST_PART
  const gone = lords.reduce((sum, lord) => sum + goneOf(lord), 0)
  const isPairTired = lords.length > 1 && gone / lords.length > PAIR_TURNS_AT
  const cracks = Math.max(...lords.map((lord) => lord.cracks))
  return Math.min(LAST_PART, Math.max(cracks, isPairTired ? 1 : 0))
}

/** How much a fight weighs, and more for each foe, a champion, and a later wave. */
const FOR_FIGHT = 0.35
const FOR_ONE = 0.08
const FOR_CHAMPION = 0.25
const FOR_WAVE = 0.12
const FOR_PART = [0.65, 0.85, 1]

const weightOf = (run: Run) => {
  const { foes: here, siege } = run.rooms[run.at]
  if (isHuntedHere(run)) return 1
  const seen = here.filter((foe) => isInSight(foe, run))
  const isShut = siege?.state === "shut"
  if (seen.length === 0 && !isShut) return 0
  const waves = siege ? siege.count - 1 - siege.waves.length : 0
  const champion = seen.some(({ reign }) => reign) ? FOR_CHAMPION : 0
  const all = FOR_FIGHT + seen.length * FOR_ONE + champion
  return Math.min(1, all + Math.max(0, waves) * FOR_WAVE)
}

/** Whether the hero has ever been in the half that is nearer to the boss. */
const isDeep = ({ castle, rooms }: Run) =>
  castle.rooms.some(
    ({ away }, room) =>
      rooms[room].isVisited && away * 2 >= castle.rooms[castle.boss].away,
  )

/** What each part of the castle sounds like. The first has one half and the other. */
const PLACES: readonly (PieceName | null)[] = [
  null,
  "quietFloor",
  "underRoof",
  "overRoofs",
  "whereWritten",
]

const lordsIn = ({ rooms }: Run, room: number) =>
  rooms[room].foes.filter((foe) => kindOf(foe).isBoss)

/** Nobody has lifted a claw yet: the lord is only looked at. */
const isOnlySeen = (lord: Foe) =>
  lord.mood === "idle" && lord.cracks === 0 && goneOf(lord) <= 0

/** The fight with these, which begins with the first that one of them does. */
const fightWith = (run: Run, lords: readonly Foe[]): Score => {
  const { at, castle, rooms, part, last } = run
  const { color } = rooms[at]
  const piece = lordSoundOf(lords[0].kind)?.piece ?? "boss"
  const still = lords.every(isOnlySeen) && ({ isStill: true } as const)
  const own = { piece, part: partOf(lords), weight: 0, color }
  if (run.ending) return { ...own, hasFallen: true }
  if (piece !== "boss") return { ...own, ...still }
  // The crest is kept for the last lord of all.
  const isLast = part === last && at === castle.boss
  const most = isLast ? LAST_PART : LAST_PART - 1
  const turn = Math.min(most, own.part)
  return { ...own, part: turn, weight: FOR_PART[turn], ...still }
}

const scoreOfRun = (run: Run): Score | null => {
  if (isHome(run)) return homeOf(run)
  const { at, castle, rooms, part } = run
  const lords = lordsIn(run, at)
  if (lords.length > 0) return fightWith(run, lords)
  if (run.ending) return null
  // Only the bell of the basket is heard, until it goes up.
  if (run.homeward.ride) return { ...CAME_HOME, isStill: true }
  const door = lordDoorIn(run)
  const behind = door?.state === "opening" ? lordsIn(run, door.to) : []
  // It falls silent as the great door opens, and until the lord stirs.
  if (behind.length > 0) return { ...fightWith(run, behind), isStill: true }
  const isBefore = door?.to === castle.boss && door.state === "shut"
  const place = PLACES[part] ?? (isDeep(run) ? "deeper" : "castle")
  const rises = { piece: PLACES[part] ?? "castle", part: 1 } as const
  const hunted = huntedIn(run)
  const weight = weightOf(run)
  const isHall = at === castle.boss || at === castle.lodger
  const isQuiet = isHall && weight === 0 && hunted.looms < 1
  return {
    ...(isBefore ? rises : { piece: place, part: 0 }),
    weight,
    hunted,
    color: rooms[at].color,
    closes: true,
    // In the hall of a lord that has fallen, nothing new begins.
    ...(isQuiet && { isStill: true }),
  }
}

const PAGES: Score = { piece: "pages", part: 0, weight: 0, color: 1 }
const HOME: Score = { ...PAGES, piece: "home", closes: true }
const CAME_HOME: Score = { ...PAGES, piece: "cameHome" }
/** In the belfry it turns to the light as the last pane lights up, however long that took. */
const belfryOf = ({ beats }: Tale, steps: number): Score => {
  const isAlight = beats.some(({ what, to }) => what === "last" && steps >= to)
  return { ...PAGES, piece: "end", part: isAlight ? 1 : 0 }
}
/** By a win, or by one of the ways home that there are before that. */
const homeOf = ({ ending }: Run) => (ending === "home" ? CAME_HOME : HOME)

/** The music for what is shown, or null for silence. */
export const scoreOf = (screen: Screen): Score | null => {
  switch (screen.name) {
    case "opening":
      // The first toll puts an end to it.
      return screen.steps < OPENING.tolls[0] ? PAGES : null
    case "run":
      return scoreOfRun(screen.run)
    case "belfry":
      return belfryOf(screen.tale, screen.steps)
    case "ending":
      return HOME
    case "summary":
      return isHome(screen.run) ? homeOf(screen.run) : PAGES
    default:
      return PAGES
  }
}
