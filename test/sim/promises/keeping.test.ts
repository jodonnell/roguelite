import { describe, expect, it } from "vitest"
import { goDeeper } from "@/src/sim/descent"
import { enterRoom } from "@/src/sim/doors"
import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import type { Heir } from "@/src/sim/heirs"
import { hurtFoe } from "@/src/sim/hurt"
import { createLegacy, endRun } from "@/src/sim/legacy"
import { hasFoe, parts } from "@/src/sim/parts"
import type { Sworn, Vow } from "@/src/sim/promises/vow"
import { rooms as templates } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { luckWith } from "../lucky/chases"
import { newRun, play, playUntil } from "../play"

const ADA = { hero: "grandmother", name: "Ada" } as const
const HAT: Vow = { kind: "hat", of: ADA, part: 0, isLast: true, pays: 90 }
const SCORE: Vow = {
  kind: "score",
  of: ADA,
  part: 0,
  foe: "biter",
  isLast: true,
  pays: 90,
}
const GOLD: Vow = { kind: "gold", gold: 300, pays: 90 }
const FIRST: Vow = { kind: "first", part: 1, pays: 90 }
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8]

const heirWith = (vow: Vow): Heir => ({
  name: "Maud Lark",
  hero: "bellguard",
  quirk: "storyteller",
  vow,
})
const runWith = (vow: Vow, more: Parameters<typeof newRun>[0] = {}): Run =>
  newRun({ heir: heirWith(vow), last: 4, ...more })
const swornOf = ({ vow }: Run): Sworn => {
  if (!vow) throw new Error("Nothing was promised")
  return vow
}
const placeIn = (run: Run) => {
  const { place } = swornOf(run)
  if (!place) throw new Error("The hat is nowhere")
  return place
}
/** Puts the hero right on the hat. */
const fetchIt = (run: Run) => {
  const { room, x, y } = placeIn(run)
  enterRoom(run, room, 0)
  run.rooms[room].foes = []
  Object.assign(run.hero, { x, y, wasX: x, wasY: y, isGrounded: true })
  return play(run, {}, 2)
}
const goesHome = (run: Run) => {
  run.ending = "home"
  play(run, {}, 1)
}
const handedDown = (run: Run) => {
  const legacy = createLegacy(1)
  legacy.family.push({ ...heirWith(HAT), gold: 0, rooms: 1, hasWon: false })
  endRun(legacy, run)
  return legacy
}
const beat = (run: Run) => {
  const spot = swornOf(run).foe
  if (!spot) throw new Error("Nobody is marked")
  enterRoom(run, spot.room, 0)
  const room = run.rooms[spot.room]
  play(run, {}, 1)
  room.foes = room.foes.filter((foe) => !foe.hat)
  return play(run, {}, 1)
}

describe("a hat to fetch", () => {
  it.each(SEEDS)("lies in a hall off the way, castle %i", (seed) => {
    const run = runWith(HAT, { seed })
    const { room } = placeIn(run)
    const { template, away } = run.castle.rooms[room]
    expect(templates[template].kind).toBe("hall")
    expect(away).toBeGreaterThan(0)
  })

  it("is kept as soon as the hero touches it", () => {
    const run = runWith(HAT)
    expect(swornOf(run).isKept).toBe(false)
    const events = fetchIt(run)
    expect(swornOf(run).isKept).toBe(true)
    expect(events).toContainEqual(
      expect.objectContaining({ type: "vow", what: "kept", gold: 90 }),
    )
  })

  it("is kept only once", () => {
    const run = runWith(HAT)
    fetchIt(run)
    expect(play(run, {}, 30).some(({ type }) => type === "vow")).toBe(false)
  })

  it("has the purse with it that the lucky one would have, who stays away", () => {
    const run = runWith(HAT, { luck: luckWith("biter") })
    expect(run.lucky).toBeNull()
    expect(swornOf(run).gold).toBe(200)
    fetchIt(run)
    const { loot } = run.rooms[run.at]
    const lies = loot.reduce((sum, { value }) => sum + value, 0)
    expect(lies + run.gold).toBe(200)
  })

  it("leaves that purse to the hunter if nobody comes", () => {
    const run = runWith(HAT, { luck: luckWith("biter") })
    goesHome(run)
    expect(handedDown(run).hoard.gold).toBe(200)
  })

  it("leaves the lucky one alone if it has the hat of another", () => {
    const luck = luckWith("biter", {
      hats: [{ hero: "miller", name: "Jory" }],
    })
    const run = runWith({ ...HAT, isLast: false }, { luck })
    expect(run.lucky?.hats).toEqual(luck.hats)
  })

  it("lies in the part where its owner fell", () => {
    const run = runWith({ ...HAT, part: 1 })
    expect(swornOf(run).place).toBeNull()
    expect(placeIn(goDeeper(run))).toBeTruthy()
  })

  it("isn't there again in the part after that, and stays fetched", () => {
    const run = runWith(HAT)
    fetchIt(run)
    const next = goDeeper(run)
    expect(swornOf(next)).toMatchObject({ isKept: true, place: null })
  })

  it("is home from then on, however the run ends", () => {
    const run = runWith(HAT)
    fetchIt(run)
    Object.assign(run, { ending: "fallen", felledBy: { type: "spikes" } })
    expect(handedDown(run).family.at(-1)).toMatchObject({
      hats: ["Ada"],
      hasKept: true,
      paid: 90,
    })
  })

  it("has the jars with it that were left behind", () => {
    const left = { hasWon: false }
    const jarsIn = (run: Run, room: number) =>
      run.rooms[room].props.filter(({ kind }) => kind === "jar").length
    const without = runWith(GOLD, { left })
    const run = runWith(HAT, { left })
    expect(jarsIn(without, without.castle.start)).toBeGreaterThan(0)
    expect(jarsIn(run, run.castle.start)).toBe(0)
    const { room } = placeIn(run)
    expect(jarsIn(run, room)).toBeGreaterThan(jarsIn(without, room))
  })
})

