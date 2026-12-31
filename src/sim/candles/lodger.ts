import type { Room, Run } from "@/src/sim/state"
import { freeHall } from "@/src/sim/way"
import type { Candle } from "./candle"
import { tellOf } from "./candles"

/** A lodger has only so much of the health of a lord in its own castle. */
const HEALTH_PART = 0.6

/** Its hall, and one storey more behind it, are built in `castle.ts`. */
export const lodger: Candle = {
  name: "The Lodger’s Candle",
  rule: "One more storey wakes. A second lord lodges on the way there, and sits on a hoard.",
  riches: 0.05,
  flame: "#7ad0ff",
}

export const moveIn = (room: Room) => {
  for (const lord of room.foes) {
    lord.health = Math.ceil(lord.health * HEALTH_PART)
  }
}

/** It has fallen. The way on is free, and its rent stands in the middle. */
export const moveOut = (run: Run) => {
  const hoard = freeHall(run)
  if (hoard) tellOf(run, "lodger", "leaves", hoard)
}
