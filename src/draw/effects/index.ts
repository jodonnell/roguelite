import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { candles } from "./candles"
import { falls } from "./falls"
import { finds } from "./finds"
import { foes } from "./foes"
import { hits } from "./hits"
import { loot } from "./loot"
import { moves } from "./moves"
import { quirks } from "./quirks"
import { rooms } from "./rooms"
import type { Shows, Tools } from "./show"
import { traps } from "./traps"
import { spells } from "./spells"
import { upgrades } from "./upgrades"
import { weapons } from "./weapons"

const nothing = () => {}

const shows: Shows = {
  ...candles,
  ...falls,
  ...finds,
  ...foes,
  ...hits,
  ...loot,
  ...moves,
  ...quirks,
  ...rooms,
  ...traps,
  ...spells,
  ...upgrades,
  ...weapons,
  // They are heard, or seen in the hero and on the cards.
  swing: nothing,
  cards: nothing,
  browse: nothing,
  tooDear: nothing,
  // A card in the corner says it.
  deed: nothing,
  // A banner says it, and rings show where.
  waveComes: nothing,
}

export const showEvent = (event: GameEvent, tools: Tools, run: Run) => {
  const show = shows[event.type] as (
    event: GameEvent,
    tools: Tools,
    run: Run,
  ) => void
  show(event, tools, run)
}
