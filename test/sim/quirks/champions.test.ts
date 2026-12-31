import { describe, expect, it } from "vitest"
// First, or there is no champion of this kind yet when they are listed: the modules
// import each other, and other files of tests share them.
import "@/src/sim/champions"
import { createPage } from "@/src/sim/champions/leaflet"
import { crown } from "@/src/sim/champions/crown"
import type { Foe } from "@/src/sim/foes/foe"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import type { QuirkName } from "@/src/sim/quirks"
import { knocksFirst } from "@/src/sim/quirks/knocksFirst"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { createFoe, sendHome } from "@/src/sim/stepFoes"
import { foesOf, untilTrick } from "../champions/arena"
import { play, playUntil } from "../play"
import { calmFoe, goldAround, runWith } from "./odd"

/** An heir with this quirk, and one foe in front of it. */
const meet = (quirk: QuirkName, kind: Foe["kind"], isChampion = true) => {
  const run = runWith(quirk)
  const { x, y } = run.hero
  const foe = createFoe(kind, 50, x + 200, y)
  run.rooms[run.at].foes = [isChampion ? crown(foe) : foe]
  run.rooms[run.at].lostFoes = 1
  return { run, foe }
}

const fell = (run: Run, foe: Foe) => {
  foe.health = 1
  foe.safeSteps = 0
  // It falls in the middle of a step, as by a blow.
  run.stats.damage = 1000
  Object.assign(foe, { x: run.hero.x + 90, y: run.hero.y })
  play(run, { attack: true }, 1)
  return playUntil(run, () => !foesOf(run).includes(foe))
}

describe("what quirks do to a champion", () => {
  const sneezeNow = (run: Run) => {
    run.odd.sneezeIn = 1
    return play(run, {}, 1)
  }

  it("a sneeze hurts it, but doesn't break off its trick", () => {
    const { run, foe } = meet("mightySneeze", "sloshpot")
    untilTrick(run, foe)
    const { health, x } = foe
    expect(sneezeNow(run).some(({ type }) => type === "sneeze")).toBe(true)
    expect(foe.health).toBeLessThan(health)
    expect(foe.mood).toBe("windup")
    expect(foe.stunSteps).toBe(0)
    play(run, {}, 3)
    expect(foe.x).toBe(x)
  })

  it("a sneeze sends its ball of ink back", () => {
    const { run } = meet("mightySneeze", "sloshpot")
    calmFoe(run).x += 400
    const { x, y } = run.hero
    launch(run, {
      look: "ball",
      size: 64,
      damage: 16,
      gravity: 0,
      x: x + 150,
      y: y - 40,
      vx: -1,
      vy: 0,
    })
    const events = sneezeNow(run)
    expect(events.some(({ type }) => type === "sentBack")).toBe(true)
    expect(run.shots[0].isFriendly).toBe(true)
  })

  it("a knock doesn't stop its trick, but others wonder", () => {
    const { run, foe } = meet("knocksFirst", "sloshpot")
    untilTrick(run, foe)
    const other = createFoe("biter", 51, run.hero.x + 400, run.hero.y)
    foesOf(run).push(other)
    run.events = [{ type: "room", x: 0, y: 0 }]
    knocksFirst.react?.(run)
    expect(foe.stunSteps).toBe(0)
    expect(other.stunSteps).toBeGreaterThan(0)
  })

  it("it is thrown less far than others, also by who exaggerates", () => {
    const thrown = (isChampion: boolean) => {
      const { run, foe } = meet("exaggerates", "sloshpot", isChampion)
      hurtFoe(run, foe, 1, 1)
      return foe.vx
    }
    expect(thrown(true)).toBeGreaterThan(0)
    expect(thrown(true)).toBeLessThan(thrown(false))
    const { run, foe } = meet("exaggerates", "sloshpot")
    untilTrick(run, foe)
    foe.vx = 0
    hurtFoe(run, foe, 1, 1)
    expect(foe.vx).toBe(0)
  })

  it("its crown is worn as a hat, and is worth more than others", () => {
    const { run, foe } = meet("hatLover", "biter")
    fell(run, foe)
    expect(run.odd.hats?.worn).toEqual(["crown"])
    const goldWith = (hat: "biter" | "crown") => {
      const next = meet("hatLover", "biter", false)
      play(next.run, {}, 1)
      next.run.odd.hats = { worn: [hat, hat, hat, hat], rest: 0 }
      fell(next.run, next.foe)
      return goldAround(next.run)
    }
    expect(goldWith("crown")).toBeGreaterThan(goldWith("biter"))
  })

  it("its crown takes the place of a hat if there is no room for more", () => {
    const { run, foe } = meet("hatLover", "biter")
    play(run, {}, 1)
    run.odd.hats = { worn: Array(8).fill("dingle"), rest: 0 }
    fell(run, foe)
    expect(run.odd.hats.worn).toHaveLength(8)
    expect(run.odd.hats.worn.at(-1)).toBe("crown")
  })
})

describe("a sneeze in the middle of a knack", () => {
  it("waits until the hero is out of its bell", () => {
    const { run } = meet("mightySneeze", "sloshpot", false)
    calmFoe(run)
    play(run, { spell: true }, 1)
    expect(run.hero.move).toBe("knack")
    run.odd.sneezeIn = 1
    const events = play(run, { spell: true }, 5)
    expect(events.some(({ type }) => type === "sneeze")).toBe(false)
    expect(run.hero.move).toBe("knack")
    playUntil(run, () => run.events.some(({ type }) => type === "sneeze"))
    expect(run.hero.move).toBe("free")
  })
})

describe("a copy of Page One", () => {
  const fellCopy = (quirk: QuirkName) => {
    const { run, foe } = meet(quirk, "leaflet")
    calmFoe(run)
    foe.x = run.hero.x + 600
    const page = createPage(foe, 60, 1)
    foesOf(run).push(page)
    const events = fell(run, page)
    events.push(...play(run, {}, 60))
    return { run, types: events.map(({ type }) => type) }
  }

  it("is worth no gold", () => {
    expect(goldAround(fellCopy("storyteller").run)).toBe(0)
    expect(goldAround(fellCopy("onStage").run)).toBe(0)
  })

  it("is still only a copy when the hero comes back", () => {
    const { foe } = meet("storyteller", "leaflet")
    const page = createPage(foe, 60, 1)
    const [back] = sendHome([page])
    expect(back).toMatchObject({ isCopy: true, health: page.health })
  })

  it("gets no hat, no bow and no flower", () => {
    expect(fellCopy("hatLover").run.odd.hats?.worn).toEqual([])
    expect(fellCopy("wellMannered").types).not.toContain("bow")
    expect(fellCopy("greenFingers").types).not.toContain("sprout")
  })
})

describe("someone who bows in a locked room", () => {
  it("can't be hurt until it can move again, also by who arrives", () => {
    const { run, foe } = meet("wellMannered", "biter", false)
    fell(run, foe)
    playUntil(run, () => run.events.some(({ type }) => type === "bow"))
    const { health } = run.hero
    // Whoever arrives does so right on top of it, which is the worst there is.
    const { x, y } = run.hero
    foesOf(run).push(createFoe("biter", 70, x, y))
    let steps = 0
    while (run.odd.busySteps > 0) {
      play(run, {}, 1)
      steps += 1
      expect(hurtHero(run, 10, x)).toBe(false)
    }
    expect(steps).toBeGreaterThan(0)
    // It has a moment to get away.
    play(run, { left: true }, 10)
    expect(run.hero.health).toBe(health)
  })
})
