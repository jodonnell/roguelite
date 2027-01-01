import { describe, expect, it } from "vitest"
import { fairStepsOf, isTimed, quickShare, timeUsed } from "@/src/sim/clearing"
import { enterRoom } from "@/src/sim/doors"
import { foes, type FoeName } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { FAIR_SECONDS } from "@/src/sim/fairSeconds"
import { champions } from "@/src/sim/champions"
import { hurtFoe } from "@/src/sim/hurt"
import { isHunter } from "@/src/sim/hunter/hunter"
import { placeLucky } from "@/src/sim/lucky/stepLucky"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { luckWith, luckyOf } from "./lucky/chases"
import { atBoss, newRun, play, runIn } from "./play"

const roomOf = (run: Run) => run.rooms[run.at]
const room = (row: string, options = {}) =>
  runIn(
    `
################################
#..............................#
#..............................#
#..............................#
#..............................#
${row}
################################
`,
    { stats: { health: 1e6 }, ...options },
  )
/** Everybody is far too dazed to do anything. */
const hush = (run: Run) => {
  for (const foe of roomOf(run).foes) foe.stunSteps = 1e6
}
const ONE = "#..@.....................c.....#"
const TWO = "#..@...............c.....c.....#"
const quiet = (row: string, options = {}) => {
  const run = room(row, options)
  hush(run)
  play(run, {}, 1)
  return run
}
const fell = (run: Run, count = Infinity) => {
  const events: GameEvent[] = []
  for (const foe of roomOf(run).foes.slice(0, count)) {
    foe.safeSteps = 0
    hurtFoe(run, foe, foe.health, 1, { isMighty: true })
    events.push(...run.events.filter(({ type }) => type === "foeFell"))
  }
  return events
}
/** All that comes of it, until nothing flies any more. */
const settle = (run: Run, steps = 2 * STEPS_PER_SECOND) => {
  const events: GameEvent[] = []
  for (let i = 0; i < steps; i += 1) events.push(...play(run, {}, 1))
  return events
}
const bonusIn = (
  events: readonly GameEvent[],
  type: "cleared" | "quick" = "cleared",
) =>
  events.reduce((sum, event) => sum + (event.type === type ? event.gold : 0), 0)
/** What clearing this brings, and being quick about it. */
const won = (run: Run) => {
  fell(run)
  const events = settle(run)
  return { clear: bonusIn(events), quick: bonusIn(events, "quick") }
}
/** Begins to fight, and waits for so many times as long as is fair. */
const dawdle = (run: Run, times: number) => {
  const fair = fairStepsOf(run)
  hush(run)
  roomOf(run).foes[0].mood = "windup"
  play(run, {}, 1)
  for (let i = 0; i < fair * times;) {
    if (run.freeze === 0) i += 1
    play(run, {}, 1)
  }
}

