import type { MoodName } from "./moods"

/*
 * How each part of the castle looks. A part that has no line of its own yet takes one
 * of those before it.
 */

type Look = Readonly<{
  /** Rooms take these in turn, the farther in. No two parts have the same. */
  moods: readonly MoodName[]
  /** Its walls and its light, on the page that leads into it. */
  glass: readonly string[]
  light: readonly string[]
}>

const LOOKS: readonly [Look, ...Look[]] = [
  // Fire, bread and honey
  {
    moods: ["supper", "honeydeep"],
    glass: ["#8a4a3e", "#9a5a3e", "#7a3f4a"],
    light: ["#ffc25a", "#ffa94a", "#ffd886"],
  },
  // A library at midnight
  {
    moods: ["night"],
    glass: ["#2c4aa4", "#33589e", "#363f98"],
    light: ["#8ad4ff", "#a4e0ff", "#c4e6ff"],
  },
  // Up where the wind gets in
  {
    moods: ["linen", "aerie"],
    glass: ["#a0587c", "#ae6a8a", "#8c4c74"],
    light: ["#ffd0ea", "#f2e4ff", "#ffe6c0"],
  },
  // Old copper and moonlight, with nothing over it any more
  {
    moods: ["tiles"],
    glass: ["#1f6b45", "#2c7c50", "#1b5c42"],
    light: ["#bdf2a4", "#fff2c0", "#a4e0a0"],
  },
  // Ivory and ink, by a green lamp
  {
    moods: ["vellum"],
    glass: ["#4e7a2c", "#5e8a3a", "#416a30"],
    light: ["#fff0c8", "#f0dcaa", "#ffe4b4"],
  },
]

const COUNTED = ["first", "second", "third", "fourth", "fifth", "sixth"]
/** Which part it is, in words. */
export const ordinalOf = (part: number): string => COUNTED[part] ?? "next"

export const looksOf = (part: number): Look => LOOKS[part % LOOKS.length]
