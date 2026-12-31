import type { SaveStorage } from "./save"

/** How far the picture shakes, and how bright flashes are. */
type Choices = Readonly<{
  shake: "full" | "less" | "none"
  flashes: "full" | "fewer"
}>
export type ComfortRow = keyof Choices

export type Comfort = Readonly<{
  readonly choices: Choices
  /** From 0 to 1: how much there is of each, for whoever draws. */
  readonly shake: number
  readonly flashes: number
  /** Goes on to the next choice of a row, and after the last to the first. */
  chooseNext: (row: ComfortRow) => void
}>

/** All that can be chosen, for a page that shows it. */
export const COMFORT_CHOICES = {
  shake: ["full", "less", "none"],
  flashes: ["full", "fewer"],
} as const satisfies {
  [Row in ComfortRow]: readonly Choices[Row][]
}

const AMOUNTS = {
  shake: { full: 1, less: 0.4, none: 0 },
  flashes: { full: 1, fewer: 0.25 },
} as const

const KEY = "comfort"

const load = (storage: SaveStorage, isCalm: boolean): Choices => {
  const first: Choices = isCalm
    ? { shake: "none", flashes: "fewer" }
    : { shake: "full", flashes: "full" }
  try {
    const saved = JSON.parse(storage.getItem(KEY) ?? "{}")
    const { shake, flashes } = COMFORT_CHOICES
    return {
      shake: shake.find((choice) => choice === saved.shake) ?? first.shake,
      flashes:
        flashes.find((choice) => choice === saved.flashes) ?? first.flashes,
    }
  } catch {
    return first
  }
}

const after = <Choice>(all: readonly Choice[], now: Choice): Choice =>
  all[(all.indexOf(now) + 1) % all.length]

/**
 * Less shaking and fewer flashes, for eyes that don't like them. Kept apart from
 * the save, as the volume is. `isCalm` is whether the computer was told already
 * that things should move less.
 */
export const createComfort = (
  storage: SaveStorage,
  isCalm = false,
): Comfort => {
  let choices = load(storage, isCalm)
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
    chooseNext(row) {
      choices =
        row === "shake"
          ? {
              ...choices,
              shake: after(COMFORT_CHOICES.shake, choices.shake),
            }
          : {
              ...choices,
              flashes: after(COMFORT_CHOICES.flashes, choices.flashes),
            }
      try {
        storage.setItem(KEY, JSON.stringify(choices))
      } catch {
        // It may be full or forbidden. The game goes on without it.
      }
    },
  }
}
