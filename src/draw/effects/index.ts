import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { candles } from "./candles"
import { anticShows } from "./antics"
import { falls } from "./falls"
import { feats } from "./feats"
import { fights } from "./fights"
import { finds } from "./finds"
import { foes } from "./foes"
import { folk } from "./folk"
import { gear } from "./gear"
import { hits } from "./hits"
import { hunter } from "./hunter"
import { loot } from "./loot"
import { moves } from "./moves"
import { quirks } from "./quirks"
import { rooms } from "./rooms"
import { secrets } from "./secrets"
import { lowSecrets } from "./lowSecrets"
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
  ...feats,
  ...fights,
  ...finds,
  ...foes,
  ...folk,
  ...gear,
  ...hits,
  ...hunter,
  ...loot,
  ...moves,
  ...quirks,
  ...rooms,
  ...secrets,
  ...lowSecrets,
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
  // It has a view of its own: see `draw/fun/`.
  fun: nothing,
  browse: nothing,
  tooDear: nothing,
  // A card in the corner says it.
  deed: nothing,
  // It is seen in how it lifts its crown, and written over it.
  hails: nothing,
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
