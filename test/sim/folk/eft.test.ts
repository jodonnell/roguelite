import { describe, expect, it } from "vitest"
import type { Run } from "@/src/sim/state"
import { createFoe, kindOf } from "@/src/sim/stepFoes"
import { comeInto, play, playUntil } from "../play"
import { answer, besieged, listen, meet, wound } from "./meet"

const RICH = 200
const LONG = 5 * 60 * 60

/** The bet is made, and the hero is in a room with foes, where nothing hurts it. */
const bet = (id: string) => {
  const { run, guest } = meet("eft", { gold: RICH })
  answer(run, id)
  const isHall = (_: unknown, room: number) =>
    room !== run.at &&
    run.rooms[room].foes.length > 0 &&
    !run.rooms[room].foes.some(({ kind }) => kindOf(kind).isBoss)
  const hall = run.rooms.findIndex(isHall)
  comeInto(run, hall)
  run.hero.safeSteps = Infinity
  // One that does nothing is enough.
  const { x, y } = run.hero
  run.rooms[hall].foes = [createFoe("candleback", 90, x + 400, y)]
  run.rooms[hall].siege = null
  play(run, {}, 2)
  // What clearing the room brings by itself isn't what this is about.
  const { clearing } = run.rooms[hall]
  if (clearing) run.rooms[hall].clearing = { ...clearing, isDone: true }
  return { run, guest, staked: RICH - run.gold }
}
const win = (run: Run) => {
  run.rooms[run.at].foes = []
  play(run, {}, 90)
}

describe("Eft Evenhand", () => {
  it("takes the stake at once", () => {
    expect(bet("unhurt").staked).toBeGreaterThan(0)
  })

  it.each(["unhurt", "quick"])("pays more than was staked: %s", (id) => {
    const { run, guest } = bet(id)
    win(run)
    expect(run.gold).toBeGreaterThan(RICH)
    expect(guest.did).toBe("won")
    expect(run.folk.known.eft?.deeds).toBe(1)
  })

  it("keeps the stake if a blow lands", () => {
    const { run, guest, staked } = bet("unhurt")
    run.stats.goldDropped = 0
    wound(run)
    play(run, {}, 60)
    run.hero.safeSteps = Infinity
    win(run)
    expect(run.gold).toBe(RICH - staked)
    expect(guest.did).toBe("lost")
  })

  it("keeps the stake if it takes too long", () => {
    const { run, guest, staked } = bet("quick")
    play(run, {}, LONG, () => guest.did === "lost")
    win(run)
    expect(run.gold).toBe(RICH - staked)
    expect(guest.did).toBe("lost")
  })

  it("doesn't mind a blow if the bet is on the time", () => {
    const { run } = bet("quick")
    run.stats.goldDropped = 0
    wound(run)
    play(run, {}, 30)
    win(run)
    expect(run.gold).toBeGreaterThan(RICH)
  })

  it("waits for all waves of a room, and gives time for them", () => {
    const { run, guest } = bet("unhurt")
    const { counts: alone } = bet("quick").guest
    const room = run.rooms[run.at]
    room.siege = besieged(room)
    room.foes = []
    play(run, {}, 5)
    expect(guest.did).toBe("bet")
    playUntil(run, () => room.foes.length > 0)
    win(run)
    expect(guest.did).toBe("won")

    const { run: slow, guest: other } = meet("eft", { gold: RICH })
    answer(slow, "quick")
    const far = slow.rooms.findIndex(
      ({ foes }, i) => foes.length > 0 && i !== slow.castle.boss,
    )
    const hall = slow.rooms[far]
    hall.foes = hall.foes.slice(0, 1)
    hall.siege = { ...besieged(hall), state: "open" }
    comeInto(slow, far)
    play(slow, {}, 2)
    expect(other.counts.time).toBeGreaterThan(alone.time)
  })

  it("never bets on a lord", () => {
    const { run, guest } = meet("eft", { gold: RICH })
    answer(run, "unhurt")
    comeInto(run, run.castle.boss)
    run.hero.safeSteps = Infinity
    play(run, {}, 10)
    win(run)
    expect(guest.did).toBe("bet")
  })

  it("bets once in a castle, and not on credit", () => {
    const { run } = meet("eft", { gold: RICH })
    answer(run, "quick")
    expect(listen(run).offers).toEqual([])
    const { run: poor } = meet("eft", { gold: 1 })
    answer(poor, "quick")
    expect(poor.gold).toBe(1)
  })
})
