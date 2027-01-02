import type { Mood } from "./mood"
import { cutNight, tiles } from "./tiles"

/** The same night over the roofs, for the one hall where the moon is somewhere else. */
export const moonless: Mood = { ...tiles, sky: cutNight }
