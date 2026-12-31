import { type Box, boxOf, createBody, moveBody } from "./body"
import { champions } from "./champions"
import { actAs } from "./champions/champion"
import { crown } from "./champions/crown"
import { type FoeName, foes } from "./foes"
import { FOE_GRAVITY, type Foe, type FoeKind } from "./foes/foe"
import { CELL, type Grid } from "./grid"
import { isTurnOfFoes, moveSlowed } from "./help"
import type { Run } from "./state"
import { actInTurn } from "./turns"

const MAX_FALL_SPEED = 20
/** What a stunned foe keeps of its speed in each step. */
const STUN_BRAKING = 0.86
const DAZED_BRAKING = 0.9

const names = Object.keys(foes) as FoeName[]
export const kindOf = (name: FoeName): FoeKind => foes[name]

/** All of it that a blow can meet: its body, and what it has beside it. */
export const boxesOf = (foe: Foe): Box[] => {
  const parts = kindOf(foe.kind).parts?.(foe) ?? []
  return [boxOf(foe), ...parts.map(({ box }) => box)]
}

/** All of it that hurts now who touches it, if its touch does harm at all. */
export const harmsOf = (foe: Foe): Box[] => {
  const parts = kindOf(foe.kind).parts?.(foe) ?? []
  const harmful = parts.filter(({ hurts }) => hurts)
  return [boxOf(foe), ...harmful.map(({ box }) => box)]
}

export const foeByMark = (mark: string): FoeName | undefined =>
  names.find((name) => kindOf(name).mark === mark)

export const createFoe = (
  kind: FoeName,
  id: number,
  x: number,
  y: number,
): Foe => {
  const { width, height, health, fallsIn = 0 } = kindOf(kind)
  return {
    ...createBody(x, y - fallsIn, width, height),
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
    bounces: 0,
    cracks: 0,
    aimX: 0,
    aimY: 0,
    stunSteps: 0,
    // What falls in is safe from the start.
    safeSteps: fallsIn > 0 ? 1 : 0,
    isWarded: false,
    purse: 0,
    hitWall: false,
    waited: 0,
    reign: null,
    dazedSteps: 0,
    bond: null,
    turns: 0,
    solo: "",
    isAlone: false,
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
  const isTurn = isTurnOfFoes(run)
  for (const foe of here) {
    const kind = kindOf(foe.kind)
    // A blow throws it as far as ever.
    const pace = foe.stunSteps > 0 ? 1 : run.help.pace
    const hadWall = !isTurn && foe.hitWall
    if (run.hero.isGrounded) foe.bounces = 0
    foe.safeSteps = Math.max(0, foe.safeSteps - 1)
    if (foe.stunSteps > 0) {
      foe.stunSteps -= 1
      foe.vx *= STUN_BRAKING
      if (kind.flies) foe.vy *= STUN_BRAKING
    } else if (isTurn && foe.dazedSteps > 0) {
      foe.dazedSteps -= 1
      foe.mood = "rest"
      foe.moodSteps += 1
      foe.vx *= DAZED_BRAKING
      if (kind.flies) foe.vy *= DAZED_BRAKING
    } else if (isTurn) {
      foe.moodSteps += 1
      // Two that do something together are led by `stepPairs`.
      if (!foe.bond) actInTurn(foe, run, actOf(foe))
    }
    if (!kind.flies) {
      foe.vy = Math.min(MAX_FALL_SPEED, foe.vy + FOE_GRAVITY * pace)
    }
    const move = () => moveBody(foe, grid, kind.flies)
    foe.hitWall = moveSlowed(foe, pace, move).hitWall || hadWall
    keepInside(foe, grid)
  }
}
