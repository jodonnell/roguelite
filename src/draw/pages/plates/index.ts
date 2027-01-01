import { belfryPlate } from "./belfry"
import { bindingsPlate } from "./bindings"
import { cardsPlate } from "./cards"
import { chroniclePlate } from "./chronicle"
import { dailyPlate } from "./daily"
import { endingPlate } from "./ending"
import { family } from "./family"
import { gatePlate } from "./gate"
import { ringersPlate } from "./ringers"
import { opening } from "./opening"
import { homecomingPlate } from "./homecoming"
import { optionsPlate } from "./options"
import { pause } from "./pause"
import { passagePlate } from "./passage"
import type { Plate } from "./plate"
import { title } from "./title"
import { upgradesPlate } from "./upgrades"
import { wardrobePlate } from "./wardrobe"

/** Every page of glass, the first to be seen first. */
export const plates = {
  title,
  opening,
  ringers: ringersPlate,
  upgrades: upgradesPlate,
  wardrobe: wardrobePlate,
  summary: family,
  pause,
  cards: cardsPlate,
  options: optionsPlate,
  bindings: bindingsPlate,
  gate: gatePlate,
  passage: passagePlate,
  chronicle: chroniclePlate,
  daily: dailyPlate,
  ending: endingPlate,
  belfry: belfryPlate,
  homecoming: homecomingPlate,
} satisfies Record<string, Plate>

export type PlateName = keyof typeof plates
