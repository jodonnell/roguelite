import { kindOf } from "@/src/sim/stepFoes"
import type { Foe } from "./foe"

/*
 * When a blow no longer stops a foe in what it does. Its red stays on then, whatever
 * hits it: if the red goes out it was stopped, and if it stays one had better get away.
 */

/** How long a foe reels from a blow. */
export const STUN_STEPS = 16
/**
 * It reels from no more than so many blows before it has struck in its turn. Or nobody
 * had to do more than hit without end.
 */
const REELS_FOR = 3 * STUN_STEPS

/** Whether it has reeled often enough. It goes on until it has struck. */
export const isStubborn = ({ reeled, mood }: Foe): boolean =>
  reeled >= REELS_FOR && mood !== "rest"

/** Whether it goes through with its first attack, whatever hits it: see `isEager`. */
const isFirstGo = ({ kind, mood, strikes, reign, bond }: Foe) =>
  !reign &&
  !bond &&
  strikes === 0 &&
  mood === "windup" &&
  !!kindOf(kind).isEager

/** Whether no blow breaks off what it does now. */
export const isBentOnIt = (foe: Foe): boolean =>
  isFirstGo(foe) || isStubborn(foe)
