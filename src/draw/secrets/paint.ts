import type { Painted } from "../glass/brush"

/** What the things of the secrets are made of, as the figures are painted. */
export const GILT: Painted = { deep: "#7a3040", high: "#ffe894", round: 6 }
export const PLINTH: Painted = {
  deep: "#28104c",
  high: "#d0a0f0",
  round: 8,
  hatch: 0.12,
}
export const STEEL: Painted = {
  deep: "#343c8c",
  high: "#f2f0ff",
  round: 16,
  hatch: 0.12,
}
/** Opal is calm: hardly any shadow is in it. */
export const MILK: Painted = {
  deep: "#7a62c4",
  high: "#fffbe4",
  round: 9,
  relief: 0.6,
  depth: 0.55,
}
/** What the small ones are made of. */
export const TIMBER: Painted = {
  deep: "#3a1a44",
  high: "#f2b888",
  round: 8,
  hatch: 0.16,
}
export const CHINA: Painted = {
  deep: "#6a78c0",
  high: "#ffffff",
  round: 12,
  relief: 0.9,
}
