import { describe, expect, it } from "vitest"
import { type FolkName, folk } from "@/src/sim/folk"
import { lie } from "../gear/dress"
import { play } from "../play"
import { answer, listen, meet, press, walkOn } from "./meet"

const names = Object.keys(folk) as FolkName[]
const RICH = 5000

describe("talking", () => {
  it("begins with up, and only near somebody", () => {
    const { run } = meet("bristow")
    play(run, {}, 5)
    expect(run.folk.talk).toBeNull()
    press(run, "up")
    expect(run.folk.talk).not.toBeNull()
    walkOn(run)
    run.hero.x = 3 * 60
    press(run, "up")
    expect(run.folk.talk).toBeNull()
  })

  it("waits until a piece that lies there is put on", () => {
    const { run } = meet("bristow")
    lie(run, "lanternHat")
    press(run, "up")
    expect(run.folk.talk).toBeNull()
    expect(run.gear.worn).toMatchObject({ head: { piece: "lanternHat" } })
    press(run, "up")
    expect(run.folk.talk).not.toBeNull()
  })

  it("holds all else still", () => {
    const { run } = meet("bristow")
    press(run, "up")
    const { x, y } = run.hero
    const { step } = run
    play(run, { right: true }, 1)
    expect(run.hero).toMatchObject({ x, y })
    expect(run.step).toBeLessThanOrEqual(step + 1)
  })

  it("can be ended by somebody whom a quirk keeps busy", () => {
    const { run } = meet("bristow")
    press(run, "up")
    run.odd.busySteps = 30
    walkOn(run)
    expect(run.folk.talk).toBeNull()
  })

  it("goes on line by line", () => {
    const { run } = meet("bristow")
    press(run, "up")
    press(run, "up")
    expect(run.folk.talk?.at).toBe(1)
    press(run, "jump")
    expect(run.folk.talk?.at).toBe(2)
  })

  it.each(names)("with %s can be left at any time, at no cost", (name) => {
    const { run } = meet(name, { gold: RICH })
    const { health } = run.hero
    for (let lines = 0; lines < 4; lines += 1) {
      press(run, "up")
      for (let i = 0; i < lines; i += 1) press(run, "up")
      press(run, "down")
      expect(run.folk.talk).toBeNull()
    }
    expect(run.gold).toBe(RICH)
    expect(run.hero.health).toBe(health)
  })

  it.each(names)("with %s costs nothing if one only presses on", (name) => {
    for (const key of ["attack", "jump", "up"] as const) {
      const { run } = meet(name, { gold: RICH })
      const stats = { ...run.stats }
      press(run, "up")
      for (let i = 0; i < 12; i += 1) press(run, key)
      expect(run.gold).toBe(RICH)
      expect(run.stats).toEqual(stats)
    }
  })

  it("doesn't swing or jump with the press that ended it", () => {
    const { run } = meet("bristow")
    listen(run)
    press(run, "attack")
    expect(run.folk.talk).toBeNull()
    expect(run.hero.move).toBe("free")
    expect(run.hero.isGrounded).toBe(true)
  })

  it("tells its tale once in a castle, and then comes to the point", () => {
    const { run } = meet("bristow", { gold: RICH })
    const { said } = listen(run)
    walkOn(run)
    const again = listen(run)
    expect(again.said.length).toBeLessThan(said.length)
    expect(again.said.at(-1)).toBe(said.at(-1))
  })
})

describe.each(names)("the tale of %s", (name) => {
  const { tale, keepsake } = folk[name]

  /** What is said when so much was told, and so much done. */
  const heard = (chapter: number, deeds: number, last = "Barnaby") => {
    const memory = { met: chapter, chapter, deeds, last, did: "left" }
    const { run } = meet(name, { memory: chapter > 0 ? memory : undefined })
    return { run, ...listen(run) }
  }

  it("goes on from heir to heir", () => {
    const openings = tale.map((_, i) => heard(i, 99).said.join())
    expect(new Set(openings).size).toBe(tale.length)
    openings.forEach((said, i) => {
      for (const line of tale[i].lines) {
        const text = typeof line === "string" ? line : line.text
        if (!text.includes("#")) expect(said).toContain(text)
      }
    })
  })

  it("waits until enough was done for its end", () => {
    const end = tale.length - 1
    expect(tale[end].needs).toBeGreaterThan(0)
    const { run } = heard(end, tale[end].needs - 1)
    expect(run.folk.known[name]?.chapter).toBe(end)
  })

  it("ends with a keepsake, which is told in plain words", () => {
    const { run, said } = heard(tale.length - 1, 99)
    expect(said.join()).toContain(keepsake.name)
    expect(said.join()).toContain(keepsake.does)
    expect(run.folk.known[name]?.chapter).toBe(tale.length)
  })

  it("is over then, but not the talking", () => {
    const { said } = heard(tale.length, 99)
    expect(said.length).toBeGreaterThan(0)
    expect(said.join()).not.toContain(keepsake.name)
  })

  it("remembers what the last one did", () => {
    const dids = Object.keys(folk[name].remembers)
    expect(dids).toContain("left")
    const greetings = dids.flatMap((did) =>
      ["fallen", "won", "home"].flatMap((fate) =>
        [2, 3].map((met) => {
          const memory = { met, chapter: 1, deeds: 0, last: "Quill", did }
          const { run } = meet(name, {
            memory: { ...memory, fate: fate as "fallen" | "won" | "home" },
          })
          return listen(run).said[0]
        }),
      ),
    )
    for (const greeting of greetings) expect(greeting).toContain("Quill")
    expect(new Set(greetings).size).toBe(dids.length + 3)
  })
})

/** As many letters as go into two lines of the bubble. */
const TWO_LINES = 100

it.each(names)("%s never says more than two lines at a time", (name) => {
  const { tale, remembers, fell, cameHome, won, small, poked, supper } =
    folk[name]
  const text = (line: string | { text: string }) =>
    (typeof line === "string" ? line : line.text)
      .replace("#last", "Barnaby")
      .replace("#heir", "Barnaby")
      .replace("#names", "Barnaby, Barnaby, Barnaby and Barnaby")
  const all = [
    ...tale.flatMap(({ lines }) => lines),
    ...Object.values(remembers),
    fell,
    cameHome,
    won,
    ...small,
    poked,
    supper,
  ].map(text)
  // And whatever it says about its business, in some castles.
  for (let seed = 0; seed < 12; seed += 1) {
    const { run } = meet(name, { seed, gold: RICH })
    const { said, offers } = listen(run)
    all.push(...said)
    walkOn(run)
    for (const id of offers) {
      const again = meet(name, { seed, gold: RICH })
      all.push(...answer(again.run, id).said)
    }
  }
  for (const line of all) {
    expect(line.length, line).toBeLessThanOrEqual(TWO_LINES)
    expect(line).not.toContain("#")
    expect(line).not.toContain("undefined")
  }
})
