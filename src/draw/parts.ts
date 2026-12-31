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
    glass: ["#2c4aa4", "#33589e", "#363f98"],
    light: ["#8ad4ff", "#a4e0ff", "#c4e6ff"],
  },
  // Up where the wind gets in
  {
    moods: ["linen", "aerie"],
    glass: ["#a0587c", "#ae6a8a", "#8c4c74"],
    light: ["#ffd0ea", "#f2e4ff", "#ffe6c0"],
  },
  // Slate and starlight, with nothing over it any more
  {
    moods: ["tiles"],
    glass: ["#1c7674", "#2a8480", "#1c6472"],
    light: ["#d8ecff", "#fff2c0", "#c0dcf4"],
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
