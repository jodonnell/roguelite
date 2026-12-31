import type { SetName } from "@/src/sim/gear"
import type { Material } from "@/src/sim/gear/materials"

/** The light of each set. None of them is red, as that is for danger. */
export const SET_COLORS: Readonly<Record<SetName, readonly string[]>> = {
  nightPorter: ["#4fcfa0", "#b8f5d8", "#2f9a80"],
  latePost: ["#6fc0ff", "#d4eeff", "#3f8ff0"],
  sundayBell: ["#ffb04a", "#ffe2a8", "#e08a2e"],
  lamplighter: ["#d9f27a", "#f6ffcc", "#9ac83a"],
  lastFair: ["#ff94d4", "#ffd8f0", "#e05ab0"],
  smallHours: ["#aaa2ff", "#e2deff", "#7a6af0"],
}

/** What each tier shines in: lead, brass, silver, amethyst and starlight. */
export const TIER_COLORS: readonly (readonly string[])[] = [
  ["#8fa3bc", "#c0cddc", "#6a7c94"],
  ["#ffc247", "#ffe6a0", "#d8902a"],
  ["#dcecff", "#ffffff", "#a4bcd8"],
  ["#b777ff", "#e4c8ff", "#8a45e0"],
  ["#bff0ff", "#ffeab0", "#ffc8f0"],
]

export const MATERIAL_COLORS: Readonly<Record<Material, readonly string[]>> = {
  glass: ["#6fe0e8", "#d0fbff"],
  lead: ["#8f9db4", "#ccd6e6"],
  wax: ["#ffe2a8", "#fff6dc"],
  brass: ["#ffbe3c", "#ffe89a"],
  thread: ["#c08aff", "#ecd8ff"],
}
