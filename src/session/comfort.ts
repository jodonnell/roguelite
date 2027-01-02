import { type Help, NO_HELP } from "@/src/sim/help"
import type { SaveStorage } from "./save"

/** All that can be chosen, and in which order. */
export const COMFORT_CHOICES = {
  shake: ["full", "less", "none"],
  flashes: ["full", "fewer"],
  danger: ["glow", "thorns"],
  words: ["usual", "larger"],
  numbers: ["shown", "hidden"],
  rumble: ["full", "less", "none"],
  harm: ["whole", "half", "quarter"],
  foes: ["quick", "slower", "slowest"],
  counts: ["yes", "no"],
} as const

export type ComfortRow = keyof typeof COMFORT_CHOICES
type Choices = Readonly<{
  [Row in ComfortRow]: (typeof COMFORT_CHOICES)[Row][number]
}>

/** What they come to. At 1, or shown, all is as it was made. */
const AMOUNTS = {
  shake: { full: 1, less: 0.4, none: 0 },
  flashes: { full: 1, fewer: 0.25 },
  words: { usual: 1, larger: 1.25 },
  rumble: { full: 1, less: 0.45, none: 0 },
  harm: { whole: 1, half: 0.5, quarter: 0.25 },
  foes: { quick: 1, slower: 0.8, slowest: 0.6 },
} as const

export type Comfort = Readonly<{
  readonly choices: Choices
  /** From 0 to 1: how much there is of each, for whoever draws. */
  readonly shake: number
  readonly flashes: number
  readonly rumble: number
  /** How many times as large small words are, and the numbers of a fight. */
  readonly words: number
  /** Whether a blow shows what it takes. */
  readonly numbers: boolean
  /** Whether what strikes is told by its shape too, and not by its glow alone. */
  readonly hasThorns: boolean
  /** Whether it may be counted how the game is played: see `counting.ts`. */
  readonly isCounted: boolean
  /** The easier way, for the rules. */
  readonly help: Help
  /** Chooses by the number of the choice. There is nothing past the ends. */
  choose: (row: ComfortRow, choice: number) => void
}>

const KEY = "comfort"
export const COMFORT_ROWS = Object.keys(COMFORT_CHOICES) as ComfortRow[]

const load = (storage: SaveStorage, isCalm: boolean): Choices => {
  const first: Record<string, string> = {
    ...Object.fromEntries(
      COMFORT_ROWS.map((row) => [row, COMFORT_CHOICES[row][0]]),
    ),
    ...(isCalm ? { shake: "none", flashes: "fewer" } : {}),
  }
  let saved: Partial<Record<string, unknown>> = {}
  try {
    saved = JSON.parse(storage.getItem(KEY) ?? "{}") ?? {}
  } catch {
    // It begins anew.
  }
  const choices = COMFORT_ROWS.map((row) => {
    const all: readonly string[] = COMFORT_CHOICES[row]
    return [row, all.find((choice) => choice === saved[row]) ?? first[row]]
  })
  return Object.fromEntries(choices) as Choices
}

/** Which of its choices a row has now. */
export const choiceOf = ({ choices }: Comfort, row: ComfortRow): number =>
  (COMFORT_CHOICES[row] as readonly string[]).indexOf(choices[row])

/**
 * How the game suits whoever plays it. It is kept apart from the save, as the volume
 * is. `isCalm` is whether the computer was told already that things should move less.
 */
export const createComfort = (
  storage: SaveStorage,
  isCalm = false,
): Comfort => {
  let choices = load(storage, isCalm)
  const choose = (row: ComfortRow, choice: number) => {
    const all: readonly string[] = COMFORT_CHOICES[row]
    if (!(choice in all)) return
    choices = { ...choices, [row]: all[choice] }
    try {
      storage.setItem(KEY, JSON.stringify(choices))
    } catch {
      // It may be full or forbidden. The game goes on without it.
    }
  }
  return {
    get choices() {
      return choices
    },
    get shake() {
      return AMOUNTS.shake[choices.shake]
    },
    get flashes() {
      return AMOUNTS.flashes[choices.flashes]
    },
    get rumble() {
      return AMOUNTS.rumble[choices.rumble]
    },
    get words() {
      return AMOUNTS.words[choices.words]
    },
    get numbers() {
      return choices.numbers === "shown"
    },
    get hasThorns() {
      return choices.danger === "thorns"
    },
    get isCounted() {
      return choices.counts === "yes"
    },
    get help() {
      const { harm, foes } = choices
      if (harm === "whole" && foes === "quick") return NO_HELP
      return { harm: AMOUNTS.harm[harm], pace: AMOUNTS.foes[foes] }
    },
    choose,
  }
}
