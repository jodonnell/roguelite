import { describe, expect, it } from "vitest"
import { JARS, JARS_FROM, puzzleOf } from "@/src/sim/folk/nearly"
import { play } from "../play"
import { answer, listen, meet } from "./meet"

const seeds = Array.from({ length: 80 }, (_, seed) => seed)

/** Reads the labels as a player does: which of them lie if the gold is there? */
const liesIf = (labels: readonly string[], prize: number) =>
  labels.filter((label, own) => {
    const [, name] = /(me|left|middle|right)/i.exec(label) ?? []
    const place = ["left", "middle", "right"].indexOf(name.toLowerCase())
    const says = (place < 0 ? own : place) === prize
    return says === /^not/i.test(label)
  }).length

describe("Duke Nearly", () => {
  it("lies on just one label, and that gives away just one jar", () => {
    for (const seed of seeds) {
      const { guest } = meet("nearly", { seed })
      const { labels, prize } = puzzleOf(guest)
      const fitting = JARS.map((_, jar) => jar).filter(
        (jar) => liesIf(labels, jar) === 1,
      )
      expect(fitting).toEqual([prize])
    }
  })

  it("lies on each of them now and then, and hides the gold in each jar", () => {
    const puzzles = seeds.map((seed) =>
      puzzleOf(meet("nearly", { seed }).guest),
    )
    expect(new Set(puzzles.map(({ liar }) => liar)).size).toBe(JARS.length)
    expect(new Set(puzzles.map(({ prize }) => prize)).size).toBe(JARS.length)
    const texts = puzzles.map(({ labels }) => labels.join())
    expect(new Set(texts).size).toBeGreaterThan(20)
  })

  it("pays whoever finds the gold", () => {
    const { run, guest } = meet("nearly")
    const { prize } = puzzleOf(guest)
    // His own room has space for all his jars, and here he stands far enough right.
    guest.x = run.hero.x - JARS_FROM[1]
    run.hero.x = guest.x - 60
    answer(run, JARS[prize])
    run.hero.x = guest.x + JARS_FROM[prize]
    play(run, {}, 120)
    expect(run.gold).toBeGreaterThan(1)
    expect(run.folk.known.nearly?.deeds).toBe(1)
  })

  it("costs nothing if one is wrong, and nobody can try twice", () => {
    const { run, guest } = meet("nearly", { gold: 50 })
    answer(run, JARS[(puzzleOf(guest).prize + 1) % JARS.length])
    play(run, {}, 120)
    expect(run.gold).toBe(50)
    expect(guest.did).toBe("fooled")
    expect(run.folk.known.nearly?.deeds).toBe(0)
    expect(listen(run).offers).toEqual([])
  })
})
