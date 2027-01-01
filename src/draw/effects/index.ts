import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { candles } from "./candles"
import { anticShows } from "./antics"
import { falls } from "./falls"
import { feats } from "./feats"
import { fights } from "./fights"
import { finds } from "./finds"
import { foes } from "./foes"
import { fun } from "./fun"
import { folk } from "./folk"
import { gear } from "./gear"
import { hits } from "./hits"
import { hunter } from "./hunter"
import { loot } from "./loot"
import { kin } from "./kin"
import { lucky } from "./lucky"
import { moves } from "./moves"
import { promises } from "./promises"
import { quirks } from "./quirks"
import { rooms } from "./rooms"
import { secrets } from "./secrets"
import { lowSecrets } from "./lowSecrets"
import type { Shows, Tools } from "./show"
import { tallboyar } from "./tallboyar"
import { traps } from "./traps"
import { spells } from "./spells"
import { upgrades } from "./upgrades"
import { weapons } from "./weapons"
import { wild } from "./wild"

const nothing = () => {}
const AVENGED = ["#ffd45a", "#fff3b0", "#f0a030"]

const shows: Shows = {
  ...candles,
  ...anticShows,
  ...falls,
  ...feats,
  ...fights,
  ...finds,
  ...foes,
  ...fun,
  ...folk,
  ...gear,
  ...hits,
  ...hunter,
  ...loot,
  ...kin,
  ...lucky,
  ...moves,
  ...promises,
  ...quirks,
  ...rooms,
  ...secrets,
  ...tallboyar,
  ...lowSecrets,
  ...traps,
  ...spells,
  ...upgrades,
  ...weapons,
  ...wild,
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
  // It is seen in how it lifts its crown, and written over it.
  hails: nothing,
  // The gates tell of it, in `siege.ts`.
  followed: nothing,
  // What is said of it is in `revenge/recalls.ts`.
  revenge({ what, x, y }, { ring, glow, burst, beams }) {
    if (what !== "avenged") return
    const at = { x, y }
    ring(at, 200, AVENGED, 30)
    glow(at, 260, "#ffd45a", 46)
    beams(at, 300, AVENGED, 46)
    burst(at, { count: 22, colors: AVENGED, speed: 10, size: 18 })
  },
  // A banner says it, and rings show where.
  waveComes: nothing,
  fellOff({ x, y }, { burst, ring }) {
    const colors = ["#cfe6ff", "#9fb8ff", "#f4ecff"]
    burst({ x, y: y - 40 }, { count: 14, colors, speed: 7, size: 20 })
    ring({ x, y: y - 20 }, 90, colors, 22)
  },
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
