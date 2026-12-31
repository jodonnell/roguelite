import type { Box } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { blowStats, type Hero, startMove } from "@/src/sim/hero"
import { stageNow } from "@/src/sim/heroes/styles/miller"
import {
  isSmall,
  QUAKE_PART,
  quakeBox,
  ROLL_PART,
  rollBox,
} from "@/src/sim/juggernaut"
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
