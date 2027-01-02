import { type Box, boxOf, holdStill, overlaps } from "./body"
import { hitBack } from "./chick"
import { meetByCraft } from "./craft"
import { isDish } from "./foes/butlerflyTray"
import { cutThread } from "./foes/eiderdowagerFalls"
import type { Foe } from "./foes/foe"
import { FLOUR_PACE, isShotInFlour } from "./flour"
import { CELL, isStoneAt } from "./grid"
import { hurtFoe, hurtHero } from "./hurt"
import { lordShotNames, lordShots } from "./lords/shots"
import { ownWays } from "./ownWays"
import { type Shot, type ShotLook, takeAway } from "./shots"
import { goItsWay, meetWall, returnShot, sendBack, SUNG } from "./shotWays"
import { fillLadle, isLadleFull } from "./soup"
import type { Run } from "./state"
import { boxesOf } from "./stepFoes"
import { mow } from "./weeds"

/** From how near a firefly finds a foe, and how sharply it turns to it. */
const SEEK_WITHIN = 620
const SEEK_TURN = 0.14

/** What a splash takes, as a part of what the shot does. */
const SPLASH_PART = 0.5

/** Whether a blade gets through this shot, and turns it. */
export const canCut = ({ look, isFriendly }: Shot) =>
  !isFriendly && !UNCUT.includes(look)

/** No blade and no bell stops these. Lords say it of their own: see `lords/`. */
export const UNCUT: readonly ShotLook[] = [
  "gust",
  "hoot",
  "knell",
  "masonry",
  "pin",
  "puddle",
  "rubble",
  "tome",
  "wave",
  ...lordShotNames.filter((look) => lordShots[look].isUncut),
]

/** These can't leave the floor, whoever sent them. */
export const ON_FLOOR: readonly ShotLook[] = [
  "crown",
  "groan",
  "gust",
  "pin",
  "wave",
]

export const burst = (run: Run, shot: Shot) => {
  takeAway(run, shot)
  const { x, look } = shot
  const y = shot.y - shot.height / 2
  run.events.push({ type: "burst", x, y, shot: look })
}

/** A ladle has room for whatever can be cut, and even for burning wax, but for no dish. */
const canScoop = (run: Run, { look }: Shot) =>
  run.stats.ladleful > 0 &&
  !isLadleFull(run) &&
  !isDish(look) &&
  (look === "puddle" || look === "broth" || !UNCUT.includes(look))

/** Wax that only hangs there as yet, where a blow has just felled whose it was. */
const isHanging = ({ look, age, waits = 0 }: Shot) =>
  look === "drop" && age < waits

/** Bursts the shots that a swing meets. Nothing stops a bell, a wave, burning wax or a sound. */
export const cutShots = (run: Run, box: Box) => {
  for (const shot of run.shots) {
    if (shot.isFriendly || isHanging(shot)) continue
    if (!overlaps(box, boxOf(shot))) continue
    // One that lies on the springs of the eiderdowager is only cleared away.
    if (shot.look === "pillow" && shot.isDown) burst(run, shot)
    else if (shot.look === "chick") hitBack(run, shot)
    else if (shot.look === "sprout") {
      burst(run, shot)
      mow(run, shot)
    } else if (meetByCraft(run, shot)) continue
    else if (canScoop(run, shot)) {
      takeAway(run, shot)
      fillLadle(run, run.stats.ladleful)
    } else if (UNCUT.includes(shot.look)) sendBack(run, shot)
    else if (shot.look === "button") {
      // It holds a thread that has to be cut, so it isn't sent back.
      burst(run, shot)
      cutThread(run)
    } else if (!sendBack(run, shot)) {
      // So light a thing flies the way of the blow, whoever strikes it.
      if (run.stats.returnsShots || shot.look === "seed") returnShot(run, shot)
      else burst(run, shot)
    }
  }
}

const isInWall = ({ rooms, at }: Run, { x, y, height }: Shot) =>
  isStoneAt(rooms[at].grid, x, y - height / 2)

/** Whether it has left by a door, and won't fall back in as from the ceiling. */
const isGone = (run: Run, shot: Shot) => {
  const { grid } = run.rooms[run.at]
  const { left, right, top, bottom } = boxOf(shot)
  const isOver = bottom < 0 && shot.gravity === 0 && shot.vy <= 0
  const wide = grid[0].length * CELL
  return isOver || right < 0 || left > wide || top > grid.length * CELL
}

const FULL_TURN = 1

/**
 * Turns a shot towards the nearest foe that it hasn't hit yet, and that `isMeant`.
 * Tells whether there is any.
 */
