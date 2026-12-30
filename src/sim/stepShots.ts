import { type Box, boxOf, overlaps } from "./body"
import { CELL, cellAt } from "./grid"
import { hurtHero } from "./hurt"
import type { Shot } from "./shots"
import type { Run } from "./state"

const burst = (run: Run, shot: Shot) => {
  run.shots = run.shots.filter((other) => other !== shot)
  const { x, look } = shot
  const y = shot.y - shot.height / 2
  run.events.push({ type: "burst", x, y, shot: look })
}

/** Bursts the shots that a swing meets. Nothing stops a wave. */
export const cutShots = (run: Run, box: Box) => {
  for (const shot of run.shots) {
    if (shot.look !== "wave" && overlaps(box, boxOf(shot))) burst(run, shot)
  }
}

const isInWall = (run: Run, { x, y, height }: Shot) => {
  const { grid } = run.rooms[run.at]
  const row = Math.floor((y - height / 2) / CELL)
  return cellAt(grid, Math.floor(x / CELL), row) === "solid"
}

export const stepShots = (run: Run) => {
  for (const shot of run.shots) {
    shot.wasX = shot.x
    shot.wasY = shot.y
    shot.vy += shot.gravity
    shot.x += shot.vx
    shot.y += shot.vy
    if (overlaps(boxOf(run.hero), boxOf(shot))) {
      if (hurtHero(run, shot.damage, shot.wasX)) burst(run, shot)
    } else if (isInWall(run, shot)) burst(run, shot)
  }
}
