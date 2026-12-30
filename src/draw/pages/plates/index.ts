import { emblems } from "./emblems"
import { heirsPlate } from "./heirs"
import type { Plate } from "./plate"
import { title } from "./title"
import { upgradesPlate } from "./upgrades"

/** Every page of glass, the first to be seen first. */
export const plates = {
  title,
  heirs: heirsPlate,
  upgrades: upgradesPlate,
  emblems,
} satisfies Record<string, Plate>

export type PlateName = keyof typeof plates
