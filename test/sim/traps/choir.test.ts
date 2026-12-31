import { overlaps } from "@/src/sim/body"
import type { Run } from "@/src/sim/state"
import { trapKind } from "@/src/sim/stepTraps"
import { comeIn } from "../rooms/getThrough"
import { play, playUntil } from "../play"
import { hallWith, isHurt, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

const start = (seed = 1) => {
  const { run } = hallWith(PLANS.choir, { seed })
  play(run, {}, 2)
  return run
}

/** Puts the hero in reach of a bell, and has it swing. */
const ring = (run: Run, bell: number) => {
  const { left, top, bottom } = trapKind("choir").handles!(trapIn(run))[bell]
  putHero(run, left - 60, (top + bottom) / 2 + 60)
  run.hero.facing = 1
  playUntil(run, ({ hero }) => hero.move === "swing", { attack: true })
  playUntil(run, ({ hero }) => hero.move === "free")
}
const orderIn = (run: Run) => trapIn(run).order

describe("the choir", () => {
  it("has another song in another castle, with each bell once", () => {
    const songs = Array.from({ length: 12 }, (_, seed) => orderIn(start(seed)))
    for (const song of songs) {
      expect(song.toSorted()).toEqual([0, 1, 2, 3])
    }
    expect(new Set(songs.map(String)).size).toBeGreaterThan(1)
  })

  it("sings when its bells are struck in the order of the thread", () => {
    const run = start()
    // It is there to be sung at, so it stands away from the last bell.
    const { left, right } = trapIn(run).box
    const isLastLeft = orderIn(run).at(-1)! < 2
    const foe = putFoe(run, isLastLeft ? right - 20 : left + 20)
    const { health } = foe
    for (const bell of orderIn(run)) ring(run, bell)
    expect(trapIn(run).isSpent).toBe(true)
    const { loot } = run.rooms[run.at]
    expect(loot.some(({ look }) => look === "coin")).toBe(true)
    playUntil(run, () => foe.health < health)
    expect(isHurt(run)).toBe(false)
  })

  it("brings color back with each right bell, and wholly with the last", () => {
    const run = comeIn("lostSong", "bellguard", 0)
    const room = run.rooms[run.at]
    expect(room.color).toBe(0)
    play(run, {}, 2)
    let last = 0
    for (const bell of orderIn(run)) {
      ring(run, bell)
      expect(room.color).toBeGreaterThan(last)
      last = room.color
    }
    expect(room.color).toBe(1)
  })

  it("screams from a bell that is struck too early, and begins again", () => {
    const run = start()
    const [first, , , last] = orderIn(run)
    ring(run, first)
    ring(run, last)
    expect(trapIn(run).count).toBe(0)
    const { left, bottom } = trapKind("choir").handles!(trapIn(run))[last]
    playUntil(
      run,
      (now) => {
        putHero(now, left - 40, bottom)
        return isHurt(now)
      },
      {},
      90,
    )
  })

  it("gives time to run from there", () => {
    const run = start()
    ring(run, orderIn(run)[3])
    playUntil(run, () => trapIn(run).mood === "strike", { left: true })
    playUntil(run, () => trapIn(run).mood === "idle", { left: true })
    expect(isHurt(run)).toBe(false)
  })

  it("has nothing more to give when it has sung", () => {
    const run = start()
    for (const bell of orderIn(run)) ring(run, bell)
    run.rooms[run.at].loot = []
    for (const bell of [0, 1, 2, 3]) ring(run, bell)
    expect(run.rooms[run.at].loot).toEqual([])
  })

  it("hangs its bells too far apart for one swing", () => {
    const run = start()
    const bells = trapKind("choir").handles!(trapIn(run))
    for (const [i, bell] of bells.entries()) {
      for (const other of bells.slice(i + 1)) {
        expect(overlaps({ ...bell, right: bell.right + 100 }, other)).toBe(
          false,
        )
      }
    }
  })
})
