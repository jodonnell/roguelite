import type { Tools } from "../show"

/* What the antics of several foes have in common. */

export type At = Readonly<{ x: number; y: number }>

/** What a foe does beside its moods, by the word that it has for it. */
export type Antics = Readonly<Record<string, (at: At, tools: Tools) => void>>

export const CREAM = "#fff2d0"
export const SAYS = { color: "#dfe9ff", size: 0.85 }
export const FIRE = ["#ffb03a", "#fff0a0", "#ff8a2e"]
export const SOOT = ["#6a5a8a", "#a89ac0", "#4a3a6a"]
export const footOf = ({ x, y }: At) => ({ x, y: y + 92 })
