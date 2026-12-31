import type { Direction } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import type { UpgradeName } from "@/src/sim/upgrades"

/*
 * What the tricks of upgrades have in common.
 */

/** From this weight on, nothing throws or holds a foe for long. */
const HEAVY = 5

export const isHeavy = ({ kind, reign }: Foe): boolean =>
  kindOf(kind).weight >= HEAVY || reign !== null

export const wayFrom = ({ hero }: Run, { x }: Foe): Direction =>
  x < hero.x ? -1 : 1

/** The foes that are as near as this to the middle of the hero. */
export const foesAround = ({ hero, rooms, at }: Run, reach: number): Foe[] => {
  const y = hero.y - hero.height / 2
  return rooms[at].foes.filter(
    (foe) => Math.hypot(foe.x - hero.x, foe.y - foe.height / 2 - y) <= reach,
  )
}

/** Hits all who are near, and throws them away from the hero. */
export const hitAround = (run: Run, reach: number, damage: number) => {
  for (const foe of foesAround(run, reach)) {
    hurtFoe(run, foe, damage, wayFrom(run, foe), { kind: "find" })
  }
}

/** Shows that an upgrade does something here, as far as this. */
export const show = (
  run: Run,
  upgrade: UpgradeName,
  what: string,
  { x, y }: Readonly<{ x: number; y: number }>,
  reach = 0,
  to?: Readonly<{ x: number; y: number }>,
) =>
  run.events.push({
    type: "upgrade",
    upgrade,
    what,
    x,
    y,
    reach,
    ...(to && { to: { x: to.x, y: to.y } }),
  })

export const middleOf = ({
  x,
  y,
  height,
}: Readonly<{ x: number; y: number; height: number }>) => ({
  x,
  y: y - height / 2,
})