describe("clearing a room", () => {
  it("brings gold that comes to the hero, wherever it is, within a second", () => {
    const run = quiet(ONE)
    fell(run)
    const events = settle(run, STEPS_PER_SECOND)
    expect(bonusIn(events)).toBeGreaterThan(0)
    expect(run.gold).toBe(bonusIn(events) + bonusIn(events, "quick"))
  })

  it("brings it in the step in which the room has its color back", () => {
    const run = quiet(TWO)
    fell(run, 1)
    const early = settle(run)
    expect(bonusIn(early)).toBe(0)
    expect(roomOf(run).color).toBeLessThan(1)
    fell(run)
    while (roomOf(run).color < 1) play(run, {}, 1)
    while (run.freeze > 0) play(run, {}, 1)
    expect(bonusIn(play(run, {}, 1))).toBeGreaterThan(0)
  })

  it("brings more for more foes, and for harder ones", () => {
    const one = won(quiet(ONE)).clear
    expect(won(quiet(TWO)).clear).toBeGreaterThan(one)
    const hard = quiet(ONE.replace("c", "g"))
    expect(won(hard).clear).toBeGreaterThan(one)
  })

  it("brings more with each room that was cleared before it, near home", () => {
    const after = (cleared: number, part = 0) => {
      const run = quiet(TWO)
      run.part = part
      const done = { fair: 1, worth: 9, began: 0, isDone: true, more: null }
      const before = Array.from({ length: cleared }, () => ({
        ...structuredClone(roomOf(run)),
        foes: [],
        clearing: done,
      }))
      run.rooms.push(...before)
      return won(run).clear
    }
    expect(after(1)).toBeGreaterThan(after(0))
    expect(after(3)).toBeGreaterThan(after(1))
    // But there is an end to it, and farther in the gold is good as it is.
    expect(after(30)).toBeLessThan(6 * after(0))
    expect(after(3, 1)).toBe(after(0, 1))
  })

  it("brings as much more as all other gold, to who finds more", () => {
    const row = ONE.replace("..c", "ccc")
    const plain = won(quiet(row)).clear
    const rich = won(quiet(row, { stats: { goldShare: 2, health: 1e6 } }))
    expect(rich.clear).toBeGreaterThan(plain * 1.5)
  })

  it("comes only once, and never without foes", () => {
    const run = quiet(ONE)
    fell(run)
    settle(run)
    const at = run.at
    const [{ to, by, door }] = run.castle.rooms[at].exits
    enterRoom(run, to, by)
    enterRoom(run, at, door)
    expect(bonusIn(settle(run))).toBe(0)
    expect(bonusIn(settle(quiet(ONE.replace("c", "."))))).toBe(0)
  })

  it("isn't spent by who only thinks it through, in a copy of the room", () => {
    const run = quiet(ONE)
    const thought = { ...run, rooms: run.rooms.map((one) => ({ ...one })) }
    roomOf(thought).foes = []
    settle(thought)
    expect(won(run).clear).toBeGreaterThan(0)
  })

  it("is not for the hall of a lord, which has its own reward", () => {
    const run = atBoss("bellChamber", { last: 1 })
    play(run, {}, 1)
    roomOf(run).foes = []
    const events = settle(run)
    expect(bonusIn(events) + bonusIn(events, "quick")).toBe(0)
    expect(isTimed(run)).toBe(false)
  })

  it("isn't lost by who goes on while it still flies", () => {
    const run = quiet(ONE)
    fell(run)
    while (!roomOf(run).clearing?.isDone) play(run, {}, 1)
    const [{ to, by }] = run.castle.rooms[run.at].exits
    enterRoom(run, to, by)
    const stays = quiet(ONE)
    const { clear, quick } = won(stays)
    expect(run.gold).toBe(clear + quick)
  })

  it("leaves less in the jars of a room with foes", () => {
    const goldOf = (row: string) => {
      const run = quiet(row, { stats: { goldShare: 9, damage: 0 } })
      run.hero.x += 20
      for (let i = 0; i < 300; i += 1) play(run, { attack: i % 2 === 0 }, 1)
      return run.gold
    }
    const held = goldOf("#..@.$.................l.......#")
    expect(held).toBeGreaterThan(0)
    expect(held).toBeLessThan(goldOf("#..@.$.........................#"))
  })
})

