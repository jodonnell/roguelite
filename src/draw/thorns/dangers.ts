import { type Box, boxOf } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { harmsOf, kindOf, natureOf } from "@/src/sim/stepFoes"
import { trapKind } from "@/src/sim/stepTraps"
import type { Trap } from "@/src/sim/traps/trap"
import { mix } from "../between"

/** Something that hurts, or soon will. */
type Danger = Readonly<{
  /** Whose it is. */
  by: Foe | Shot | Trap
  /** Where it hurts. */
  boxes: readonly Box[]
  /** It only warns, and does no harm yet. */
  isComing: boolean
}>

/** A thing of its own, and nothing that has been put far out of the room. */
const isSomewhere = ({ left, right }: Box) => right > left && right > -1e5

/** Where a box is that belongs to a body, between the last two steps of that. */
const between = (
  box: Box,
  { x, y, wasX, wasY }: Foe | Shot,
  alpha: number,
): Box => {
  const right = mix(wasX, x, alpha) - x
  const down = mix(wasY, y, alpha) - y
  return {
    left: box.left + right,
    right: box.right + right,
    top: box.top + down,
    bottom: box.bottom + down,
  }
}

const isAttacking = (foe: Foe): boolean => {
  const { mood, isAsleep, rises, dazedSteps, heldSteps, safeSteps } = foe
  if (isAsleep || rises || kindOf(foe.kind).helps) return false
  if (dazedSteps > 0 || heldSteps > 0 || safeSteps > 0) return false
  if (mood === "windup") return true
  return mood === "strike" && !natureOf(foe).isHarmless?.(foe)
}

/** All that hurts the hero in this room now, or is about to: just as the rules say. */
export const dangersIn = (run: Run, alpha = 1): readonly Danger[] => {
  const { foes, traps } = run.rooms[run.at]
  const found: Danger[] = []
  for (const foe of foes) {
    if (!isAttacking(foe)) continue
    const boxes = harmsOf(foe)
      .filter(isSomewhere)
      .map((box) => between(box, foe, alpha))
    found.push({ by: foe, boxes, isComing: foe.mood === "windup" })
  }
  for (const trap of traps) {
    if (trap.isAsleep) continue
    if (trap.mood !== "windup" && trap.mood !== "strike") continue
    const boxes = trapKind(trap.kind)
      .harms(trap)
      .filter(({ spares }) => spares !== "hero")
      .filter(isSomewhere)
    found.push({ by: trap, boxes, isComing: trap.mood === "windup" })
  }
  for (const shot of run.shots) {
    if (shot.isFriendly) continue
    const boxes = [between(boxOf(shot), shot, alpha)]
    const isComing = shot.age <= (shot.waits ?? 0) && !!shot.waits
    found.push({ by: shot, boxes, isComing })
  }
  return found.filter(({ boxes }) => boxes.length > 0)
}
