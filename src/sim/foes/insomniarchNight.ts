import { boxOf, holdStill, overlaps } from "@/src/sim/body"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { launch, type Shot, takeAway } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"

/*
 * What the Insomniarch has to go to sleep with, and to get up by: the sheep that he
 * counts, and his alarm clocks.
 */

const SHEEP = { size: 96, damage: 12, speed: 8 }
const HOME_SPEED = 16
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

const burst = (run: Run, shot: Shot) => {
  takeAway(run, shot)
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

/** Whatever has turned it, it runs home to him. */
const runHome = (run: Run, sheep: Shot) => {
  const him = run.rooms[run.at].foes.find(({ kind }) => kind === "insomniarch")
  const speed = Math.max(HOME_SPEED, Math.abs(sheep.vx))
  if (him) sheep.vx = him.x < sheep.x ? -speed : speed
  sheep.vy = 0
  flyBack(run, sheep)
}

/** It runs along the floor, and down whoever stands there. */
export const stepSheep = (run: Run, sheep: Shot) => {
  holdStill(sheep)
  const { pace } = run.help
  sheep.age += pace
  if (sheep.isFriendly) {
    runHome(run, sheep)
    return
  }
  sheep.x += sheep.vx * pace
  const front = sheep.x + Math.sign(sheep.vx) * (sheep.width / 2)
  if (isStoneAt(run.rooms[run.at].grid, front, sheep.y - sheep.height / 2)) {
    burst(run, sheep)
    return
  }
  const isMet = overlaps(boxOf(run.hero), boxOf(sheep))
  if (isMet && hurtHero(run, sheep.damage, sheep.wasX, { shot: sheep })) {
    if (!sheep.isFriendly) burst(run, sheep)
  }
}

const ALARM = { size: 58, damage: 20, gravity: 0.55, flies: 56 }
/** It goes off as it lands, and then only rings on for so long. */
export const RINGS = 84
/** As it lands, it hurts whoever is so near. */
const ALARM_REACH = 1.15 * CELL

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

/**
 * It goes off as it lands. From then on `isEcho` says that it rings, and its age is counted
 * from there: that harms nobody, and he takes it for somebody loud.
 */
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
    Object.assign(clock, {
      y: floor,
      vx: 0,
      vy: 0,
      age: 0,
      isDown: true,
      isEcho: true,
    })
    const at = { x: clock.x, y: clock.y - clock.height / 2 }
    run.events.push({ type: "antic", foe: "insomniarch", what: "rings", ...at })
    const { hero } = run
    const far = Math.hypot(hero.x - at.x, hero.y - hero.height / 2 - at.y)
    if (far < ALARM_REACH) hurtHero(run, clock.damage, at.x, { shot: clock })
    return
  }
  if (clock.age >= RINGS) burst(run, clock)
}

/** The snuffer has come down on these, and that is the end of them. */
export const snuffClocks = (run: Run, left: number, right: number) => {
  for (const shot of run.shots) {
    const isUnder = shot.x > left && shot.x < right && !shot.isFriendly
    if (shot.look === "alarm" && shot.isDown && isUnder) burst(run, shot)
  }
}
