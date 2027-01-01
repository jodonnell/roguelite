import { type Body, boxOf, holdStill } from "./body"
import { CELL, cellAt, hasSpikes, isSlope } from "./grid"
import { isHunter } from "./hunter/hunter"
import { hurtFoe, hurtHero } from "./hurt"
import { isWon } from "./room"
import { daze } from "./pairs/pair"
import type { Room, Run } from "./state"
import { kindOf } from "./stepFoes"

/*
 * Over the roofs there is nothing between two of them but air. A hero that falls is back
 * where it last stood firmly, and has lost some health. A foe is gone, however heavy it
 * was: so whoever gets one over the edge needs no second blow.
 */

/** As much as spikes take. */
const DAMAGE = 15
/** Who wears a crown, or hunts, climbs up again. It costs so much of its health. */
const CLIMB_SHARE = 0.25
const CLIMB_STEPS = 90
/** So little is left to a foe on its way down that any blow is enough. */
const LAST_HEALTH = 0.01
/** For so long after a fall nothing else can hurt the hero. */
const SAFE_STEPS = 50
/** So far from an edge one stands firmly. */
const ASIDE = CELL / 3

const isOver = (body: Body, { grid }: Room) => {
  const { left, right } = boxOf(body)
  return hasSpikes(grid, left, right, body.y - 1)
}

/** Whether there is firm ground under all of it, and a little to both sides. */
const isFirm = (body: Body, { grid }: Room) => {
  const { left, right } = boxOf(body)
  const row = Math.round(body.y / CELL)
  for (const x of [left - ASIDE, body.x, right + ASIDE]) {
    const under = [row - 1, row].map((at) =>
      cellAt(grid, Math.floor(x / CELL), at),
    )
    const holds = under.some(
      (cell) => cell === "solid" || cell === "platform" || isSlope(cell),
    )
    if (!holds) return false
  }
  return true
}

const putAt = (body: Body, { x, y }: Readonly<{ x: number; y: number }>) => {
  Object.assign(body, { x, y, vx: 0, vy: 0 })
  holdStill(body)
}

const fallOff = (run: Run, room: Room) => {
  const { hero } = run
  run.events.push({ type: "fellOff", x: hero.x, y: hero.y })
  if (!isWon(room)) hurtHero(run, DAMAGE, hero.x + hero.facing, "spikes")
  if (!room.firm) return
  putAt(hero, room.firm)
  hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
}

/** Lets fall whoever has come over the edge of a roof. */
export const stepFalls = (run: Run) => {
  const room = run.rooms[run.at]
  if (!room.isHigh || run.ending) return
  const { hero } = run
  if (isOver(hero, room)) fallOff(run, room)
  else if (hero.isGrounded && isFirm(hero, room))
    room.firm = { x: hero.x, y: hero.y }
  for (const foe of room.foes) {
    const { flies, isBoss } = kindOf(foe.kind)
    if (flies || isBoss || !isOver(foe, room)) continue
    const { x, y } = foe
    run.events.push({ type: "fellOff", x, y })
    const way = foe.vx < 0 ? -1 : 1
    const climbs = !!foe.reign || isHunter(foe)
    foe.safeSteps = 0
    const { health } = foe
    // Nothing that softens a blow helps against the ground.
    if (!climbs) foe.health = Math.min(health, LAST_HEALTH)
    hurtFoe(run, foe, climbs ? health * CLIMB_SHARE : health, way, {
      isMighty: true,
    })
    if (!room.foes.includes(foe)) continue
    putAt(foe, { x: foe.homeX, y: foe.homeY })
    daze(foe, CLIMB_STEPS)
  }
}
