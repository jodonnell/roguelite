import { boxOf, createBody, moveBody } from "./body"
import { champions } from "./champions"
import { actAs } from "./champions/champion"
import { crown } from "./champions/crown"
import { type FoeName, foes } from "./foes"
import type { Foe, FoeKind } from "./foes/foe"
import { CELL, type Grid } from "./grid"
import type { Run } from "./state"
import { actInTurn } from "./turns"

const GRAVITY = 1.2
const MAX_FALL_SPEED = 20
/** What a stunned foe keeps of its speed in each step. */
const STUN_BRAKING = 0.86

const names = Object.keys(foes) as FoeName[]
export const kindOf = (name: FoeName): FoeKind => foes[name]

export const foeByMark = (mark: string): FoeName | undefined =>
  names.find((name) => kindOf(name).mark === mark)

export const createFoe = (
  kind: FoeName,
  id: number,
  x: number,
  y: number,
): Foe => {
  const { width, height, health } = kindOf(kind)
  return {
    ...createBody(x, y, width, height),
    kind,
    id,
    homeX: x,
    homeY: y,
    facing: -1,
    health,
    mood: "idle",
    moodSteps: 0,
    attack: "",
    behindSteps: 0,
    aimX: 0,
    aimY: 0,
    stunSteps: 0,
    safeSteps: 0,
    isWarded: false,
    purse: 0,
    hitWall: false,
    waited: 0,
    reign: null,
  }
}

/**
 * Puts foes back where they belong, as if they had never seen the hero. But what
 * they have taken from it they keep.
 */
export const sendHome = (foesHere: readonly Foe[]): Foe[] =>
  foesHere.map(({ kind, id, homeX, homeY, purse, reign }) => {
    const foe = createFoe(kind, id, homeX, homeY)
    foe.purse = purse
    return reign ? crown(foe) : foe
  })

/** Keeps a foe off the edge of its room. Doors are for heroes. */
const keepInside = (foe: Foe, grid: Grid) => {
  const { left, right, top, bottom } = boxOf(foe)
  const width = (grid[0].length - 1) * CELL
  const height = (grid.length - 1) * CELL
  if (left < CELL || right > width) {
    foe.x += left < CELL ? CELL - left : width - right
    foe.vx = 0
    foe.hitWall = true
  }
  if (top < CELL || bottom > height) {
    foe.y += top < CELL ? CELL - top : height - bottom
    foe.vy = 0
  }
}

/** What a foe goes by: its kind, or more than that if it is a champion. */
const actOf = ({ kind, reign }: Foe): FoeKind["act"] => {
  const { act } = kindOf(kind)
  const champion = reign && champions[kind]
  return champion ? actAs(champion, act) : act
}

export const stepFoes = (run: Run) => {
  const { foes: here, grid } = run.rooms[run.at]
  for (const foe of here) {
    const kind = kindOf(foe.kind)
    foe.safeSteps = Math.max(0, foe.safeSteps - 1)
    if (foe.stunSteps > 0) {
      foe.stunSteps -= 1
      foe.vx *= STUN_BRAKING
      if (kind.flies) foe.vy *= STUN_BRAKING
    } else {
      foe.moodSteps += 1
      actInTurn(foe, run, actOf(foe))
    }
    if (!kind.flies) foe.vy = Math.min(MAX_FALL_SPEED, foe.vy + GRAVITY)
    foe.hitWall = moveBody(foe, grid, kind.flies).hitWall
    keepInside(foe, grid)
  }
}
