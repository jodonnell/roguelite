import { describe, expect, it } from "vitest"
import { chambersOf, modelCastle } from "@/src/sim/furniture/modelCastle"
import { toyOf } from "@/src/sim/furniture/toy"
import { createLore, TOYS } from "@/src/sim/hidden/lore"
import type { Loot } from "@/src/sim/loot"
import { PROPS } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { newRun, play, playUntil } from "../play"
import { goTo, standAt, told } from "../secrets/hide"
import { castleWith, inside, thing, wayPiece } from "./find"

const worthOf = (loot: readonly Loot[]) =>
  loot.reduce((sum, { look, value }) => sum + (look === "coin" ? value : 0), 0)

/** Strikes a place of the model, wherever that is. */
const strikeRoom = (run: Run, room: number) => {
  const model = thing(run, "modelCastle")
  const { box } = chambersOf(model, run).find((one) => one.room === room)!
  const held = { x: (box.left + box.right) / 2 - 50, y: box.bottom + 20 }
  standAt(run, held.x, held.y)
  run.hero.facing = 1
  run.hero.isGrounded = false
  return play(run, { attack: true }, 24)
}

describe("a mouse hole", () => {
  it("lets in whoever kneels before it", () => {
    const { run, way } = castleWith("smallHouse")
    goTo(run, way.room)
    const { x, y } = wayPiece(run, way)
    standAt(run, x, y)
    play(run, {}, 200)
    expect(run.at).toBe(way.room)
    playUntil(run, ({ at }) => at === way.to, { down: true }, 200)
  })
})

describe("the model of the castle", () => {
  it("has every screen of every room, and room for all of them", () => {
    for (let from = 1; from < 60; from += 12) {
      const { run } = inside("smallHouse", { from })
      const chambers = chambersOf(thing(run, "modelCastle"), run)
      const screens = run.rooms.flatMap((one) => one.screens)
      expect(chambers).toHaveLength(screens.length)
      for (const { box } of chambers) {
        expect(box.left).toBeGreaterThan(60)
        expect(box.top).toBeGreaterThan(120)
      }
    }
  })

  it("stays clear of the step beside it, however wide the castle is", () => {
    const { run } = inside("smallHouse")
    const { grid } = run.rooms[run.at]
    const inOneRow = run.castle.rooms.map((room, i) => ({
      ...room,
      column: i,
      row: 0,
    }))
    const wide = {
      ...run,
      castle: { ...run.castle, rooms: inOneRow },
      rooms: run.rooms.map((room) => ({
        ...room,
        screens: [{ column: 0, row: 0 }],
      })),
    }
    // What falls out of it there would stay in the stone.
    for (const { box } of chambersOf(thing(run, "modelCastle"), wide))
      expect(isStoneAt(grid, box.right - 1, box.bottom - 1)).toBe(false)
  })

  it("shakes the real room when it is struck", () => {
    const { run } = inside("smallHouse")
    const hasJar = ({ props }: Run["rooms"][number]) =>
      props.some(({ kind }) => kind === "jar")
    const { box: _, room } = chambersOf(thing(run, "modelCastle"), run).find(
      (one) => hasJar(run.rooms[one.room]),
    )!
    expect(told(strikeRoom(run, room), "modelCastle", "shakes")).toBe(true)
    const struck = thing(run, "modelCastle").length
    expect(hasJar(run.rooms[struck])).toBe(false)
    expect(run.rooms[struck].loot.length).toBeGreaterThan(0)
  })
})

describe("what falls out of the model", () => {
  /** Strikes every room of it, and tells how much gold there is then. */
  const shakeAll = (run: Run) => {
    const model = thing(run, "modelCastle")
    chambersOf(model, run).forEach((_, which) => {
      modelCastle.struck?.(model, run, 1, which)
      play(run, {}, 20)
    })
    return run.gold + worthOf(run.rooms[run.at].loot)
  }

  it("is worth more than a chest, on top of what is in the jars", () => {
    const { run } = inside("smallHouse")
    // Whoever has been everywhere finds something as well.
    for (const room of run.rooms) room.props = []
    expect(shakeAll(run)).toBeGreaterThan(PROPS.chest.gold * 1.3)
  })

  it("is there once for each room", () => {
    const { run } = inside("smallHouse")
    const here = shakeAll(run)
    expect(shakeAll(run)).toBe(here)
  })
})

