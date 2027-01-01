import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { CELL, cellAt } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { LAST_PART } from "@/src/sim/parts"
import { rooms } from "@/src/sim/rooms"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { newRun, play, playUntil } from "../play"

/** Castles as a young family meets them, in the first part. */
const RUNS = [0, 1, 2, 5].flatMap((gone) =>
  Array.from({ length: 15 }, (_, seed) => newRun({ gone, seed })),
)
/** And in the parts behind it. */
const DEEPER = Array.from({ length: LAST_PART }, (_, before) =>
  Array.from({ length: 12 }, (_, seed) =>
    newRun({ gone: 12, seed, part: before + 1 }),
  ),
)
const shutIn = ({ rooms }: Run) =>
  rooms.filter(({ siege }) => siege?.gates.length)
const guardsIn = ({ rooms }: Run) =>
  rooms.flatMap(({ siege }, room) => (siege?.isGuard ? [room] : []))

/** Whether one can get from the start to the lord without this room. */
const canGoAround = ({ castle }: Run, room: number) => {
  const seen = new Set([castle.start])
  for (const at of seen) {
    for (const { to } of castle.rooms[at].exits) if (to !== room) seen.add(to)
  }
  return seen.has(castle.boss)
}

const comeIn = (run: Run, room: number) => {
  const { exits } = run.castle.rooms[room]
  const exit = exits.find(({ to }) => to !== run.castle.boss) ?? exits[0]
  enterRoom(run, room, exit.door)
  run.hero.safeSteps = 1e6
  const { siege } = run.rooms[room]
  const home = siege?.homes.find(({ isGrounded, vy }) => !isGrounded && !vy)
  Object.assign(run.hero, { x: home?.x, y: home?.y, vx: 0, vy: 0 })
  return run.rooms[room]
}
const fellAll = (run: Run) => {
  while (run.rooms[run.at].foes.length > 0) {
    for (const foe of run.rooms[run.at].foes) {
      Object.assign(foe, { safeSteps: 0, isWarded: false, mood: "rest" })
      hurtFoe(run, foe, 1000, foe.facing)
    }
    play(run, {}, 1)
  }
}

describe("the way to a lord", () => {
  it("has halls that shut in every part behind the first, mostly two that nobody gets around", () => {
    for (const runs of DEEPER) {
      const counts = runs.map(
        (run) =>
          run.rooms.filter(
            ({ siege }, room) => siege?.gates.length && !canGoAround(run, room),
          ).length,
      )
      expect(Math.min(...counts)).toBeGreaterThan(0)
      const twice = counts.filter((count) => count > 1)
      expect(twice.length).toBeGreaterThan(runs.length / 2)
    }
  })

  it("never has more than two that shut in one part before the last", () => {
    const late = Array.from({ length: 12 }, (_, seed) =>
      newRun({ gone: 12, seed }),
    )
    const before = DEEPER.slice(0, -1).flat()
    for (const run of [...RUNS, ...late, ...before]) {
      expect(shutIn(run).length).toBeLessThan(3)
    }
  })

  it("leaves nobody to run past on the only way through the last part", () => {
    for (const run of DEEPER.at(-1)!) {
      const open = run.castle.rooms.flatMap(({ template, away }, room) => {
        const { siege, foes } = run.rooms[room]
        const isOnWay = room !== run.castle.boss && !canGoAround(run, room)
        const isFight = away > 0 && foes.length > 1
        const isHall = rooms[template].kind === "hall"
        return isHall && isFight && isOnWay && !siege?.gates.length
          ? [template]
          : []
      })
      expect(open).toEqual([])
    }
  })

  it("has no more to fight there for who would have fought anyway", () => {
    const counts = DEEPER.at(-1)!.map((run) => {
      const small = run.rooms.filter(
        ({ siege, screens }) =>
          siege?.isGuard && screens.length < 2 && siege.waves.length > 0,
      )
      return small.length
    })
    // Two in each part have a second wave wherever they are, as before.
    expect(Math.max(...counts)).toBeLessThan(3)
  })

  it("is guarded in nearly every castle, from the first one on", () => {
    const guarded = RUNS.filter((run) => guardsIn(run).length > 0)
    expect(guarded.length).toBeGreaterThan(RUNS.length * 0.9)
    expect(guardsIn(RUNS[0])).not.toEqual([])
  })

  it("has its guards where nobody gets around them", () => {
    for (const run of RUNS) {
      for (const room of guardsIn(run)) {
        expect(canGoAround(run, room)).toBe(false)
      }
    }
  })

  it("leaves the first hall open to the first two heirs, and to them alone", () => {
    const firstHalls = (run: Run) =>
      guardsIn(run).filter((room) => run.castle.rooms[room].away < 2)
    for (const run of RUNS.filter(({ gone }) => gone < 2)) {
      expect(firstHalls(run)).toEqual([])
    }
    const later = RUNS.filter(({ gone }) => gone >= 2)
    expect(later.flatMap(firstHalls)).not.toEqual([])
    // It is one fight, without a second group.
    for (const run of later) {
      for (const room of firstHalls(run)) {
        expect(run.rooms[room].siege?.waves).toEqual([])
      }
    }
  })

  it("shuts twice before nearly everybody from the third heir on", () => {
    const later = RUNS.filter(({ gone }) => gone >= 2)
    const twice = later.filter((run) => shutIn(run).length > 1)
    expect(twice.length).toBeGreaterThan(later.length * 0.9)
  })

  it("shuts behind the hero until they have fallen, and pays nothing more", () => {
    for (const run of RUNS.filter((_, i) => i % 6 === 0)) {
      const [at] = guardsIn(run)
      if (at === undefined) continue
      const room = comeIn(run, at)
      playUntil(run, () => room.siege?.state === "shut")
      playUntil(run, () => {
        fellAll(run)
        return room.siege?.state === "won"
      })
      expect(isWon(room)).toBe(true)
      expect(room.props.some(({ kind }) => kind === "hoard")).toBe(false)
      const lords = run.lordDoors.find((door) => door.room === at)
      for (const { left, bottom } of room.siege?.gates ?? []) {
        if (lords?.box.left === left && lords.box.bottom === bottom) continue
        expect(cellAt(room.grid, left / CELL, bottom / CELL - 1)).toBe("empty")
      }
    }
  })
})

describe("whoever was run past", () => {
  const run = (isVisited: boolean) => {
    const made = newRun({ gone: 5, seed: 3, part: 1 })
    const [at] = guardsIn(made).slice(-1)
    made.rooms.forEach((room, i) => {
      if (i !== at) room.isVisited = isVisited
    })
    const room = comeIn(made, at)
    const waves = room.siege?.waves.length ?? 0
    playUntil(made, () => room.siege?.state === "shut")
    return { made, room, waves }
  }
  const more = ({ room, waves }: ReturnType<typeof run>) =>
    (room.siege?.waves.length ?? 0) - waves

  it("joins the guards at the next hall that they shut", () => {
    const ran = run(true)
    expect(more(ran)).toBe(1)
    expect(ran.made.events.some((e) => e.type === "followed")).toBe(true)
  })

  it("is nobody where the hero has beaten all on the way", () => {
    expect(more(run(false))).toBe(0)
  })

  it("has to fall too before the gates open", () => {
    const { made, room } = run(true)
    const many = room.siege?.count ?? 0
    let comings = 0
    playUntil(made, () => {
      if (made.events.some(({ type }) => type === "waveComes")) comings += 1
      fellAll(made)
      return room.siege?.state === "won"
    })
    expect(comings).toBe(many - 1)
  })
})
