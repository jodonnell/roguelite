import { describe, expect, it } from "vitest"
import { giveFind } from "@/src/sim/finds/bag"
import { SLAB } from "@/src/sim/furniture/looseSlab"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { goTo, standAt } from "../secrets/hide"
import { castleWith, inside, thing, wayPiece } from "./find"

const kneel = (run: Run) => {
  const { x, y } = thing(run, "honestBox")
  standAt(run, x, y)
  play(run, {}, 5)
  playUntil(run, () => run.finds.offer !== null, { down: true }, 100)
}
/** Takes the first card, or none. */
const choose = (run: Run, isTaking: boolean) => {
  play(run, {}, 30)
  if (!isTaking) {
    play(run, { down: true }, 2)
    play(run, {}, 2)
  } else {
    play(run, { left: true }, 2)
    play(run, {}, 2)
    play(run, { right: true }, 2)
    play(run, {}, 2)
  }
  play(run, { attack: true }, 2)
  play(run, {}, 5)
}

describe("a loose slab", () => {
  it("gives way when it is jumped on often enough", () => {
    const { run, way } = castleWith("leaveOne")
    goTo(run, way.room)
    const { x, y } = wayPiece(run, way)
    standAt(run, x, y - SLAB.height)
    play(run, {}, 200)
    expect(run.at).toBe(way.room)
    for (let i = 0; i < 6 && run.at === way.room; i += 1) {
      play(run, { jump: true }, 20)
      play(run, {}, 60)
    }
    expect(run.at).toBe(way.to)
  })
})

describe("the honest box", () => {
  it("gives a find to who has none to leave", () => {
    const { run } = inside("leaveOne")
    kneel(run)
    const [card] = run.finds.offer!.cards
    choose(run, true)
    expect(run.finds.has).toEqual([card])
    expect(run.hidden.lore?.box).toBeNull()
  })

  it("has what one before has left, and lets go of nothing for nothing", () => {
    const first = inside("leaveOne").run
    kneel(first)
    const [own, , other] = first.finds.offer!.cards
    const { run } = inside("leaveOne", { lore: { box: own } })
    giveFind(run, other)
    kneel(run)
    expect(run.finds.offer!.cards[0]).toBe(own)
    choose(run, false)
    expect(run.finds.has).toEqual([other])
    expect(run.hidden.lore?.box).toBe(own)
    play(run, {}, 10)
    kneel(run)
    choose(run, true)
    expect(run.finds.has).toEqual([own])
    expect(run.hidden.lore?.box).toBe(other)
  })

  it("does so once in a castle", () => {
    const { run } = inside("leaveOne")
    kneel(run)
    choose(run, true)
    play(run, {}, 20)
    play(run, { down: true }, 120)
    expect(run.finds.offer).toBeNull()
  })
})
