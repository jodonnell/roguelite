import type { Run } from "@/src/sim/state"
import { type Deed, gold, hasWon, health, thrift } from "./deed"

const RISEN = 5
const TAKEN_BACK = 60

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
  halfAChandelier: {
    name: "Half a Chandelier",
    how: "Win with five candles at the gate.",
    reward: health(6),
    inRun: winsWith(5),
  },
  goodNight: {
    name: "Good Night, Castle",
    how: "Win with all ten candles at the gate.",
    reward: { type: "last", name: "Everlight" },
    inRun: winsWith(10),
  },
  twiceTold: {
    name: "A Twice-Told Tale",
    how: `Win though ${RISEN} foes got up again.`,
    reward: gold(120),
    inRun: (run, { risen }) => hasWon(run) && risen >= RISEN,
  },
  familyMatters: {
    name: "Family Matters",
    how: `Take ${TAKEN_BACK} gold back from cousin Grabbeth.`,
    reward: thrift(3),
    inRun: (_, { mostTakenBack }) => mostTakenBack >= TAKEN_BACK,
  },
  offTheMenu: {
    name: "Off the Menu",
    how: "Win without one bite from the hungry room.",
    reward: { type: "first", name: "Morsel" },
    inRun: (run, { bites }) =>
      hasWon(run) && bites === 0 && run.candles.lit.includes("hungryRoom"),
  },
} satisfies Record<string, Deed>
