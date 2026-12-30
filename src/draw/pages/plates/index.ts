import { emblems } from "./emblems"
import type { Plate } from "./plate"
import { title } from "./title"
import { upgradesPlate } from "./upgrades"

/** Every page of glass, the first to be seen first. */
export const plates = {
  title,
  upgrades: upgradesPlate,
  emblems,
} satisfies Record<string, Plate>

export type PlateName = keyof typeof plates
