import { describe, expect, it } from "vitest"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import {
  calm,
  collarOf,
  foeOf,
  give,
  knackOf,
  magpieIn,
  pressKnack,
} from "./magpie"

const isFree = ({ hero, freeze }: Run) => hero.move === "free" && freeze === 0
const spill = () => {
  const run = magpieIn("#.........@.........#")
  give(run, "brass", "bell")
  hurtHero(run, 1, 0)
  play(run, {}, 1)
  return run
}

describe("loot that a hit knocks out of the collar", () => {
  it("lies there, and can be snatched up again", () => {
    const run = spill()
    expect(collarOf(run)).toEqual([])
    playUntil(run, isFree)
    playUntil(run, () => knackOf(run).spilled.every(({ vy }) => vy === 0))
    for (const { x } of knackOf(run).spilled) {
      run.hero.x = x
      play(run, {}, 2)
    }
    expect(collarOf(run).toSorted()).toEqual(["bell", "brass"])
  })

  it("breaks if nobody comes for it", () => {
    const run = spill()
    run.hero.x = 100
    playUntil(run, () => knackOf(run).spilled.length === 0, {}, 400)
    expect(collarOf(run)).toEqual([])
  })
})

describe("a throw with down held", () => {
  it("goes at whoever is near, instead of robbing them", () => {
    const run = magpieIn("#...@..c...........#")
    const foe = foeOf(run)
    calm(foe)
    give(run, "brass")
    const { health } = foe
    pressKnack(run, { down: true })
    playUntil(run, () => foe.health < health, { down: true }, 60)
    expect(knackOf(run).robbed).toEqual({})
  })
})
