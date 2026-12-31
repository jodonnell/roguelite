import { aerie } from "./aerie"
import { glasshouse } from "./glasshouse"
import { honeydeep } from "./honeydeep"
import type { Mood } from "./mood"
import { night } from "./night"
import { supper } from "./supper"
import { tempest } from "./tempest"

/** Every mood that a part of the castle can have. */
export const moods = {
  aerie,
  glasshouse,
  honeydeep,
  night,
  supper,
  tempest,
} satisfies Record<string, Mood>

export type MoodName = keyof typeof moods
