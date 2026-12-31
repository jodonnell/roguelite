import { aerie } from "./aerie"
import { glasshouse } from "./glasshouse"
import { honeydeep } from "./honeydeep"
import { linen } from "./linen"
import type { Mood } from "./mood"
import { night } from "./night"
import { supper } from "./supper"
import { tempest } from "./tempest"
import { tiles } from "./tiles"

/** Every mood that a part of the castle can have. */
export const moods = {
  aerie,
  glasshouse,
  honeydeep,
  linen,
  night,
  supper,
  tempest,
  tiles,
} satisfies Record<string, Mood>

export type MoodName = keyof typeof moods
