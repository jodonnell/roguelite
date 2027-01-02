import { clamp } from "./between"
import { type Body, isClear } from "./body"
import { windOf } from "./foes/sockdolager"
import { vaneWind } from "./furniture/oldVane"
import type { Grid } from "./grid"
import { isInSight } from "./sight"
import { walkTo } from "./slopes"
import type { Run } from "./state"
import { keepInside, kindOf } from "./stepFoes"
import { ON_FLOOR } from "./stepShots"

/*
 * The wind that a Sockdolager makes, or an old vane lets go of, blows through all of a room, and takes along
 * whoever isn't heavy. In the air it has more of a hold on one than on the ground.
 */

const ON_GROUND = 2.4
const IN_AIR = 5
const SHOTS = 2
const MOST = 1.6
/** Nothing that weighs this much minds. */
const HEAVY = 5

/** How strongly it blows where the hero is: below 0 to the left. */
export const galeIn = (run: Run): number => {
  const { foes, pieces } = run.rooms[run.at]
  const winds = [
    ...foes
      .filter((foe) => foe.kind === "sockdolager" && isInSight(foe, run))
      .map(windOf),
    ...pieces.filter(({ kind }) => kind === "oldVane").map(vaneWind),
  ]
  return clamp(
    winds.reduce((sum, wind) => sum + wind, 0),
    -MOST,
    MOST,
  )
}

const blowAlong = (body: Body, grid: Grid, by: number) => {
  const x = body.x + by
  const y = (body.isGrounded ? walkTo(grid, body, x) : null) ?? body.y
  if (isClear({ ...body, x, y }, grid)) Object.assign(body, { x, y })
}

export const stepGale = (run: Run) => {
  const gale = galeIn(run)
  if (gale === 0) return
  const { hero, rooms, at } = run
  const { grid, foes, doors } = rooms[at]
  const force = (body: Body) => gale * (body.isGrounded ? ON_GROUND : IN_AIR)
  // A dash and a plunge go through it, and so does whoever holds on to a wall.
  const isFirm =
    hero.move === "dash" || hero.move === "plunge" || hero.cling !== 0
  if (!isFirm && hero.move !== "knack") blowAlong(hero, grid, force(hero))
  for (const foe of foes) {
    const { weight, isBoss } = kindOf(foe.kind)
    if (foe.kind === "sockdolager" || isBoss || weight >= HEAVY) continue
    if (foe.heldSteps > 0) continue
    blowAlong(foe, grid, force(foe) / weight)
    keepInside(foe, grid, doors)
  }
  for (const shot of run.shots) {
    if (shot.look === "slate" || shot.isDown) continue
    if (!ON_FLOOR.includes(shot.look)) shot.x += gale * SHOTS
  }
}
