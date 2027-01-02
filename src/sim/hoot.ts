import { boxOf, holdStill, overlaps } from "./body"
import { isStoneAt } from "./grid"
import { hurtFoe, hurtHero } from "./hurt"
import { type Shot, takeAway } from "./shots"
import type { Run } from "./state"
import { boxesOf } from "./stepFoes"

/*
 * What an eavesdropper shouts. It flies until it meets a wall, and then comes back as
 * an echo to whoever shouted it.
 */

/** Without a wall it comes back from as far as this. */
const FAR_STEPS = 114
/** It takes a moment to turn round, so that one sees that it will come back. */
const TURN_STEPS = 16
/** It swells out of the horn, and only flies as fast as it can after so many steps. */
const LEAVES_IN = 12
const LEAVES_AT = 0.3
const ECHO_SPEED = 6
const ECHO_DAMAGE = 9

export const stepHoot = (run: Run, shot: Shot) => {
  holdStill(shot)
  shot.age += run.help.pace
  const foesHere = run.rooms[run.at].foes
  const owner = foesHere.find(({ id }) => id === shot.by)
  const middle = shot.y - shot.height / 2
  const at = { x: shot.x, y: middle }
  // Whatever has turned it back did what a wall does, only at once.
  if (shot.isFriendly && !shot.isEcho)
    Object.assign(shot, { isEcho: true, age: TURN_STEPS, struck: [] })
  if (shot.isEcho) {
    if (!owner) {
      takeAway(run, shot)
      return
    }
    if (shot.age > TURN_STEPS) {
      const x = owner.x - shot.x
      const y = owner.y - owner.height / 2 - middle
      const distance = Math.hypot(x, y) || 1
      shot.vx = (x / distance) * ECHO_SPEED
      shot.vy = (y / distance) * ECHO_SPEED
    }
  }
  const speed = shot.isEcho
    ? 1
    : Math.min(1, LEAVES_AT + (shot.age / LEAVES_IN) * (1 - LEAVES_AT))
  shot.x += shot.vx * speed * run.help.pace
  shot.y += shot.vy * speed * run.help.pace
  const box = boxOf(shot)
  if (
    !shot.isFriendly &&
    overlaps(boxOf(run.hero), box) &&
    hurtHero(run, shot.damage, shot.wasX, { shot })
  ) {
    // A knack may have turned it back.
    if (shot.isFriendly) return
    run.events.push({ type: "burst", shot: shot.look, ...at })
    takeAway(run, shot)
    return
  }
  if (!shot.isEcho) {
    const isAtWall = isStoneAt(run.rooms[run.at].grid, shot.x, middle)
    if (!isAtWall && shot.age < FAR_STEPS) return
    shot.x = shot.wasX
    shot.y = shot.wasY
    Object.assign(shot, { isEcho: true, age: 0, vx: 0, vy: 0, struck: [] })
    run.events.push({
      type: "antic",
      foe: "eavesdropper",
      what: "echoes",
      ...at,
    })
    return
  }
  for (const foe of foesHere) {
    if (shot.struck.includes(foe.id)) continue
    // Back to its owner it goes all the way down the horn, into the ears.
    const hits = foe === owner ? [boxOf(foe)] : boxesOf(foe)
    if (!hits.some((one) => overlaps(one, box))) continue
    shot.struck.push(foe.id)
    if (foe !== owner) {
      hurtFoe(run, foe, ECHO_DAMAGE, shot.vx < 0 ? -1 : 1)
      continue
    }
    // Somebody has hit it back: then it is more than a fright.
    if (shot.isFriendly) {
      hurtFoe(run, foe, run.stats.damage, shot.vx < 0 ? -1 : 1)
      if (!foesHere.includes(foe)) {
        takeAway(run, shot)
        return
      }
    }
    foe.attack = "startled"
    foe.mood = "rest"
    foe.moodSteps = 0
    run.events.push({
      type: "antic",
      foe: "eavesdropper",
      what: "startled",
      ...at,
    })
    takeAway(run, shot)
  }
}
