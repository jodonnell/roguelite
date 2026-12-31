import type { Theme } from "@/src/sim/finds/themes"

/** The color in which each direction is named, wherever one reads of it. */
export const THEME_COLORS: Readonly<Record<Theme, string>> = {
  fire: "#b4f05e",
  crits: "#ffd45e",
  thorns: "#ff9ad0",
  spells: "#c8a4ff",
  helpers: "#8ff0d8",
  crowds: "#9ad4ff",
}
