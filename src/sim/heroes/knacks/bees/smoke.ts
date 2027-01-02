import { cosOf, sinOf } from "@/src/sim/angles"
import { middleOf } from "@/src/sim/body"
import { craftIn } from "@/src/sim/craft"
import type { Foe } from "@/src/sim/foes/foe"
import { hurtFoe, stingFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { CLOUD, isInCloud } from "@/src/sim/weapons/ways/smoker"
import {
  type Bee,
  type BeekeeperKnack,
  flyTo,
  hasHoney,
  HONEYED,
  IN_SMOKE,
  setTask,
  tell,
} from "./bee"

/*
 * What bees do in the cloud of a smoker: they sting all who are in it.
 */

const STING_EVERY = 24
/** They don't all sting in the same step. */
const LATER = 5
/** Each has more than one foe to sting, so it stings each less. */
const PART = 0.62
const FIRST = { damage: 1.5, push: 0.2 }
const OUT_SPEED = 21

const cloudOf = ({ hero, stats }: Run) =>
  stats.way === "smoker" ? craftIn(hero, "smoker").cloud : null

export const isSmoked = (run: Run, foe: Foe): boolean => {
  const cloud = cloudOf(run)
  return !!cloud && isInCloud(cloud, foe)
}

export const stingInSmoke = (
  state: BeekeeperKnack,
  run: Run,
  bee: Bee,
  i: number,
) => {
  const cloud = cloudOf(run)
  if (!cloud) {
    setTask(bee, "home")
    return
  }
  const turn = run.step / 11 + i * 2.5
  const around = {
    x: cloud.x + cosOf(turn) * CLOUD.across * 0.62,
    y: cloud.y + sinOf(turn * 1.7) * CLOUD.down * 0.5,
  }
  const isThere = flyTo(bee, around, OUT_SPEED, 0.4)
  const isNew = bee.task === "out"
  if (isNew && !isThere) return
  const isMore = state.bees.some(
    (one) => one.task === "sting" && one.foe === IN_SMOKE,
  )
  if (isNew) setTask(bee, "sting")
  else if (bee.taskSteps % STING_EVERY !== (i * LATER) % STING_EVERY) return
  const all = run.rooms[run.at].foes.filter((foe) => isInCloud(cloud, foe))
  for (const foe of all) {
    const honeyed = hasHoney(state, run.step, foe.id) ? HONEYED : 1
    const damage = run.stats.beeDamage * PART * honeyed
    if (isNew) {
      const way = foe.x < run.hero.x ? -1 : 1
      const { push } = FIRST
      // Smoke alone stops nobody: that takes honey, as without it.
      const isLight = isMore || honeyed === 1
      const how = { kind: "knack", push, isLight } as const
      hurtFoe(run, foe, damage * FIRST.damage, way, how)
    } else if (stingFoe(run, foe, damage)) tell(run, "sting", middleOf(foe))
  }
}