const seekFoe = (
  run: Run,
  shot: Shot,
  turn: number,
  isMeant: (x: number) => boolean,
): boolean => {
  const wayTo = (foe: Foe) => {
    const x = foe.x - shot.x
    const y = foe.y - foe.height / 2 - (shot.y - shot.height / 2)
    return { x, y, distance: Math.hypot(x, y) }
  }
  const [way] = run.rooms[run.at].foes
    .filter(({ id }) => !shot.struck.includes(id))
    .map(wayTo)
    .filter(({ x, distance }) => isMeant(x) && distance < SEEK_WITHIN)
    .sort((a, b) => a.distance - b.distance)
  if (!way) return false
  const speed = Math.hypot(shot.vx, shot.vy)
  const distance = Math.max(1, way.distance)
  shot.vx += ((way.x / distance) * speed - shot.vx) * turn
  shot.vy += ((way.y / distance) * speed - shot.vy) * turn
  return true
}

/** Sends a shot on to another foe, wherever that is, if it still can. */
const flyOn = (run: Run, shot: Shot): boolean => {
  if (shot.helpings === 0) return false
  if (!seekFoe(run, shot, FULL_TURN, () => true)) return false
  shot.helpings -= 1
  shot.damage *= run.stats.helpingGrows
  shot.age = 0
  return true
}

/** Hits those who stand around the foe that a shot has hit. */
const splash = (run: Run, shot: Shot, hit: Foe) => {
  const around = shot.splash
  if (!around) return
  const { x, y } = hit
  for (const foe of run.rooms[run.at].foes) {
    const away = Math.hypot(foe.x - x, foe.y - y)
    if (foe === hit || away > around) continue
    const direction = foe.x < x ? -1 : 1
    hurtFoe(run, foe, shot.damage * SPLASH_PART, direction, { kind: "shot" })
  }
}

/** Tells whether it hit something, and has come to its end there. */
const hitFoe = (run: Run, shot: Shot): boolean => {
  const { foes } = run.rooms[run.at]
  const foe = foes.find(
    (one) =>
      !shot.struck.includes(one.id) &&
      boxesOf(one).some((box) => overlaps(box, boxOf(shot))),
  )
  if (!foe) return false
  shot.struck.push(foe.id)
  // What stands still throws a foe back to where it came from.
  const way = shot.vx || foe.x - shot.x
  const { freeze } = run
  const { damage, look } = shot
  // What came out of the pair goes down the throat of who made it.
  const isMighty = look === "puff" || SUNG.includes(look)
  const how = { kind: "shot", look, isMighty } as const
  hurtFoe(run, foe, damage, way < 0 ? -1 : 1, how)
  const isThere = run.rooms[run.at].foes.includes(foe)
  if (shot.isLight && isThere) run.freeze = freeze
  splash(run, shot, foe)
  return !flyOn(run, shot)
}
const hitHero = (run: Run, shot: Shot): boolean =>
  !shot.isDown &&
  overlaps(boxOf(run.hero), boxOf(shot)) &&
  hurtHero(run, shot.damage, shot.wasX, { shot })

export const stepShots = (run: Run) => {
  for (const shot of run.shots) {
    const ownWay = ownWays[shot.look]
    if (ownWay) {
      ownWay(run, shot)
      continue
    }
    holdStill(shot)
    const usual = shot.isFriendly ? 1 : run.help.pace
    shot.age += usual
    if (shot.waits && shot.age <= shot.waits) continue
    if (shot.seeks) seekFoe(run, shot, SEEK_TURN, (x) => x * shot.vx > 0)
    const isSlowed = !shot.isFriendly && isShotInFlour(run, shot)
    const pace = isSlowed ? usual * FLOUR_PACE : usual
    shot.vx += (shot.drift ?? 0) * pace
    shot.vy += shot.gravity * pace
    shot.x += shot.vx * pace
    shot.y += shot.vy * pace
    const isThere = goItsWay(run, shot)
    const wasFriendly = shot.isFriendly
    const hasHit = shot.isFriendly ? hitFoe(run, shot) : hitHero(run, shot)
    // A knack may have turned it back, or put it out already.
    if (shot.isFriendly !== wasFriendly || !run.shots.includes(shot)) continue
    if ((hasHit && !shot.goesOn) || !isThere) burst(run, shot)
    else if (isInWall(run, shot)) {
      meetWall(run, shot)
      burst(run, shot)
    } else if (isGone(run, shot)) {
      takeAway(run, shot)
    } else if (shot.lasts && shot.age > shot.lasts) burst(run, shot)
  }
}
