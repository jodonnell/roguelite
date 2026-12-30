import { createBody, moveBody } from "./body"
import { type FoeName, foes } from "./foes"
import type { Foe, FoeKind } from "./foes/foe"
import type { Run } from "./state"

const GRAVITY = 1.2
const MAX_FALL_SPEED = 20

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
    facing: -1,
    health,
    mood: "idle",
    moodSteps: 0,
    hitWall: false,
  }
}

export const stepFoes = (run: Run) => {
  const { foes: here, grid } = run.rooms[run.at]
  for (const foe of here) {
    foe.moodSteps += 1
    kindOf(foe.kind).act(foe, run)
    foe.vy = Math.min(MAX_FALL_SPEED, foe.vy + GRAVITY)
    foe.hitWall = moveBody(foe, grid).hitWall
  }
}
