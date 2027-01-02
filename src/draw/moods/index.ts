import { aerie } from "./aerie"
import { glasshouse } from "./glasshouse"
import { honeydeep } from "./honeydeep"
import { linen } from "./linen"
import type { Mood } from "./mood"
import { moonless } from "./moonless"
import { night } from "./night"
import { supper } from "./supper"
import { tempest } from "./tempest"
import { tiles } from "./tiles"
import { vellum } from "./vellum"

/** Every mood that a part of the castle can have. */
export const moods = {
  aerie,
  glasshouse,
  honeydeep,
  linen,
  moonless,
  night,
  supper,
  tempest,
  tiles,
  vellum,
} satisfies Record<string, Mood>

export type MoodName = keyof typeof moods
