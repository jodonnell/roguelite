import { sinOf } from "@/src/sim/angles"
import { boxOf, holdStill, overlaps } from "./body"
import { CELL, cellAt, isStoneAt, isThin } from "./grid"
import { hurtFoe, hurtHero } from "./hurt"
import type { Shot } from "./shots"
import type { Run } from "./state"
import { boxesOf } from "./stepFoes"

/*
 * The shuttlecock of a battledore is a chick. It is hit to and fro, and whoever lets
 * it by has lost the point. There is one for each battledore, and it is never harmed.
 */

const RETURN_SPEED = 14
/** With each return it gets faster by this. */
const FASTER = 1.6
/** What it takes from a foe, as a part of a blow, and more for each return. */
const RETURN_DAMAGE = 1.6
const HARDER = 0.5
const GRAVITY = 0.7
const FALL_SPEED = 13
const BOUNCE_UP = 7
const BOUNCE_BACK = 0.22
/** It gets tired after so many steps in the air. */
const TIRED_STEPS = 150
/** Once nobody owns it, it flutters away for so long. */
const FREE_STEPS = 80
const FREE_SPEED = 5

const ownerOf = ({ rooms, at }: Run, { by }: Shot) =>
  rooms[at].foes.find(({ id }) => id === by)

const comeDown = (shot: Shot) => {
  shot.isDown = true
  shot.isFriendly = false
  shot.age = 0
  shot.vx *= -BOUNCE_BACK
  shot.vy = -BOUNCE_UP
}

/** Sends it to whom it belongs, from wherever it is. Tells whether there is anybody. */
export const hitBack = (run: Run, shot: Shot): boolean => {
  const owner = ownerOf(run, shot)
  if (!owner) return false
  const rally = shot.rally ?? 0
  const x = owner.x - shot.x
  const y = owner.y - owner.height / 2 - (shot.y - shot.height / 2)
  const distance = Math.hypot(x, y) || 1
  const speed = RETURN_SPEED + rally * FASTER
  Object.assign(shot, {
    isDown: false,
    isFriendly: true,
    age: 0,
    struck: [],
    vx: (x / distance) * speed,
    vy: (y / distance) * speed,
    damage: run.stats.damage * (RETURN_DAMAGE + HARDER * rally),
  })
  run.events.push({
    type: "antic",
    foe: "battledore",
    what: "returned",
    x: shot.x,
    y: shot.y - shot.height / 2,
  })
  return true
}

const leave = (run: Run, shot: Shot) => {
  run.shots = run.shots.filter((other) => other !== shot)
}

const fall = (run: Run, shot: Shot) => {
  const { grid } = run.rooms[run.at]
  // Through a door in the floor. There will be another.
  if (shot.y - shot.height > grid.length * CELL) return leave(run, shot)
  shot.vy = Math.min(FALL_SPEED, shot.vy + GRAVITY)
  const ahead = shot.x + shot.vx + (Math.sign(shot.vx) * shot.width) / 2
  if (isStoneAt(grid, ahead, shot.y - shot.height / 2)) shot.vx = 0
  shot.x += shot.vx
  const to = shot.y + shot.vy
  if (shot.vy < 0 && isStoneAt(grid, shot.x, to - shot.height)) shot.vy = 0
  const row = Math.floor(to / CELL)
  const isOnLedge =
    shot.y <= row * CELL && isThin(cellAt(grid, Math.floor(shot.x / CELL), row))
  if (shot.vy > 0 && (isOnLedge || isStoneAt(grid, shot.x, to))) {
    // As near as it gets: a slope is no whole number of cells.
    if (isOnLedge) shot.y = row * CELL
    else while (!isStoneAt(grid, shot.x, shot.y + 1)) shot.y += 1
    shot.vx = 0
    shot.vy = 0
  } else shot.y += shot.vy
}

export const stepChick = (run: Run, shot: Shot) => {
  holdStill(shot)
  shot.age += 1
  const owner = ownerOf(run, shot)
  if (!owner) {
    if (!shot.isDown || shot.lasts === undefined) {
      Object.assign(shot, { isDown: true, isFriendly: false, age: 0 })
      shot.lasts = FREE_STEPS
    }
    shot.vx = sinOf(shot.age / 9) * 3
    shot.vy += (-FREE_SPEED - shot.vy) * 0.1
    shot.x += shot.vx
    shot.y += shot.vy
    if (shot.age > FREE_STEPS) leave(run, shot)
    return
  }
  if (shot.isDown) {
    fall(run, shot)
    return
  }
  const { grid } = run.rooms[run.at]
  if (shot.isFriendly) {
    // It knows the way home.
    const x = owner.x - shot.x
    const y = owner.y - owner.height / 2 - (shot.y - shot.height / 2)
    const distance = Math.hypot(x, y) || 1
    const speed = Math.hypot(shot.vx, shot.vy)
    shot.vx = (x / distance) * speed
    shot.vy = (y / distance) * speed
  }
  const pace = shot.isFriendly ? 1 : run.help.pace
  shot.x += shot.vx * pace
  shot.y += shot.vy * pace
  if (shot.isFriendly) {
    const foe = run.rooms[run.at].foes.find((one) =>
      boxesOf(one).some((box) => overlaps(box, boxOf(shot))),
    )
    if (foe) {
      hurtFoe(run, foe, shot.damage, shot.vx < 0 ? -1 : 1, { kind: "shot" })
      if (foe === owner) owner.attack = "missed"
      comeDown(shot)
      return
    }
  } else if (
    overlaps(boxOf(run.hero), boxOf(shot)) &&
    hurtHero(run, shot.damage, shot.wasX, { shot })
  ) {
    // A knack may have turned it back.
    if (!shot.isFriendly) comeDown(shot)
    return
  }
  const middle = shot.y - shot.height / 2
  if (!isStoneAt(grid, shot.x, middle) && shot.age < TIRED_STEPS) return
  shot.x = shot.wasX
  shot.y = shot.wasY
  comeDown(shot)
}
