/** What all of his doors are made of. */
export const WOOD = {
  color: "#2c9c8c",
  deep: "#1c2468",
  high: "#a8f4c0",
} as const
export const BRASS = {
  color: "#e8b84a",
  deep: "#7a3a30",
  high: "#fff2a8",
} as const
export const FRAME = {
  color: "#6a4a9c",
  deep: "#241050",
  high: "#c8a8ff",
} as const

type Tone = Readonly<{ deep: string; high: string }>
/** A tone as the painter takes it. */
export const toneOf = ({ deep, high }: Tone, round = 8) => ({
  deep,
  high,
  round,
})
