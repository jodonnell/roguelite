import { debugPlaces, STRENGTHS, type Strength } from "@/src/sim/debug"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { createMeetingDesk, type Meeting, type MeetingDesk } from "./meeting"
import type { SaveStorage } from "./save"

/*
 * The debug page, for whoever makes the game: where to go, and as whom. Such a run has
 * nothing to do with the save. What was chosen last is kept beside it.
 */

export type DebugChoice = Readonly<{
  /** The `id` of a place: see `src/sim/debug.ts`. */
  place: string
  strength: Strength
  hero: HeroName
  cannotFall: boolean
  /** Whom one meets there, in a room of its own: see `meeting.ts`. */
  monster?: Meeting
}>

/** In the last row of places: it leads to the page of all monsters. */
export const MONSTERS = "monsters"

/** Rows of things to choose from. The first ones are places, and lead there. */
type Row = Readonly<{
  sets: keyof DebugChoice
  values: readonly DebugChoice[keyof DebugChoice][]
}>
export const DEBUG_ROWS: readonly Row[] = [
  ...debugPlaces.map((places, i): Row => ({
    sets: "place",
    values: [
      ...places.map(({ id }) => id),
      ...(i === debugPlaces.length - 1 ? [MONSTERS] : []),
    ],
  })),
  { sets: "strength", values: STRENGTHS },
  { sets: "hero", values: Object.keys(heroes) as HeroName[] },
  { sets: "cannotFall", values: [false, true] },
]

const KEY = "debug"
const FIRST: DebugChoice = {
  place: debugPlaces[0][0].id,
  strength: "right",
  hero: "bellguard",
  cannotFall: false,
}

const load = (storage: SaveStorage): DebugChoice => {
  try {
    const kept = JSON.parse(storage.getItem(KEY) ?? "{}") as DebugChoice
    const choice = { ...FIRST, ...kept }
    const isKnown = (sets: keyof DebugChoice) =>
      DEBUG_ROWS.some(
        (row) => row.sets === sets && row.values.includes(choice[sets]),
      )
    const all = Object.keys(FIRST) as (keyof DebugChoice)[]
    return all.every(isKnown) ? choice : FIRST
  } catch {
    return FIRST
  }
}

export type DebugDesk = Readonly<{
  readonly choice: DebugChoice
  /** Where the keys are. In a row of places, that alone chooses nothing yet. */
  readonly at: Readonly<{ row: number; column: number }>
  /** What one gets by going now: the place that the keys are at, or else the last one. */
  readonly next: DebugChoice
  move: (right: number, down: number) => void
  pointAt: (row: number, column: number) => void
  /** Takes what the keys are at. */
  take: () => void
  /** The page of all monsters. */
  meeting: MeetingDesk
}>

export const createDebugDesk = (storage: SaveStorage): DebugDesk => {
  let choice = load(storage)
  const columnIn = (row: number) =>
    DEBUG_ROWS[row].values.indexOf(choice[DEBUG_ROWS[row].sets])
  let row = DEBUG_ROWS.findIndex((_, i) => columnIn(i) >= 0)
  let column = columnIn(row)

  const nextOf = (): DebugChoice => {
    const { sets, values } = DEBUG_ROWS[row]
    return { ...choice, [sets]: values[column] }
  }
  const take = () => {
    choice = nextOf()
    try {
      storage.setItem(KEY, JSON.stringify(choice))
    } catch {
      // Then it is kept until the page is closed.
    }
  }
  return {
    meeting: createMeetingDesk(),
    get choice() {
      return choice
    },
    get at() {
      return { row, column }
    },
    get next() {
      return nextOf()
    },
    move(right, down) {
      const wasPlace = DEBUG_ROWS[row].sets === "place"
      row = (row + down + DEBUG_ROWS.length) % DEBUG_ROWS.length
      const { sets, values } = DEBUG_ROWS[row]
      const last = values.length - 1
      if (down) {
        // Among the places, it goes straight up and down.
        const chosen = columnIn(row)
        const straight = wasPlace ? Math.min(column, last) : Math.max(0, chosen)
        column = sets === "place" ? straight : chosen
      }
      if (!right) return
      column = (column + right + values.length) % values.length
      if (sets !== "place") take()
    },
    pointAt(toRow, toColumn) {
      row = toRow
      column = toColumn
    },
    take,
  }
}

/** A debug run in which one meets a monster, as strong as is right for its part. */
export const meetingWith = (
  monster: Meeting,
  { hero }: Pick<DebugChoice, "hero">,
): DebugChoice => ({
  place: debugPlaces[monster.part][0].id,
  strength: "right",
  hero,
  cannotFall: false,
  monster,
})
