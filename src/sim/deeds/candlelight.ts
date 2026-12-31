import type { Run } from "@/src/sim/state"
import { type Deed, gold, hasWon } from "./deed"

const winsWith = (count: number) => (run: Run) =>
  hasWon(run) && run.candles.lit.length >= count

/** What is done by the light of the candles at the gate. */
export const candlelight = {
  firstLight: {
    name: "First Light",
    how: "Win with a candle at the gate.",
    reward: gold(100),
    inRun: winsWith(1),
  },
  goodNight: {
    name: "Good Night, Castle",
    how: "Win with all ten candles at the gate.",
    reward: { type: "last", name: "Everlight" },
    inRun: winsWith(10),
  },
  offTheMenu: {
    name: "Off the Menu",
    how: "Win without one bite from the hungry room.",
    reward: { type: "first", name: "Morsel" },
    inRun: (run, { bites }) =>
      hasWon(run) && bites === 0 && run.candles.lit.includes("hungryRoom"),
  },
} satisfies Record<string, Deed>
