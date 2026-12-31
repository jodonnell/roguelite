import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { candles } from "./candles"
import { anticShows } from "./antics"
import { falls } from "./falls"
import { fights } from "./fights"
import { finds } from "./finds"
import { foes } from "./foes"
import { folk } from "./folk"
import { gear } from "./gear"
import { happenings } from "./happenings"
import { hits } from "./hits"
import { loot } from "./loot"
import { moves } from "./moves"
import { quirks } from "./quirks"
import { rooms } from "./rooms"
import { secrets } from "./secrets"
import type { Shows, Tools } from "./show"
import { traps } from "./traps"
import { spells } from "./spells"
import { upgrades } from "./upgrades"
import { weapons } from "./weapons"

const nothing = () => {}

const shows: Shows = {
  ...candles,
  ...anticShows,
  ...falls,
  ...fights,
  ...finds,
  ...foes,
  ...folk,
  ...gear,
  ...happenings,
  ...hits,
  ...loot,
  ...moves,
  ...quirks,
  ...rooms,
  ...secrets,
  ...traps,
  ...spells,
  ...upgrades,
  ...weapons,
  // They are heard, or seen in the hero and on the cards.
  swing: nothing,
  sweep({ what }, { shakeBy }) {
    if (what === "flings") shakeBy(7)
  },
  cards: nothing,
  browse: nothing,
  tooDear: nothing,
  // A card in the corner says it.
  deed: nothing,
  // A banner says it, and rings show where.
  waveComes: nothing,
  // The spikes show it themselves.
  spikesFold: nothing,
}

export const showEvent = (event: GameEvent, tools: Tools, run: Run) => {
  const show = shows[event.type] as (
    event: GameEvent,
    tools: Tools,
    run: Run,
  ) => void
  show(event, tools, run)
}
