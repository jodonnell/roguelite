import { describe, expect, it } from "vitest"
import { answer, listen, meet } from "./meet"

const statsAfter = (id: string) => {
  const { run } = meet("selvage")
  const { health, damage } = run.stats
  answer(run, id)
  return { run, before: { health, damage }, after: run.stats }
}

describe("Mistress Selvage", () => {
  it("takes one in: less health for harder blows", () => {
    const { before, after } = statsAfter("in")
    expect(after.health).toBeLessThan(before.health)
    expect(after.damage).toBeGreaterThan(before.damage)
  })

  it("lets one out: more health for softer blows", () => {
    const { run, before, after } = statsAfter("out")
    expect(after.health).toBeGreaterThan(before.health)
    expect(after.damage).toBeLessThan(before.damage)
    expect(run.hero.health).toBe(after.health)
  })

  it("never fells anybody by it", () => {
    const { run } = meet("selvage")
    run.hero.health = 1
    answer(run, "in")
    expect(run.hero.health).toBe(1)
    expect(run.ending).toBeNull()
  })

  it("does so once in a castle", () => {
    const { run } = statsAfter("in")
    expect(listen(run).offers).toEqual([])
  })

  it("tells whose offcuts are in the coat", () => {
    const names = ["Barnaby", "Maud", "Quill"]
    const memory = { met: 3, chapter: 3, deeds: 3, names, last: "Quill" }
    const { run } = meet("selvage", { memory })
    const said = listen(run).said.join()
    for (const name of names) expect(said).toContain(name)
  })
})
