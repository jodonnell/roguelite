import type { Gem } from "./jewel"

/** Gems that figures are cut from, from their depths to where they are hot. */
export const RAMPS = {
  /** Old bronze that was polished: yellow, and not orange. */
  brass: ["#62330a", "#c6841a", "#f9c33a", "#fff3b6"],
  topaz: ["#6b2f0c", "#cf7d1f", "#ffb93e", "#fff0b4"],
  bronze: ["#452a0c", "#94641a", "#d9a02e", "#ffeca0"],
  gold: ["#8a4710", "#e39a24", "#ffd35a", "#fffbd8"],
  emerald: ["#053640", "#0d7d7c", "#2cc0ae", "#c0ffe8"],
  verdigris: ["#0b3f46", "#1f8f86", "#58d8b8", "#d8fff0"],
  amethyst: ["#250d50", "#6128ac", "#a955ee", "#f0ccff"],
  plum: ["#200833", "#521a6c", "#95379f", "#efb0ea"],
  petal: ["#6a2f9c", "#c07ae0", "#f3c4ff", "#fff6ff"],
  peridot: ["#3c5c0a", "#93c722", "#d9fb58", "#fdffd8"],
  sapphire: ["#08124a", "#173f9c", "#3683e6", "#bfeaff"],
  peacock: ["#052c46", "#0a6a86", "#22b6b4", "#c0fff0"],
  moon: ["#5a6c98", "#a9c0e0", "#e8f4ff", "#ffffff"],
  pearl: ["#8f6a56", "#dfbf96", "#fff0cf", "#fffef2"],
  ember: ["#24083a", "#7a1770", "#dd3f86", "#ffc27a"],
  opal: ["#4c1030", "#b93f1c", "#ff8222", "#ffe08c"],
  flesh: ["#4a1c22", "#a4552f", "#e6935a", "#ffdcae"],
  smoke: ["#1d0d10", "#5a2f20", "#a0623a", "#efc08c"],
  dusk: ["#120a34", "#352478", "#6550c8", "#cfc4ff"],
  night: ["#080411", "#160d30", "#2c1d5c", "#5c4aac"],
  amber: ["#b0480c", "#ffa01e", "#ffe070", "#fffdea"],
} as const satisfies Record<string, Gem["ramp"]>

/** What the depths of a hood are. */
export const HOLLOW: Gem = {
  ramp: RAMPS.night,
  style: "dome",
  light: 0.12,
  shine: 0.12,
  glow: 0,
}

/** Light itself, as in eyes and lanterns. */
export const lit = (ramp: Gem["ramp"], light = 0.95): Gem => ({
  ramp,
  style: "dome",
  round: 0.2,
  light,
  shine: 0.2,
  glow: 0.75,
  isPlain: true,
})
