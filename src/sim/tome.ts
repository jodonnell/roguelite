import { boxOf, holdStill, overlaps } from "./body"
import { floorUnder } from "./finds/harm"
import { ceilingAbove, CELL } from "./grid"
import { hurtFoe, hurtHero } from "./hurt"
import { launch, type Shot } from "./shots"
import type { Run } from "./state"
import { boxesOf } from "./stepFoes"

/*
 * A heavy book that a hushpuppet has fall on whoever was loud. It hangs in the air for
 * a moment, and then it comes down on all who stand there.
 */

export const TOME_HANGS = 34
export const TOME_SIZE = 76
const FALLS_FROM = 4.6 * CELL
const DAMAGE = 15
const FOE_DAMAGE = 18
const GRAVITY = 1.5
const FASTEST = 26

/** Hangs one over this place. */
export const hangTome = (
  run: Run,
  { x, y }: Readonly<{ x: number; y: number }>,
  by: number,
) => {
  const { grid } = run.rooms[run.at]
  const floor = floorUnder(grid, x, y - 1) ?? y
  const highest = ceilingAbove(grid, x, floor - CELL) + TOME_SIZE
  launch(run, {
    look: "tome",
    size: TOME_SIZE,
    damage: DAMAGE,
    gravity: 0,
    x,
    y: Math.min(floor - CELL, Math.max(highest, floor - FALLS_FROM)),
    vx: 0,
    vy: 0,
    waits: TOME_HANGS,
    landsAt: floor,
    by,
  })
}

const hit = (run: Run, tome: Shot) => {
  const box = boxOf(tome)
  if (overlaps(boxOf(run.hero), box)) {
    hurtHero(run, tome.damage, tome.x, { shot: tome })
  }
  for (const foe of run.rooms[run.at].foes) {
    if (tome.struck.includes(foe.id)) continue
    if (!boxesOf(foe).some((one) => overlaps(one, box))) continue
    tome.struck.push(foe.id)
    hurtFoe(run, foe, FOE_DAMAGE, foe.x < tome.x ? -1 : 1, { push: 0.5 })
  }
}

export const stepTome = (run: Run, tome: Shot) => {
  holdStill(tome)
  const { pace } = run.help
  tome.age += pace
  if (tome.age <= (tome.waits ?? 0)) return
  const floor = tome.landsAt ?? tome.y
  tome.vy = Math.min(FASTEST, tome.vy + GRAVITY * pace)
  tome.y = Math.min(floor, tome.y + tome.vy * pace)
  hit(run, tome)
  if (tome.y < floor || !run.shots.includes(tome)) return
  run.shots = run.shots.filter((other) => other !== tome)
  run.events.push({ type: "burst", shot: "tome", x: tome.x, y: floor })
}
