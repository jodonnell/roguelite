import { describe, expect, it } from "vitest"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { KNOCKS, PATIENCE } from "@/src/sim/furniture/knockingWall"
import { lastRoomBefore } from "@/src/sim/furniture/osbertsDoor"
import { createLore, type Lore } from "@/src/sim/hidden/lore"
import type { Run } from "@/src/sim/state"
import { newRun, play, playUntil } from "../play"
import { standAt, told } from "../secrets/hide"
import { thing } from "./find"

const HEROES = Object.keys(heroes) as HeroName[]

const atWall = (hero: HeroName, lore: Partial<Lore> = {}) => {
  const run = newRun({
    seed: 6,
    ringer: { name: "Wren", hero, quirk: "storyteller" },
    stats: heroes[hero].stats,
    lore: { ...createLore(), ...lore },
  })
  run.rooms[run.at].foes = []
  const { x, y } = thing(run, "knockingWall")
  standAt(run, x, y)
  run.hero.facing = 1
  return run
}
const isIn = (run: Run) => run.castle.rooms[run.at].template === "otherSide"

/** Whether it can strike anew. The beekeeper is free all the time, but has to wait. */
const isReady = ({ hero: { move, knack } }: Run) =>
  move === "free" && (knack?.of !== "beekeeper" || knack.rest === 0)

/** Strikes as often as each of these says, with a pause between them. */
const strikeAs = (run: Run, groups: readonly number[], pause: number) => {
  groups.forEach((count, i) => {
    if (i > 0) play(run, {}, pause)
    for (let blow = 0; blow < count; blow += 1) {
      const { x, y } = thing(run, "knockingWall")
      play(run, { attack: true }, 3)
      playUntil(run, (now) => isReady(now) || isIn(now), {}, 90)
      if (isIn(run) || run.hidden.going) return
      Object.assign(run.hero, { x, y, vx: 0 })
    }
  })
  play(run, {}, 60)
}

describe("the wall of the first room", () => {
  it("knocks for who stands still, two, one, three", () => {
    const run = atWall("bellguard")
    expect(told(play(run, {}, PATIENCE - 60), "knockingWall", "knocks")).toBe(
      false,
    )
    const events = play(run, {}, 400)
    const knocks = events.filter(
      (event) =>
        event.type === "furniture" &&
        event.piece === "knockingWall" &&
        event.what === "knocks",
    )
    expect(knocks).toHaveLength(KNOCKS.length)
  })

  it("says nothing to who is busy", () => {
    const run = atWall("bellguard")
    for (let i = 0; i < 40; i += 1) {
      const events = play(run, i % 2 ? { left: true } : { right: true }, 30)
      expect(told(events, "knockingWall", "knocks")).toBe(false)
    }
  })

  it.each(HEROES)("lets the %s in who knocks back like that", (hero) => {
    const run = atWall(hero)
    strikeAs(run, [2, 1, 3], 70)
    expect(isIn(run)).toBe(true)
    expect(run.hidden.lore?.seen).toContain("otherSide")
  })

  it("lets nobody in who only hits it", () => {
    for (const groups of [[6], [3, 1, 2], [1, 2, 3], [2, 2, 2], [12]]) {
      const run = atWall("bellguard")
      strikeAs(run, groups, 70)
      expect(isIn(run), groups.join()).toBe(false)
    }
  })

  it("is a door for all who come after", () => {
    const run = atWall("bellguard", { seen: ["otherSide"] })
    playUntil(run, isIn, { up: true }, 200)
  })
})

describe("the other door of Osbert", () => {
  it("leads to the room before the last", () => {
    const run = atWall("bellguard", { seen: ["otherSide"] })
    playUntil(run, isIn, { up: true }, 200)
    play(run, {}, 90)
    const { x, y } = thing(run, "osbertsDoor")
    standAt(run, x, y)
    playUntil(run, (now) => !isIn(now), { up: true }, 200)
    expect(run.at).toBe(lastRoomBefore(run))
    expect(run.at).not.toBe(run.castle.boss)
  })
})
