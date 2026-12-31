import type { Stats } from "@/src/sim/stats"
import type { Shown } from "./upgrade"

type Sort = Readonly<{
  word: string
  of: (stats: Stats) => number
  /** It is said as a part of a hundred. */
  isPart?: boolean
}>

/** What plain strength is called on the page, and where in the stats it is. */
export const NUMBERS: Readonly<Record<Shown, Sort>> = {
  damage: { word: "Damage", of: ({ damage }) => damage },
  health: { word: "Health", of: ({ health }) => health },
  harm: { word: "Damage taken", of: ({ harm }) => harm, isPart: true },
  lucky: { word: "Double blows", of: ({ luck }) => luck, isPart: true },
  mending: {
    word: "Health for each",
    of: ({ healthPerFoe }) => healthPerFoe,
  },
  cakes: { word: "Cakes", of: ({ cakeShare }) => cakeShare, isPart: true },
  gold: { word: "Gold", of: ({ goldShare }) => goldShare, isPart: true },
}

/** A number as it is said: whole if it is large, and else with one digit more. */
export const sayNumber = (shown: Shown, stats: Stats): string => {
  const { of, isPart } = NUMBERS[shown]
  const value = of(stats)
  if (isPart) return `${Math.round(value * 100)}%`
  return String(value < 30 ? Math.round(value * 10) / 10 : Math.round(value))
}
