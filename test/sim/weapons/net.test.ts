import { describe, expect, it } from "vitest"
import type { AnglerKnack } from "@/src/sim/heroes/knacks/angler"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil } from "@/test/sim/play"
import { EMPTY, HALL, wield } from "./wield"

const knackOf = ({ hero }: Run) => hero.knack as AnglerKnack
const press = (run: Run) => {
  const events = play(run, { attack: true }, 1)
  return [...events, ...playUntil(run, ({ hero }) => hero.move === "free")]
}
const three = () => {
  const run = wield("net", HALL.replace("c......", "ccc...."))
  for (const [i, foe] of run.rooms[run.at].foes.entries()) {
    Object.assign(foe, { x: run.hero.x + 60 + i * 30, health: 10_000 })
  }
  return run
}

describe("the moat net", () => {
  it("takes all of them onto the boat with one blow", () => {
    const run = three()
    press(run)
    expect(knackOf(run).boat).toHaveLength(3)
  })

  it("throws all of them with the next", () => {
    const run = three()
    press(run)
    play(run, {}, 30)
    play(run, { attack: true }, 2)
    expect(knackOf(run).boat).toHaveLength(0)
    expect(knackOf(run).tosses).toHaveLength(3)
  })

  it("stirs up more of the moat with somebody who is too heavy", () => {
    const run = wield("net", EMPTY)
    const heavy = createFoe("tollcrab", 5, run.hero.x + 90, run.hero.y)
    Object.assign(heavy, { mood: "rest", moodSteps: -10_000, health: 10_000 })
    run.rooms[run.at].foes.push(heavy)
    press(run)
    expect(knackOf(run).boat).toHaveLength(2)
  })
})
