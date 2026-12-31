import type { Blow } from "@/src/sim/heroes/knacks/knack"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { middleOf, show } from "./around"

/** For so long a foe still feels the other hand. */
const HEARD_STEPS = 180
const RINGS_WITHIN = 260
const RINGS_PART = 0.5

const handOf = ({ kind, isOfKnack }: Blow) =>
  kind === "knack" || isOfKnack
    ? "knack"
    : kind === "shot" || kind === "find"
      ? null
      : "weapon"

/** Whether this blow answers one of the other hand. It is noted for the next. */
export const isAnswer = ({ stats, step }: Run, blow: Blow): boolean => {
  const hand = handOf(blow)
  if (stats.duet === 0 || !hand) return false
  const { foe } = blow
  const last = foe.touch
  foe.touch = { hand, step }
  return !!last && last.hand !== hand && step - last.step <= HEARD_STEPS
}

/** Whoever stands around hears it as well. */
export const ringDuet = (run: Run, { foe, damage }: Blow) => {
  const { duetRings } = run.stats
  const at = middleOf(foe)
  show(run, "duet", "answer", at, duetRings ? RINGS_WITHIN : 0)
  if (!duetRings) return
  for (const other of run.rooms[run.at].foes) {
    if (other === foe) continue
    if (Math.hypot(other.x - foe.x, other.y - foe.y) > RINGS_WITHIN) continue
    hurtFoe(run, other, damage * RINGS_PART, other.x < foe.x ? -1 : 1)
  }
}
