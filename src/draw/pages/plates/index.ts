import { bindingsPlate } from "./bindings"
import { cardsPlate } from "./cards"
import { emblems } from "./emblems"
import { family } from "./family"
import { heirsPlate } from "./heirs"
import { keepPlate } from "./keep"
import { opening } from "./opening"
import { optionsPlate } from "./options"
import { pause } from "./pause"
import type { Plate } from "./plate"
import { title } from "./title"
import { upgradesPlate } from "./upgrades"
import { wardrobePlate } from "./wardrobe"

/** Every page of glass, the first to be seen first. */
export const plates = {
  title,
  opening,
  heirs: heirsPlate,
  upgrades: upgradesPlate,
  emblems,
  wardrobe: wardrobePlate,
  keep: keepPlate,
  summary: family,
  pause,
  cards: cardsPlate,
  options: optionsPlate,
  bindings: bindingsPlate,
} satisfies Record<string, Plate>

export type PlateName = keyof typeof plates
