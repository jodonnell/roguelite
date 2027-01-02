import { kindOf } from "@/src/sim/stepFoes"
import type { Foe } from "@/src/sim/foes/foe"
import type { FoeGlass } from "./figure"

/*
 * How a foe takes a blow with its own body and face, on top of the flash and the push that
 * all of them get: it is told when it was hurt last, and how badly.
 */

type Pose = ReturnType<NonNullable<FoeGlass["stirs"]>>

/** A blow that takes a smaller part of its health than this only tickles it. */
const FELT = 0.05
/** One that takes this much is felt as strongly as any. */
const HARD = 0.16
/** Whoever is hit again so soon is still busy with the last one. */
const BUSY = 7
/** An attack goes on, and has to be read: little of this is seen in it. */
const IN_ATTACK = 0.3
const LONG_AGO = 1000

type Hurt = Readonly<{ health: number; since: number; hard: number }>
const hurts = new WeakMap<Foe, Hurt>()

const isAttacking = ({ mood }: Foe) => mood === "windup" || mood === "strike"

/** Goes on by one step. It is called once in each, from what stirs the foe. */
export const feel = (foe: Foe): Hurt => {
  const last = hurts.get(foe)
  const lost =
    ((last?.health ?? foe.health) - foe.health) / kindOf(foe.kind).health
  const since = (last?.since ?? LONG_AGO) + 1
  const isNew = lost > FELT && since > BUSY
  const hard = Math.min(1, 0.45 + (0.55 * lost) / HARD)
  const now = {
    health: foe.health,
    since: isNew ? 0 : since,
    hard: isNew ? hard : (last?.hard ?? 0),
  }
  hurts.set(foe, now)
  return now
}

/** What its face does about it: shut, then wide open, and then it is itself again. */
export const winces = (foe: Foe): "shut" | "wide" | undefined => {
  const since = hurts.get(foe)?.since ?? LONG_AGO
  if (isAttacking(foe) || since > 17) return undefined
  return since < 8 ? "shut" : "wide"
}

/** How far it is thrown out of its pose: there in no time, over to the other side, and back. */
export const recoil = (foe: Foe, { since, hard }: Hurt): number => {
  if (since > 40) return 0
  const size = hard * (isAttacking(foe) ? IN_ATTACK : 1)
  if (since < 2) return size * (0.6 + since * 0.4)
  return size * Math.exp(-(since - 2) / 7) * Math.cos((since - 2) * 0.3)
}

/** How hard something rings or rattles on it, with so much turning for each step. */
export const rattle = (
  foe: Foe,
  { since, hard }: Hurt,
  fast: number,
): number =>
  since > 40
    ? 0
    : hard *
      (isAttacking(foe) ? IN_ATTACK : 1) *
      Math.exp(-since / 8) *
      Math.sin((since + 1) * fast)

/** Two poses, one on top of the other. */
export const onTop = (pose: Pose, more: Pose): Pose => {
  const sum: Record<string, Record<string, number>> = {}
  for (const one of [pose, more]) {
    for (const [part, place] of Object.entries(one)) {
      const own = (sum[part] ??= {})
      for (const [name, value] of Object.entries(place))
        own[name] = (own[name] ?? 0) + value
    }
  }
  return sum
}
