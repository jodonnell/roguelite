import { describe, expect, it } from "vitest"
import type { Feller } from "@/src/sim/feller"
import { statsOf } from "@/src/sim/ringers"
import { createLegacy, endRun, type Legacy } from "@/src/sim/legacy"
import { fellLucky } from "@/src/sim/lucky/beaten"
import { stepLoot } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { castleWith, luckWith, luckyOf } from "./lucky/chases"
import { newRun } from "./play"

const BITER: Feller = { type: "foe", kind: "biter", isChampion: false }
const LORD: Feller = { type: "foe", kind: "tollcrab", isChampion: false }

/** A family that isn't at its beginning any more, so that no boots are searched. */
const family = (run: Run): Legacy => {
  const legacy = createLegacy(1)
  legacy.family.push({ ...run.ringer, gold: 0, rooms: 1, hasWon: false })
  return legacy
}

const fall = (felledBy: Feller, gold: number, run = newRun()) => {
  Object.assign(run, { ending: "fallen", felledBy, gold })
  const legacy = family(run)
  endRun(legacy, run)
  return legacy
}

/** All that anybody has of it now. */
const allOf = ({ gold, luck, hoard }: Legacy) => gold + luck.gold + hoard.gold

describe("the purse of whoever falls", () => {
  it("bursts into three: a quarter home, half for the lucky one, a quarter for the hunter", () => {
    const legacy = fall(BITER, 400)
    expect(legacy.gold).toBe(100)
    expect(legacy.luck.gold).toBe(200)
    expect(legacy.hoard.gold).toBe(100)
    expect(legacy.family.at(-1)?.heaps).toEqual({
      home: 100,
      lucky: 200,
      hunter: 100,
    })
  })

  it("takes what more gets home from the lucky one, and not from the hunter", () => {
    const run = newRun({ stats: statsOf(newRun().ringer, { deepPurse: 5 }) })
    const legacy = fall(BITER, 400, run)
    expect([legacy.gold, legacy.luck.gold, legacy.hoard.gold]).toEqual([
      200, 100, 100,
    ])
  })

  it("leaves the half to the hunter if there is no lucky one", () => {
    const legacy = fall(LORD, 400)
    expect(legacy.gold).toBe(100)
    expect(legacy.luck.kind).toBeNull()
    expect(legacy.hoard.gold).toBe(300)
  })

  it("never loses a coin, nor makes one", () => {
    for (const felledBy of [BITER, LORD]) {
      for (let gold = 0; gold < 25; gold += 1)
        expect(allOf(fall(felledBy, gold))).toBe(gold)
    }
  })

  it("teaches the hunter nothing, and hangs it no hat on", () => {
    const { hoard } = fall(LORD, 400)
    expect(hoard).toMatchObject({ cunning: 0, felled: 0, kept: [] })
  })

  it("comes home whole with whoever comes home", () => {
    const run = newRun()
    Object.assign(run, { ending: "home", gold: 400 })
    const legacy = family(run)
    endRun(legacy, run)
    expect(legacy.gold).toBe(400)
    expect(legacy.hoard.gold).toBe(0)
  })
})

describe("the gold of the lucky one", () => {
  const LUCK = luckWith("biter", { gold: 200 })

  it.each(["fallen", "home", "won"] as const)(
    "goes to the hunter if nobody got it back, once the run is %s",
    (ending) => {
      const run = newRun({ luck: LUCK })
      Object.assign(run, { ending, felledBy: LORD })
      const legacy = family(run)
      endRun(legacy, run)
      expect(legacy.hoard.gold).toBe(200)
      expect(legacy.luck.kind).toBeNull()
    },
  )

  it("goes there too if it fells the next one, which it takes half of", () => {
    const run = newRun({ luck: LUCK })
    const legacy = fall({ ...BITER, isLucky: true }, 400, run)
    expect(legacy.luck.hats).toHaveLength(2)
    expect(legacy.luck.gold).toBe(200)
    expect(legacy.hoard.gold).toBe(300)
  })

  it("is the hero's as far as that picks it up, and the rest is the hunter's", () => {
    const run = castleWith(LUCK)
    const { x, y } = run.hero
    const foe = Object.assign(luckyOf(run).foe, { x, y })
    fellLucky(run, foe)
    run.stats.coinReach = 1e5
    const room = run.rooms[run.at]
    room.loot = room.loot.filter(({ look }) => look === "coin")
    const { loot } = room
    // One coin lies where nobody goes.
    const [left] = loot.splice(0, 1)
    for (let i = 0; i < 300; i += 1) stepLoot(run)
    expect(run.gold).toBe(200 - left.value)
    run.ending = "home"
    const legacy = family(run)
    endRun(legacy, run)
    expect(legacy.gold).toBe(200 - left.value)
    expect(legacy.hoard.gold).toBe(left.value)
  })

  it("doesn't grow in the hoard by what the lucky one had of its own", () => {
    const run = newRun({ luck: luckWith("biter", { gold: 2 }) })
    expect(luckyOf(run).gold).toBeGreaterThan(2)
    Object.assign(run, { ending: "home" })
    const legacy = family(run)
    endRun(legacy, run)
    expect(legacy.hoard.gold).toBe(2)
  })

  it("is claimed from a fall that a foe stood by", () => {
    const run = newRun()
    const { x, y } = run.hero
    run.rooms[run.at].foes = [createFoe("biter", 1, x + 100, y)]
    const legacy = fall({ type: "spikes" }, 400, run)
    expect(legacy.luck).toMatchObject({ gold: 200, isClaim: true })
  })
})
