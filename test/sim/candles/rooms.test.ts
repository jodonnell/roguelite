import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { isFree } from "@/src/sim/champions/court"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { spillCake, scatterGold } from "@/src/sim/loot"
import { kindOf } from "@/src/sim/stepFoes"
import { newRun, play, playUntil } from "../play"
import { addFoe, litRun } from "./lit"

const roomOf = (run: ReturnType<typeof litRun>) => run.rooms[run.at]

describe("a castle without a candle", () => {
  it("has nobody in it whom only a candle brings, whichever ringer it is", () => {
    const lost = Array.from({ length: 20 }, (_, gone) =>
      Array.from({ length: 6 }, (_, seed) => newRun({ seed: seed + 1, gone })),
    )
      .flat()
      .flatMap((run) => run.rooms.flatMap(({ foes }) => foes))
      .filter(({ kind }) => kindOf(kind).byCandle)
    expect(lost).toEqual([])
  })
})

describe("the timid taper", () => {
  const withCake = (...lit: Parameters<typeof litRun>) => {
    const run = litRun(...lit)
    spillCake(run, run.hero.x + 60, run.hero.y - 40)
    roomOf(run).loot[0].vx = 0
    run.hero.health = 20
    return run
  }

  it("lets honey cakes run away, which else come by themselves", () => {
    const plain = withCake()
    play(plain, {}, 90)
    expect(roomOf(plain).loot).toEqual([])
    const run = withCake("timidTaper")
    play(run, {}, 90)
    const [cake] = roomOf(run).loot
    expect(Math.abs(cake.x - run.hero.x)).toBeGreaterThan(200)
  })

  it("lets a hero catch one that runs after it, and makes it worth it", () => {
    const plain = withCake()
    const [eaten] = playUntil(plain, () => plain.hero.health > 20).filter(
      ({ type }) => type === "cake",
    )
    const run = withCake("timidTaper")
    play(run, {}, 60)
    const isRight = roomOf(run).loot[0].x > run.hero.x
    const [caught] = playUntil(run, () => run.hero.health > 20, {
      right: isRight,
      left: !isRight,
    }).filter(({ type }) => type === "cake")
    if (eaten.type !== "cake" || caught.type !== "cake") throw new Error()
    expect(caught.value).toBeGreaterThan(eaten.value)
  })
})

describe("treasurer Grabbeth", () => {
  const withGold = () => {
    const run = litRun("treasurersCandle")
    addFoe(run, "candleback", -700)
    // He only comes to where somebody has fallen.
    roomOf(run).fallen.push({ x: 0, y: 0 })
    scatterGold(run, 60, run.hero.x + 620, run.hero.y - 40)
    run.hero.safeSteps = 1e6
    return run
  }
  const treasurerIn = (run: ReturnType<typeof litRun>) =>
    roomOf(run).foes.find(({ kind }) => kind === "treasurer")

  it("comes for the gold that lies about, and takes it", () => {
    const run = withGold()
    playUntil(run, () => (treasurerIn(run)?.purse ?? 0) >= 60)
    expect(roomOf(run).loot).toEqual([])
  })

  it("gives all of it back when he is felled", () => {
    const run = withGold()
    playUntil(run, () => (treasurerIn(run)?.purse ?? 0) >= 60)
    const treasurer = treasurerIn(run)
    if (!treasurer) throw new Error()
    hurtFoe(run, treasurer, 1000, 1)
    const lies = roomOf(run).loot.reduce((sum, { value }) => sum + value, 0)
    expect(lies).toBeGreaterThanOrEqual(60)
  })

  it("leaves with it if nobody stops him, and brings it to the next room", () => {
    const run = withGold()
    const { lostFoes } = roomOf(run)
    playUntil(run, () => (treasurerIn(run)?.purse ?? 0) >= 60)
    playUntil(run, () => !treasurerIn(run), {}, 3000)
    expect(run.candles.treasurer.purse).toBe(60)
    expect(roomOf(run).lostFoes).toBe(lostFoes)
    // A room that he has been to is done with. In another one he is back.
    run.candles.treasurer.seen = []
    scatterGold(run, 10, run.hero.x + 620, run.hero.y - 40)
    playUntil(run, () => (treasurerIn(run)?.purse ?? 0) >= 60)
  })

  it("comes in clear of a ceiling that slants", () => {
    const run = withGold()
    // It hangs where he would come in first.
    const room = roomOf(run)
    const [at, row] = [run.hero.x / CELL + 9, run.hero.y / CELL - 5]
    const grid = room.grid.map((cells, y) =>
      cells.map((cell, x) =>
        y === Math.floor(row) && Math.abs(x - at) < 5 ? "roof up" : cell,
      ),
    )
    room.grid = grid
    playUntil(run, () => !!treasurerIn(run))
    const treasurer = treasurerIn(run)
    if (!treasurer) throw new Error()
    const { left, right, top, bottom } = boxOf(treasurer)
    for (let x = left; x <= right; x += 1) {
      for (let y = top; y < bottom; y += 1) {
        expect(isStoneAt(grid, x, y)).toBe(false)
      }
    }
  })

  it("doesn't come where nobody has fallen", () => {
    const run = withGold()
    roomOf(run).fallen = []
    play(run, {}, 600)
    expect(treasurerIn(run)).toBeUndefined()
  })
})

