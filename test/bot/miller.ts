import type { Box } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { blowStats, type Hero, startMove } from "@/src/sim/hero"
import { brace, stageNow } from "@/src/sim/heroes/styles/miller"
import {
  isSmall,
  QUAKE_PART,
  quakeBox,
  ROLL_PART,
  rollBox,
} from "@/src/sim/juggernaut"
import { type Plan, SACKS } from "./plan"
import type { Run } from "@/src/sim/state"

/** What a bot thinks that the miller's weight will do in a step. */
type Weight = Readonly<{
  /** What it hits besides his swing, and how hard. */
  blow: Readonly<{ box: Box; damage: number }> | null
  /** Nothing guards against it. */
  isMighty: boolean
  isRolledOver: (foe: Foe) => boolean
  /** He bounces off whoever is too heavy to roll over. */
  stopAt: (foe: Foe) => void
}>

const NOTHING: Weight = {
  blow: null,
  isMighty: false,
  isRolledOver: () => false,
  stopAt: () => {},
}

/** What he may do with the flour that he has on him. */
export const sacksIn = ({ hero: { knack } }: Run): readonly Plan[] =>
  knack?.of === "miller" && knack.handfuls > 0 ? SACKS : []

/** A lord in whose face it goes up is stopped, and open for a while. */
const BACKFIRES_WORTH = 12
export const backfiresIn = ({ events }: Run) =>
  events.some((one) => one.type === "knack" && one.what === "backfires")
    ? BACKFIRES_WORTH
    : 0

/** What gets through to him of a hit, which winds his stone up in full if it is up. */
export const bracedFor = (run: Run, hero: Hero): number => {
  const { steadiness } = blowStats(hero, run.stats)
  return brace({ ...run, hero }) ? 1 - steadiness : 1
}

export const weightOf = (run: Run, hero: Hero): Weight => {
  const { stats } = run
  if (hero.move === "dash" && stats.ownDash === "miller") {
    const damage = stats.damage * ROLL_PART
    return {
      ...NOTHING,
      blow: { box: rollBox(hero), damage },
      isRolledOver: isSmall,
      stopAt(foe) {
        if (isSmall(foe)) return
        startMove(hero, "free")
        hero.vx = -hero.facing * 7
        hero.vy = -7
        hero.isGrounded = false
        hero.safeSteps = 20
      },
    }
  }
  if (stageNow({ ...run, hero }) !== "quake") return NOTHING
  // The floor shakes once, as the stone comes down.
  const isDown =
    hero.isGrounded && hero.moveSteps === blowStats(hero, stats).windup
  return {
    ...NOTHING,
    isMighty: true,
    blow: isDown
      ? { box: quakeBox(hero), damage: stats.damage * QUAKE_PART }
      : null,
  }
}
