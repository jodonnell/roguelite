import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { hurtHero } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { type TrinketName, trinkets } from "@/src/sim/trinkets"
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

const NEAR = "#....@..c..........#"
const FAR = "#....@......c......#"

const hotOf = (run: Run) => knackOf(run).collar.map(({ isHot }) => !!isHot)
/** In the middle of a blow, for as long as a test lasts. */
const striking = (foe: Foe) => {
  calm(foe)
  foe.mood = "strike"
}
const dashThrough = (run: Run, mood: "strike" | "windup" | "rest") => {
  const foe = foeOf(run)
  const events = playUntil(
    run,
    ({ hero }) => {
      Object.assign(foe, { mood, moodSteps: 1, stunSteps: 0 })
      return hero.move === "free" && hero.x > foe.x
    },
    { dash: true, right: true },
    60,
  )
  return events
}
const shoot = (run: Run, vx: number) => {
  const { x, y } = run.hero
  const shape = { size: 30, damage: 9, gravity: 0, vy: 0 }
  launch(run, { look: "blot", x: x + 140, y: y - 40, vx, ...shape })
}
const lossBy = (run: Run) => {
  const foe = foeOf(run)
  foe.health = 1000
  pressKnack(run)
  playUntil(run, () => foe.health < 1000, {}, 90)
  return 1000 - foe.health
}