describe("the sore loser", () => {
  const withTwo = (...lit: Parameters<typeof litRun>) => {
    const run = litRun(...lit)
    const first = addFoe(run, "candleback", -500)
    const last = addFoe(run, "candleback", 500)
    run.hero.safeSteps = 1e6
    return { run, first, last }
  }

  it("makes the last foe of a room furious, and none before", () => {
    const { run, first, last } = withTwo("soreLoser")
    play(run, {}, 10)
    expect(last.isSore).toBe(false)
    hurtFoe(run, first, 1000, 1)
    play(run, {}, 10)
    expect(last.isSore).toBe(true)
  })

  it("doesn't count who only comes by, and who is none of the room's", () => {
    const { run, first, last } = withTwo("soreLoser")
    const guest = addFoe(run, "biter", 700)
    guest.luck = "runs"
    hurtFoe(run, first, 1000, 1)
    play(run, {}, 10)
    expect(last.isSore).toBe(true)
    hurtFoe(run, last, 1000, 1)
    play(run, {}, 10)
    expect(guest.isSore).toBe(false)
  })

  it("lets it do more in the same time, but gives as much warning", () => {
    const watch = (...lit: Parameters<typeof litRun>) => {
      const { run, first, last } = withTwo(...lit)
      hurtFoe(run, first, 1000, 1)
      let strikes = 0
      let warned = 0
      const warnings: number[] = []
      for (let i = 0; i < 3000; i += 1) {
        const before = last.mood
        play(run, {}, 1)
        if (last.mood === "windup") warned += 1
        if (last.mood !== "strike" || before === "strike") continue
        strikes += 1
        warnings.push(warned)
        warned = 0
      }
      return { strikes, warned: Math.min(...warnings) }
    }
    const [calm, sore] = [watch(), watch("soreLoser")]
    expect(sore.strikes).toBeGreaterThan(calm.strikes)
    expect(sore.warned).toBeGreaterThanOrEqual(calm.warned)
  })

  it("has more gold on it", () => {
    const paid = (...lit: Parameters<typeof litRun>) => {
      const { run, first, last } = withTwo(...lit)
      hurtFoe(run, first, 1000, 1)
      play(run, {}, 80)
      roomOf(run).loot = []
      hurtFoe(run, last, 1000, 1)
      return roomOf(run).loot.reduce((sum, { value }) => sum + value, 0)
    }
    expect(paid("soreLoser")).toBeGreaterThan(paid())
  })
})

describe("the stubborn stub", () => {
  const felled = () => {
    const run = litRun("stubbornStub")
    const foe = addFoe(run, "candleback", 500)
    hurtFoe(run, foe, 1000, 1)
    run.hero.safeSteps = 1e6
    return run
  }

  it("leaves a glimmer where a foe falls, and the room isn't won yet", () => {
    const run = felled()
    expect(roomOf(run).foes.map(({ kind }) => kind)).toEqual(["glimmer"])
    expect(roomOf(run).color).toBeLessThan(1)
  })

  it("lets the foe get up again, but only once", () => {
    const run = felled()
    playUntil(run, () => roomOf(run).foes[0].kind === "candleback")
    const [again] = roomOf(run).foes
    expect(again.health).toBeLessThan(kindOf("candleback").health)
    again.safeSteps = 0
    hurtFoe(run, again, 1000, 1)
    expect(roomOf(run).foes).toEqual([])
    expect(roomOf(run).color).toBe(1)
  })

  it("leaves it and gets up clear of the wall, however near that was", () => {
    for (const kind of [
      "biter",
      "candleback",
      "leaflet",
      "puddlewick",
    ] as const) {
      const run = litRun("stubbornStub")
      run.hero.safeSteps = 1e6
      const foe = addFoe(run, kind, 0)
      const { width } = kindOf(kind)
      foe.x = roomOf(run).grid[0].length * CELL - CELL - width / 2
      hurtFoe(run, foe, 1e4, 1)
      const [glimmer] = roomOf(run).foes
      expect(isFree(roomOf(run), boxOf(glimmer))).toBe(true)
      // Something has pushed it into a corner.
      glimmer.x += 30
      playUntil(run, () => roomOf(run).foes[0].kind === kind)
      expect(isFree(roomOf(run), boxOf(roomOf(run).foes[0]))).toBe(true)
    }
  })

  it("is over with a blow at the glimmer", () => {
    const run = felled()
    play(run, {}, 30)
    hurtFoe(run, roomOf(run).foes[0], 1, 1)
    expect(roomOf(run).foes).toEqual([])
    expect(roomOf(run).color).toBe(1)
  })

  it("doesn't let the blow that felled the foe put it out", () => {
    const run = felled()
    hurtFoe(run, roomOf(run).foes[0], 1000, 1)
    expect(roomOf(run).foes).toHaveLength(1)
  })
})