describe("being quick about it", () => {
  it("is worth all of it up to the fair time, then less and less, without a cliff", () => {
    expect(quickShare(0)).toBe(1)
    expect(quickShare(1)).toBe(1)
    expect(quickShare(2)).toBe(0)
    expect(quickShare(9)).toBe(0)
    const shares = Array.from({ length: 101 }, (_, i) =>
      quickShare(1 + i / 100),
    )
    shares.slice(1).forEach((share, i) => {
      expect(share).toBeLessThanOrEqual(shares[i])
      expect(shares[i] - share).toBeLessThan(0.03)
    })
  })

  it("brings a second sum, and nobody who is slow loses the first", () => {
    const fast = won(quiet(TWO))
    expect(fast.quick).toBeGreaterThan(0)
    const slow = quiet(TWO)
    dawdle(slow, 2.1)
    expect(won(slow)).toEqual({ clear: fast.clear, quick: 0 })
  })

  it("tells whether it was all of it, or only a part", () => {
    const isWholeAfter = (times: number) => {
      const run = quiet(TWO)
      dawdle(run, times)
      fell(run)
      return settle(run).flatMap((event) =>
        event.type === "quick" ? event.isWhole : [],
      )
    }
    expect(isWholeAfter(0.5)).toEqual([true])
    expect(isWholeAfter(1.4)).toEqual([false])
  })

  it("counts from the first blow, and not from the door", () => {
    const run = quiet(TWO)
    settle(run, 3 * fairStepsOf(run))
    expect(isTimed(run)).toBe(false)
    expect(won(run).quick).toBeGreaterThan(0)
  })

  it("counts from when a foe begins to strike, too", () => {
    const run = quiet("#..@.c.........................#")
    roomOf(run).foes[0].mood = "windup"
    play(run, {}, 1)
    expect(isTimed(run)).toBe(true)
  })

  it("stands still while the lucky one runs through", () => {
    const run = quiet(TWO)
    dawdle(run, 0.5)
    const used = timeUsed(run)
    placeLucky(run, luckWith("biter"))
    const { foe } = Object.assign(luckyOf(run), { room: run.at, mood: "gasps" })
    Object.assign(foe, { x: run.hero.x, y: run.hero.y })
    roomOf(run).foes.push(foe)
    play(run, {}, 30)
    expect(timeUsed(run)).toBe(used)
  })

  it("stands still where the game does, and while nobody is there to fight", () => {
    const run = quiet(TWO)
    dawdle(run, 0.5)
    run.freeze = 50
    const used = timeUsed(run)
    play(run, {}, 50)
    expect(timeUsed(run)).toBe(used)
    const { foes: all } = roomOf(run)
    roomOf(run).foes = []
    roomOf(run).siege = {
      state: "shut",
      gates: [],
      doors: [],
      count: 2,
      waves: [["candleback"]],
      hasLord: false,
      homes: all,
      coming: [],
      steps: -40,
      bars: [],
    }
    play(run, {}, 30)
    expect(timeUsed(run)).toBe(used)
  })

  it("begins anew for who came back to a room as it was, but not once a foe has fallen", () => {
    const leaveAndReturn = (run: Run) => {
      const { at } = run
      const [{ to, by, door }] = run.castle.rooms[at].exits
      enterRoom(run, to, by)
      enterRoom(run, at, door)
      hush(run)
    }
    const run = quiet(TWO)
    dawdle(run, 0.5)
    leaveAndReturn(run)
    expect(isTimed(run)).toBe(false)
    dawdle(run, 0.5)
    fell(run, 1)
    leaveAndReturn(run)
    expect(isTimed(run)).toBe(true)
  })

  it("takes longer with more foes, and for a hero who is slow by nature", () => {
    expect(fairStepsOf(quiet(TWO))).toBeGreaterThan(fairStepsOf(quiet(ONE)))
    const slow = quiet(ONE, { stats: { leisure: 2 } })
    expect(fairStepsOf(slow)).toBeGreaterThan(fairStepsOf(quiet(ONE)))
  })

  it("takes less for two at once than for one after the other", () => {
    const one = fairStepsOf(quiet(ONE))
    expect(fairStepsOf(quiet(TWO))).toBeLessThan(2 * one)
  })

  it("counts in those who are still to come", () => {
    const run = newRun({ seed: 3 })
    const at = run.rooms.findIndex(({ siege }) => siege?.waves.length)
    const { siege } = run.rooms[at]
    run.at = at
    const exits = run.castle.rooms[at].exits
    enterRoom(run, at, exits[0].door)
    play(run, {}, 1)
    const all = fairStepsOf(run)
    run.rooms[at].clearing = null
    siege?.waves.splice(0)
    play(run, {}, 1)
    expect(fairStepsOf(run)).toBeLessThan(all)
  })

  it("knows a fair time for every kind of foe, also with a crown", () => {
    const kinds = Object.keys(foes) as FoeName[]
    for (const kind of kinds) {
      const { isBoss, byCandle }: FoeKind = foes[kind]
      if (isBoss || byCandle || isHunter({ kind })) continue
      const { alone = 0, crowned = 0 } = FAIR_SECONDS[kind] ?? {}
      expect(alone, kind).toBeGreaterThan(0)
      if (champions[kind]) expect(crowned, kind).toBeGreaterThan(alone)
    }
  })
})
