import { boxOf, holdStill, overlaps } from "@/src/sim/body"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { launch, type Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"

/*
 * What the Insomniarch has to go to sleep with, and to get up by: the sheep that he
 * counts, and his alarm clocks.
 */

const SHEEP = { size: 96, damage: 24, speed: 9 }
/** From so far off it sees whether somebody stands there like a fence. */
const LOOKS = 2.4 * CELL
const LAST_LOOK = 46
const HOP_UP = 19.5
const HOP_PULL = 1.15
/** So little is still still. */
const STILL = 0.8

export const sendSheep = (run: Run, x: number, y: number, way: 1 | -1) =>
  launch(run, {
    look: "sheep",
    size: SHEEP.size,
    damage: SHEEP.damage,
    gravity: 0,
    x,
    y,
    vx: way * SHEEP.speed,
    vy: 0,
  })

export const sheepIn = ({ shots }: Run) =>
  shots.filter(({ look, isFriendly }) => look === "sheep" && !isFriendly)

/** It has yet to get to the hero. */
export const isComing = ({ hero }: Run, { x, vx }: Shot) =>
  (hero.x - x) * vx > -CELL

const remove = (run: Run, shot: Shot) => {
  run.shots = run.shots.filter((other) => other !== shot)
}
const burst = (run: Run, shot: Shot) => {
  remove(run, shot)
  const y = shot.y - shot.height / 2
  run.events.push({ type: "burst", shot: shot.look, x: shot.x, y })
}

/** What was hit back flies at him. Tells whether it still does. */
const flyBack = (run: Run, shot: Shot) => {
  shot.x += shot.vx
  shot.y += shot.vy
  const box = boxOf(shot)
  const foe = run.rooms[run.at].foes.find((one) =>
    boxesOf(one).some((other) => overlaps(other, box)),
  )
  const middle = shot.y - shot.height / 2
  const isOver = isStoneAt(run.rooms[run.at].grid, shot.x, middle)
  if (foe) {
    const way = shot.vx < 0 ? -1 : 1
    hurtFoe(run, foe, shot.damage, way, { kind: "shot", look: shot.look })
  }
  if (foe || isOver || shot.age > 120) burst(run, shot)
}

/** It jumps over whoever holds still, as sheep do, and runs down everybody else. */
export const stepSheep = (run: Run, sheep: Shot) => {
  holdStill(sheep)
  const { pace } = run.help
  sheep.age += pace
  if (sheep.isFriendly) {
    flyBack(run, sheep)
    return
  }
  const { hero } = run
  const floor = sheep.landsAt ?? sheep.y
  sheep.landsAt = floor
  const ahead = (hero.x - sheep.x) * Math.sign(sheep.vx)
  const isStill =
    hero.isGrounded && Math.abs(hero.vx) < STILL && hero.move === "free"
  if (!sheep.isDown && isStill && ahead < LOOKS && ahead > LAST_LOOK) {
    // In the air it does no harm.
    Object.assign(sheep, { isDown: true, vy: -HOP_UP, gravity: HOP_PULL })
    const at = { x: sheep.x, y: sheep.y }
    run.events.push({ type: "antic", foe: "insomniarch", what: "leaps", ...at })
  }
  sheep.vy += sheep.gravity * pace
  sheep.x += sheep.vx * pace
  sheep.y = Math.min(floor, sheep.y + sheep.vy * pace)
  if (sheep.isDown && sheep.y >= floor && sheep.vy > 0) {
    Object.assign(sheep, { isDown: false, vy: 0, gravity: 0 })
  }
  const front = sheep.x + Math.sign(sheep.vx) * (sheep.width / 2)
  if (isStoneAt(run.rooms[run.at].grid, front, sheep.y - sheep.height / 2)) {
    burst(run, sheep)
    return
  }
  const isMet = !sheep.isDown && overlaps(boxOf(hero), boxOf(sheep))
  if (isMet && hurtHero(run, sheep.damage, sheep.wasX, { shot: sheep })) {
    if (!sheep.isFriendly) burst(run, sheep)
  }
}

const ALARM = { size: 58, damage: 26, gravity: 0.7, flies: 40 }
/** It ticks for so long where it has come down, and then it rings. */
export const TICKS = 74
export const RINGS = 84
/** As it goes off, it hurts whoever is so near. */
export const ALARM_REACH = 1.9 * CELL

export const throwAlarm = (
  run: Run,
  from: Readonly<{ x: number; y: number }>,
  to: Readonly<{ x: number; y: number }>,
) => {
  const { size, damage, gravity, flies } = ALARM
  launch(run, {
    look: "alarm",
    size,
    damage,
    gravity,
    ...from,
    vx: (to.x - from.x) / flies,
    vy: (to.y - from.y) / flies - (gravity * flies) / 2,
    landsAt: to.y,
  })
}

/** Its age is counted from when it comes down. `isEcho` says that it rings. */
export const stepAlarm = (run: Run, clock: Shot) => {
  holdStill(clock)
  const { pace } = run.help
  clock.age += pace
  if (clock.isFriendly) {
    clock.isEcho = false
    flyBack(run, clock)
    return
  }
  if (!clock.isDown) {
    clock.vy += clock.gravity * pace
    clock.x += clock.vx * pace
    clock.y += clock.vy * pace
    const floor = clock.landsAt ?? clock.y
    if (clock.y < floor || clock.vy < 0) return
    Object.assign(clock, { y: floor, vx: 0, vy: 0, age: 0, isDown: true })
    run.events.push({ type: "bounced", x: clock.x, y: clock.y })
    return
  }
  const at = { x: clock.x, y: clock.y - clock.height / 2 }
  if (!clock.isEcho && clock.age >= TICKS) {
    clock.isEcho = true
    run.events.push({ type: "antic", foe: "insomniarch", what: "rings", ...at })
    const { hero } = run
    const far = Math.hypot(hero.x - at.x, hero.y - hero.height / 2 - at.y)
    if (far < ALARM_REACH) hurtHero(run, clock.damage, at.x, { shot: clock })
  }
  if (clock.age >= TICKS + RINGS) burst(run, clock)
}

/** The snuffer has come down on these, and that is the end of them. */
export const snuffClocks = (run: Run, left: number, right: number) => {
  for (const shot of run.shots) {
    const isUnder = shot.x > left && shot.x < right && !shot.isFriendly
    if (shot.look === "alarm" && shot.isDown && isUnder) burst(run, shot)
  }
}
