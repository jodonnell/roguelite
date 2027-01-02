import { describe, expect, it } from "vitest"
import { causeOf } from "@/src/draw/danger/blame"
import { createShotsView } from "@/src/draw/shots"
import { hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { NO_INPUT } from "@/src/sim/input"
import { newRun } from "../../sim/play"

const hurtIn = (run: Run) => {
  const hurt = run.events.findLast(({ type }) => type === "heroHurt")
  if (hurt?.type !== "heroHurt") throw new Error("Nothing hurt the hero")
  return hurt
}

const throwAtHero = (run: Run) => {
  const { x, y, height } = run.hero
  run.rooms[run.at].foes = []
  launch(run, {
    look: "blot",
    size: 26,
    damage: 5,
    gravity: 0,
    x: x + 8,
    y: y - height / 2,
    vx: -6,
    vy: 0,
  })
  return run.shots[0]
}

describe("why the hero was hit", () => {
  it("is the foe that touched it, wherever that goes next", () => {
    const run = newRun()
    const foe = createFoe("biter", 77, run.hero.x + 30, run.hero.y)
    run.rooms[run.at].foes = [foe]
    hurtHero(run, 5, foe.x, { foe })
    const cause = causeOf(run, hurtIn(run), null)
    expect(cause?.at().x).toBe(foe.x)
    foe.x += 50
    expect(cause?.at().x).toBe(foe.x)
  })

  it("is the shot, which is still shown though it is gone by the rules", () => {
    const run = newRun()
    const view = createShotsView()
    const shot = throwAtHero(run)
    view.draw(run, 1)
    stepRun(run, NO_INPUT)
    expect(run.shots).not.toContain(shot)
    expect(view.blame(run, hurtIn(run))).toBe(shot)
    const shown = () => view.hot.children[2].children.length
    view.draw(run, 1)
    expect(shown()).toBe(1)
    for (let i = 0; i < 60; i += 1) view.step(run)
    view.draw(run, 1)
    expect(shown()).toBe(0)
  })

  it("is the thrower, if the throw hit before it was ever shown", () => {
    const run = newRun()
    const foe = createFoe("sloshpot", 77, run.hero.x + 30, run.hero.y)
    run.rooms[run.at].foes = [foe]
    hurtHero(run, 5, foe.x, { foe })
    const cause = causeOf(run, { ...hurtIn(run), shot: "blot" }, null)
    expect(cause?.at().x).toBe(foe.x)
  })

  it("shows what hurts before all that is the hero's", () => {
    const run = newRun()
    const view = createShotsView()
    const shot = throwAtHero(run)
    view.draw(run, 1)
    expect(view.hot.children[2].children).toHaveLength(1)
    shot.isFriendly = true
    view.draw(run, 1)
    expect(view.hot.children[2].children).toHaveLength(0)
    // Beside the pieces of what has burst.
    expect(view.view.children).toHaveLength(2)
  })
})