const isOrdinary = (kind: FoeName) => {
  const { isBoss, byCandle } = foes[kind] as FoeKind
  return !isBoss && !byCandle && kind !== "vespergilt"
}

describe("a score to settle", () => {
  const all = (Object.keys(foes) as FoeName[])
    .filter(isOrdinary)
    .flatMap((foe) =>
      parts.flatMap((_, part) => (hasFoe(part, foe) ? [[foe, part]] : [])),
    ) as [FoeName, number][]

  it.each(all)("has one %s with a hat on in part %i", (foe, part) => {
    for (const seed of [1, 2, 3]) {
      const run = runWith({ ...SCORE, foe, part }, { part, seed })
      const marked = run.rooms.flatMap((room) =>
        room.foes.filter(({ hat }) => hat),
      )
      expect(marked.map(({ kind }) => kind)).toEqual([foe])
      expect(marked[0].hat).toEqual(ADA)
    }
  })

  it("is kept once that one has fallen", () => {
    const run = runWith(SCORE)
    beat(run)
    expect(swornOf(run).isKept).toBe(true)
  })

  it("still has its hat on for who comes back later", () => {
    const run = runWith(SCORE)
    const { room } = swornOf(run).foe ?? { room: -1 }
    enterRoom(run, room, 0)
    const [{ to, by }] = run.castle.rooms[room].exits
    enterRoom(run, to, by)
    expect(run.rooms[room].foes.some(({ hat }) => hat)).toBe(true)
    expect(swornOf(run).isKept).toBe(false)
  })

  it("gives back the purse that the lucky one would have", () => {
    const run = runWith(SCORE, { luck: luckWith("biter") })
    expect(run.lucky).toBeNull()
    beat(run)
    expect(run.rooms[run.at].loot.length + run.gold).toBeGreaterThan(0)
    expect(handedDown(run).family.at(-1)?.hats).toEqual(["Ada"])
  })

  it("has the lord that did it in his hall, also where another may be", () => {
    for (const foe of ["tollcrab", "butlerfly"] as const) {
      for (const seed of [1, 2, 3]) {
        const run = runWith(
          { ...SCORE, foe },
          { seed, beaten: { bellChamber: 2, longTable: 2 } },
        )
        const [lord] = run.rooms[run.castle.boss].foes
        expect(lord).toMatchObject({ kind: foe, hat: ADA })
      }
    }
  })
})

describe("gold to bring home", () => {
  it("is kept by who gets home with it", () => {
    const run = runWith(GOLD)
    run.gold = 300
    play(run, {}, 1)
    expect(swornOf(run)).toMatchObject({ isKept: false, hasEnough: true })
    goesHome(run)
    expect(swornOf(run).isKept).toBe(true)
  })

  it("isn't kept with less, nor by who falls with it", () => {
    const poor = runWith(GOLD)
    poor.gold = 299
    goesHome(poor)
    expect(swornOf(poor).isKept).toBe(false)
    const fallen = runWith(GOLD)
    Object.assign(fallen, { gold: 300, ending: "fallen" })
    play(fallen, {}, 2)
    expect(swornOf(fallen).isKept).toBe(false)
  })
})

describe("what nobody has done", () => {
  it("is done once the way on is open", () => {
    const run = runWith(FIRST)
    play(run, {}, 1)
    expect(swornOf(run).isKept).toBe(false)
    enterRoom(run, run.castle.boss, 0)
    playUntil(run, ({ way }) => {
      run.hero.safeSteps = 1000
      for (const lord of run.rooms[run.at].foes) {
        Object.assign(lord, { safeSteps: 0, isWarded: false })
        Object.assign(lord, { heldSteps: 1, health: 1 })
        hurtFoe(run, lord, 1000, 1, { isMighty: true })
      }
      return way !== null
    })
    playUntil(run, ({ vow }) => !!vow?.isKept)
  })
})

describe("what was paid", () => {
  it("is at home even if the hero falls right after", () => {
    const run = runWith(FIRST)
    swornOf(run).isKept = true
    Object.assign(run, { ending: "fallen", felledBy: { type: "spikes" } })
    const kept = handedDown(run).gold
    swornOf(run).isKept = false
    expect(kept - handedDown(run).gold).toBe(90)
  })
})