describe("what the magpie takes out of a blow", () => {
  it("is taken by a dash through the blow, which doesn't hurt", () => {
    const run = magpieIn(NEAR)
    calm(foeOf(run))
    const { health } = run.hero
    dashThrough(run, "strike")
    expect(run.hero.health).toBe(health)
    expect(hotOf(run)).toEqual([true])
  })

  it("is taken out of a wind-up too, and never comes then", () => {
    const run = magpieIn(NEAR)
    const foe = foeOf(run)
    foe.health = 1000
    calm(foe)
    dashThrough(run, "windup")
    expect(hotOf(run)).toEqual([true])
    const { step } = run
    Object.assign(foe, { mood: "idle", moodSteps: 0 })
    run.hero.safeSteps = 10_000
    playUntil(run, () => foe.mood === "windup")
    expect(run.step - step).toBeGreaterThan(200)
  })

  it("is taken from a lord too, whose blow hurts no more until the next one", () => {
    const run = magpieIn("#....@...X.........#")
    const lord = foeOf(run)
    calm(lord)
    Object.assign(lord, { attack: "nip", mood: "windup", moodSteps: 0 })
    const { health } = run.hero
    run.hero.x = lord.x - lord.width / 2 - 60
    play(run, { dash: true, right: true }, 8)
    expect(hotOf(run)).toEqual([true])
    playUntil(run, ({ hero, freeze }) => freeze === 0 && hero.move === "free")
    const meets = (mood: Foe["mood"]) => {
      Object.assign(lord, { mood, moodSteps: 0 })
      play(run, {}, 1)
      run.hero.safeSteps = 0
      hurtHero(run, 5, lord.x, { foe: lord })
      return health - run.hero.health
    }
    expect(meets("strike")).toBe(0)
    expect(meets("windup")).toBeGreaterThan(0)
  })

  it("is a shot as well, if the dash goes through that", () => {
    const run = magpieIn("#.....@...........#")
    shoot(run, -9)
    const { health } = run.hero
    play(run, { dash: true }, 12)
    expect(run.shots).toEqual([])
    expect(hotOf(run)).toEqual([true])
    expect(run.hero.health).toBe(health)
  })

  it("isn't there when nobody strikes", () => {
    const run = magpieIn(NEAR)
    calm(foeOf(run))
    dashThrough(run, "rest")
    expect(collarOf(run)).toEqual([])
  })

  it("pushes out the oldest of a full collar", () => {
    const run = magpieIn(NEAR)
    calm(foeOf(run))
    give(run, "moon", "stamp", "ink")
    dashThrough(run, "strike")
    expect(collarOf(run).slice(0, 2)).toEqual(["stamp", "ink"])
    expect(hotOf(run)).toEqual([false, false, true])
  })

  it("is hot too when the foe is robbed as it strikes", () => {
    const run = magpieIn(NEAR)
    striking(foeOf(run))
    pressKnack(run)
    playUntil(run, ({ hero }) => hero.move === "free")
    expect(hotOf(run)).toEqual([true])
    const calmly = magpieIn(NEAR)
    calm(foeOf(calmly))
    pressKnack(calmly)
    playUntil(calmly, ({ hero }) => hero.move === "free")
    expect(hotOf(calmly)).toEqual([false])
  })

  it("is hot if it was a shot in the air, but not if it only lay there", () => {
    const pluck = (vx: number) => {
      const run = magpieIn("#.....@...........#")
      shoot(run, vx)
      pressKnack(run)
      return hotOf(run)
    }
    expect(pluck(-9)).toEqual([true])
    expect(pluck(0)).toEqual([false])
  })

  it("hits much harder than other loot, and opens the foe to the knives", () => {
    const lossWith = (isHot: boolean) => {
      const run = magpieIn(FAR)
      calm(foeOf(run))
      knackOf(run).collar.push({ trinket: "brass", thrown: 0, isHot })
      const loss = lossBy(run)
      return { loss, isOpen: foeOf(run).id in knackOf(run).marks }
    }
    const [hot, cold] = [lossWith(true), lossWith(false)]
    expect(hot.loss).toBeGreaterThan(cold.loss * 2)
    expect(hot.isOpen).toBe(true)
    expect(cold.isOpen).toBe(false)
  })

  it("stops even a lord as he winds up", () => {
    const run = magpieIn("#....@......X......#")
    const lord = foeOf(run)
    calm(lord)
    Object.assign(lord, { attack: "nip", mood: "windup", moodSteps: 0 })
    knackOf(run).collar.push({ trinket: "stamp", thrown: 0, isHot: true })
    const { health } = lord
    pressKnack(run)
    playUntil(run, () => lord.health < health, {}, 90)
    expect(lord.mood).not.toBe("windup")
  })

  it("goes straight back at its owner with the next press", () => {
    const run = magpieIn(NEAR)
    const foe = foeOf(run)
    foe.health = 1000
    calm(foe)
    dashThrough(run, "strike")
    calm(foe)
    const { health } = foe
    expect(run.hero.facing).toBe(1)
    pressKnack(run)
    expect(collarOf(run)).toEqual([])
    expect(run.hero.facing).toBe(-1)
    playUntil(run, () => foe.health < health, {}, 60)
  })

  it("finds its owner, whichever way is held", () => {
    for (const keys of [{ right: true }, { left: true }, { up: true }]) {
      const run = magpieIn(NEAR)
      const foe = foeOf(run)
      foe.health = 1000
      calm(foe)
      dashThrough(run, "strike")
      calm(foe)
      pressKnack(run, keys)
      playUntil(run, () => foe.health < 1000, keys, 60)
    }
  })

  it("goes after its owner if that gets out of the way", () => {
    const run = magpieIn(FAR)
    const foe = foeOf(run)
    foe.health = 1000
    calm(foe)
    knackOf(run).collar.push({
      trinket: "flame",
      thrown: 0,
      isHot: true,
      owner: foe.id,
    })
    pressKnack(run)
    playUntil(run, () => {
      foe.y = run.hero.y - 200
      foe.vy = 0
      return foe.health < 1000
    })
  })

  it("goes at whoever is there if its owner has fallen", () => {
    const run = magpieIn(FAR)
    const foe = foeOf(run)
    calm(foe)
    run.hero.facing = -1
    const held = { trinket: "ink", thrown: 0, isHot: true, owner: 999 } as const
    knackOf(run).collar.push({ ...held })
    expect(lossBy(run)).toBeGreaterThan(0)
  })

  it("hits as hard whatever it is", () => {
    const losses = (Object.keys(trinkets) as TrinketName[]).map((trinket) => {
      const run = magpieIn(FAR)
      calm(foeOf(run))
      knackOf(run).collar.push({ trinket, thrown: 0, isHot: true })
      return lossBy(run)
    })
    expect(new Set(losses).size).toBe(1)
  })

  it("is still there after a wound", () => {
    const run = magpieIn(NEAR)
    calm(foeOf(run))
    dashThrough(run, "strike")
    run.hero.safeSteps = 0
    hurtHero(run, 1, 0)
    play(run, {}, 2)
    expect(hotOf(run)).toEqual([true])
  })

  it("may be a word that comes back out of the great record", () => {
    const meets = (keys: Parameters<typeof play>[1]) => {
      const run = magpieIn("#...@.............#")
      play(run, { ...keys, right: true }, 2)
      const { health } = run.hero
      for (let i = 0; i < 4; i += 1) {
        hurtHero(run, 5, run.hero.x, { piece: "greatRecord" })
        play(run, { right: true }, 1)
      }
      return { lost: health - run.hero.health, collar: collarOf(run), run }
    }
    const through = meets({ dash: true })
    expect(through.lost).toBe(0)
    // One word, however long it sounds.
    expect(through.collar).toEqual(["ink"])
    expect(hotOf(through.run)).toEqual([true])
    expect(meets({}).lost).toBeGreaterThan(0)
  })

  it("has cooled down when it is caught again", () => {
    const run = magpieIn(FAR)
    calm(foeOf(run))
    foeOf(run).health = 1000
    knackOf(run).collar.push({ trinket: "brass", thrown: 0, isHot: true })
    pressKnack(run)
    playUntil(run, () => collarOf(run).length > 0, {}, 200)
    expect(hotOf(run)).toEqual([false])
  })
})

it("throws harder in a family with more might", () => {
  const lossAt = (damage: number) => {
    const run = magpieIn(FAR)
    calm(foeOf(run))
    run.stats = { ...run.stats, damage }
    give(run, "stamp")
    play(run, {}, 1)
    return lossBy(run)
  }
  expect(lossAt(4)).toBeCloseTo(lossAt(2) * 2)
})
