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
  // Moonlight on plush, and what grows in it
  {
    moods: ["night", "glasshouse"],
    glass: ["#33508e", "#2f5f8a", "#40478e"],
    light: ["#7fe0d2", "#9ad8ff", "#b8f0d8"],
  },
  // Up where the wind gets in
  {
    moods: ["linen", "aerie"],
    glass: ["#7a5a9e", "#8a64a8", "#6a5296"],
    light: ["#ffd0ea", "#f2e4ff", "#ffe6c0"],
  },
  // Slate and starlight, with nothing over it any more
  {
    moods: ["tiles"],
    glass: ["#3f5a72", "#4a6a80", "#465a7e"],
    light: ["#d8ecff", "#fff2c0", "#c0dcf4"],
  },
  // Ivory and ink
  {
    moods: ["vellum"],
    glass: ["#5a4670", "#665078", "#4e3f66"],
    light: ["#fff0c8", "#f0dcaa", "#ffe4b4"],
  },
]

const COUNTED = ["first", "second", "third", "fourth", "fifth", "sixth"]
/** Which part it is, in words. */
export const ordinalOf = (part: number): string => COUNTED[part] ?? "next"

export const looksOf = (part: number): Look => LOOKS[part % LOOKS.length]
