import { sendBack } from "./shotWays"
import type { Shot } from "./shots"
import type { Run } from "./state"
import { ON_FLOOR } from "./stepShots"

/** No shot flies back slower than this. */
const TURNED_SPEED = 17

type Place = Readonly<{ x: number; y: number }>

const middleOf = ({ x, y, height }: Place & { height: number }): Place => ({
  x,
  y: y - height / 2,
})
const farFrom = (a: Place, b: Place) => Math.hypot(a.x - b.x, a.y - b.y)

/** Sends a shot at the nearest foe, or back to where it came from, so much harder. */
export const turnBack = (run: Run, shot: Shot, harder: number) => {
  const from = middleOf(shot)
  const [target] = run.rooms[run.at].foes
    .map(middleOf)
    .sort((a, b) => farFrom(a, from) - farFrom(b, from))
  const way = target
    ? { x: target.x - from.x, y: target.y - from.y }
    : { x: -shot.vx || run.hero.facing, y: -shot.vy }
  // What a sword can send back as well goes back as hard, and no harder.
  if (!sendBack(run, shot, way.x < 0 ? -1 : 1)) shot.damage *= harder
  const speed = Math.max(TURNED_SPEED, Math.hypot(shot.vx, shot.vy))
  if (ON_FLOOR.includes(shot.look)) way.y = 0
  const far = Math.hypot(way.x, way.y) || 1
  shot.vx = (way.x / far) * speed
  shot.vy = (way.y / far) * speed
  shot.gravity = 0
  shot.age = 0
  shot.isFriendly = true
  shot.seeks = !ON_FLOOR.includes(shot.look)
  delete shot.lasts
  delete shot.drift
  delete shot.waits
  delete shot.goesOn
}