describe("the toys", () => {
  it("has one in the house at a time, which is great in the next castle", () => {
    const { run } = inside("smallHouse")
    for (const which of [1, 2]) {
      const piece = thing(run, "toy", which)
      standAt(run, piece.x - 60, piece.y)
      run.hero.facing = 1
      play(run, { attack: true }, 24)
      play(run, {}, 30)
      expect(run.hidden.lore?.small).toBe(toyOf(piece, run))
    }
    const all = TOYS.map((_, which) => thing(run, "toy", which).state)
    expect(all.filter((state) => state === "in")).toHaveLength(1)
  })

  it.each(TOYS)("puts a great %s into some hall", (small) => {
    let found = 0
    for (let seed = 1; seed <= 30; seed += 1) {
      const run = newRun({ seed, lore: { ...createLore(), small } })
      const { great } = run.hidden
      if (!great) continue
      expect(great.toy).toBe(small)
      found += 1
    }
    expect(found).toBeGreaterThan(26)
  })

  it("is worth something, if it is a coin or a cake", () => {
    for (const small of ["coin", "cake"] as const) {
      const run = newRun({ seed: 3, lore: { ...createLore(), small } })
      goTo(run, run.hidden.great!.room)
      const kind = small === "coin" ? "greatCoin" : "greatCake"
      const { x, y } = thing(run, kind)
      for (let i = 0; i < 8; i += 1) {
        standAt(run, x - 110, y)
        run.hero.facing = 1
        play(run, { attack: true }, 24)
        play(run, {}, 20)
      }
      expect(thing(run, kind).state).toBe("gone")
      if (small === "coin") expect(run.gold).toBeGreaterThan(10)
    }
  })
})

describe("the small door", () => {
  const lore = { ...createLore(), small: "door" as const }

  it("is a great one in the next castle, and leads into the small house", () => {
    const run = newRun({ seed: 5, lore })
    goTo(run, run.hidden.great!.room)
    const { x, y } = thing(run, "greatDoor")
    standAt(run, x, y)
    expect(run.hidden.lore?.hasSmallDoor).toBe(false)
    playUntil(run, ({ at }) => at !== run.hidden.great!.room, { up: true }, 200)
    expect(run.castle.rooms[run.at].template).toBe("smallHouse")
    expect(run.hidden.lore?.hasSmallDoor).toBe(true)
  })

  it("leaves a way out on foot to who came by the great one", () => {
    const run = newRun({ seed: 5, lore })
    const house = run.hidden.ways.find(({ kind }) => kind === "smallHouse")!
    goTo(run, run.hidden.great!.room)
    const { x, y } = thing(run, "greatDoor")
    standAt(run, x, y)
    playUntil(run, ({ at }) => at === house.to, { up: true }, 200)
    const [{ side, box }] = run.rooms[house.to].doors
    const isLeft = side === "left"
    standAt(run, isLeft ? box.left + CELL : box.right - CELL, box.bottom)
    playUntil(run, ({ at }) => at !== house.to, {
      left: isLeft,
      right: !isLeft,
    })
    expect(run.at).toBe(house.room)
  })

  it("lets a run begin in the small house, and go on wherever one strikes", () => {
    for (let seed = 1; seed <= 25; seed += 1) {
      const run = newRun({ seed, lore, isBySmallDoor: true })
      expect(run.castle.rooms[run.at].template).toBe("smallHouse")
      play(run, {}, 60)
      strikeRoom(run, run.castle.boss)
      play(run, {}, 80)
      expect(run.at).not.toBe(run.castle.boss)
      if (!run.hidden.isChoosing) continue
      const { room } = chambersOf(thing(run, "modelCastle"), run).find(
        (one) => one.room === run.castle.start,
      )!
      strikeRoom(run, room)
      play(run, {}, 80)
      expect(run.hidden.isChoosing).toBe(false)
      expect(run.castle.rooms[run.at].template).not.toBe("smallHouse")
    }
  })
})
