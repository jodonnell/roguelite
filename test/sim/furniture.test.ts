import { describe, expect, it } from "vitest"
import type { Box } from "@/src/sim/body"
import { overlaps } from "@/src/sim/body"
import { allFurniture, type FurnitureName } from "@/src/sim/furniture"
import { type FurnitureKind, KEEPS_QUIET } from "@/src/sim/furniture/piece"
import { setFlight } from "@/src/sim/foes/bridegoneWays"
import { setWill } from "@/src/sim/foes/notarantulaWill"
import { createFoe } from "@/src/sim/stepFoes"
import { askedOf, strikeFurniture } from "@/src/sim/stepFurniture"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { ledgeOf, pieceOf, roomWith, strikeAt } from "./furniture/roomWith"
import { play, playUntil } from "./play"

const topOf = (run: Run) => ledgeOf(run).y
/** The hero hangs in the air above a chandelier, which is clear of the floor. */
const hall = () => roomWith("chandelier", { 4: "@.....", 6: ".1...." })

describe("furniture", () => {
  it("holds a hero that comes down on it, as a platform does", () => {
    const run = hall()
    run.hero.isGrounded = false
    playUntil(run, ({ hero }) => hero.isGrounded)
    expect(run.hero.y).toBeCloseTo(topOf(run), 3)
    const events = play(run, { jump: true }, 2)
    expect(events.map(({ type }) => type)).toContain("jump")
  })

  it("lets a hero through from below, and down if it wants", () => {
    const run = hall()
    run.hero.isGrounded = false
    playUntil(run, ({ hero }) => hero.isGrounded)
    play(run, { down: true }, 1)
    play(run, { down: true, jump: true }, 20)
    expect(run.hero.y).toBeGreaterThan(topOf(run))
    playUntil(run, ({ hero }) => hero.isGrounded)
    run.hero.x = pieceOf(run).x
    const top = topOf(run)
    playUntil(run, ({ hero }) => hero.y < top + 50, { jump: true }, 60)
  })

  it("takes whoever stands on it along", () => {
    const run = hall()
    run.hero.isGrounded = false
    playUntil(run, ({ hero }) => hero.isGrounded)
    const from = run.hero.x - pieceOf(run).x
    const places = new Set<number>()
    for (let i = 0; i < 200; i += 1) {
      play(run, {}, 1)
      expect(run.hero.y).toBeCloseTo(topOf(run), 3)
      expect(run.hero.x - pieceOf(run).x).toBeCloseTo(from, 3)
      places.add(Math.round(run.hero.x))
    }
    expect(places.size).toBeGreaterThan(5)
  })

  it("is one piece where its marks touch, in the middle of them", () => {
    const run = roomWith("drawer", { 4: "11...1" })
    const { pieces } = run.rooms[run.at]
    expect(pieces).toHaveLength(2)
    const [wide, single] = pieces
    expect(wide.x % CELL).toBe(0)
    expect(single.x % CELL).toBe(CELL / 2)
  })

  it("stays as it was left when the hero comes back", () => {
    const run = hall()
    pieceOf(run).state = "lies"
    play(run, {}, 5)
    expect(pieceOf(run).state).toBe("lies")
  })
})

const kinds = Object.entries(allFurniture()) as [FurnitureName, FurnitureKind][]
const struckKinds = kinds.filter(([, { struck }]) => struck)
/** What keeps a secret doesn't ask for a blow, though it feels one. */
const askingKinds = struckKinds.filter(([, { asks }]) => asks !== KEEPS_QUIET)
const quietKinds = struckKinds.filter(([, { asks }]) => asks === KEEPS_QUIET)
const inRoom = (kind: FurnitureName) => {
  const run = roomWith(kind, { 1: "@", 14: "1" }, 17)
  // This is sewn to her, and can be cut only while she pulls at it.
  if (kind === "elastic") {
    const her = createFoe("eiderdowager", 900, CELL * 6, CELL * 15)
    const pulls = { attack: "recoil", mood: "windup" } as const
    run.rooms[run.at].foes.push(Object.assign(her, pulls))
  }
  // Nobody can know which of three birds it is before the others are gone.
  if (kind === "stillBird") pieceOf(run).state = "alone"
  // And this one coughs only while somebody is in it.
  if (kind === "flue") {
    const him = createFoe("bridegone", 900, CELL * 6, CELL * 15)
    run.rooms[run.at].foes.push(him)
    play(run, {}, 1)
    Object.assign(him, { attack: "pots", mood: "windup" })
    setFlight(him, { on: pieceOf(run).id, rush: 1000 })
  }
  // And without her there is nothing to be read.
  if (kind === "testament") {
    const her = createFoe("notarantula", 900, CELL * 6, CELL * 15)
    run.rooms[run.at].foes.push(Object.assign(her, { attack: "write" }))
    const clause = { thing: "bath", heir: "hero", slot: 0 } as const
    setWill(her, { page: [{ ...clause, state: "waits", isTied: false }] })
  }
  return run
}
const knocks = ({ events }: Run) =>
  events.flatMap((event) => (event.type === "knock" ? [event.isHit] : []))

/** A blow that ends this far to the left of what a piece asks for. */
const strikeBeside = (run: Run, away: number, met: number[] = []) => {
  const [part] = askedOf(pieceOf(run), run)
  const right = part.left - away
  const box: Box = { ...part, left: right - CELL, right }
  run.events = []
  return strikeFurniture(run, box, met)
}

describe("a piece that can be struck", () => {
  it.each(askingKinds)("asks for it where a blow meets it: %s", (kind) => {
    const run = inRoom(kind)
    // A bubble has to come up first.
    playUntil(run, () => askedOf(pieceOf(run), run).length > 0)
    const boxes = allFurniture()[kind] as FurnitureKind
    for (const part of askedOf(pieceOf(run), run)) {
      const isMet = boxes
        .boxes?.(pieceOf(run), run)
        .some((box) => overlaps(box, part))
      expect(isMet).toBe(true)
    }
  })

  it.each<FurnitureName>([
    "chandelier",
    "honeyPlug",
    "nightLamp",
    "pennyJam",
    "stormJar",
    "waxLid",
  ])("asks no more once it is used up: %s", (kind) => {
    const run = inRoom(kind)
    const [part] = askedOf(pieceOf(run), run)
    // What takes many blows goes on asking until the last of them.
    for (let i = 0; i < 9 && askedOf(pieceOf(run), run).length > 0; i += 1) {
      strikeFurniture(run, part, [])
      play(run, {}, 30)
    }
    expect(askedOf(pieceOf(run), run)).toEqual([])
  })

  it.each(askingKinds)("answers a blow at once: %s", (kind) => {
    const run = inRoom(kind)
    playUntil(run, () => askedOf(pieceOf(run), run).length > 0)
    run.events = []
    strikeAt(run)
    expect(knocks(run)).toEqual([true])
  })

  it.each(quietKinds)("answers a blow, but asks for none: %s", (kind) => {
    const run = inRoom(kind)
    play(run, {}, 1)
    expect(askedOf(pieceOf(run), run)).toEqual([])
    run.events = []
    strikeAt(run)
    expect(knocks(run)).toEqual([true])
  })

  it("trembles when a blow just misses it, and does nothing else", () => {
    const run = hall()
    expect(strikeBeside(run, CELL / 2)).toBe(false)
    expect(knocks(run)).toEqual([false])
    expect(pieceOf(run).trembles).toBeGreaterThan(0)
    expect(pieceOf(run).state).toBe("")
    play(run, {}, 60)
    expect(pieceOf(run).trembles).toBe(0)
  })

  it("trembles once for one blow", () => {
    const run = hall()
    strikeBeside(run, CELL / 2)
    strikeBeside(run, CELL / 2)
    expect(knocks(run)).toEqual([])
  })

  it("doesn't tremble for a blow far off, or for one that met something", () => {
    const run = hall()
    strikeBeside(run, 3 * CELL)
    expect(knocks(run)).toEqual([])
    strikeBeside(run, CELL / 2, [99])
    expect(knocks(run)).toEqual([])
  })

  it("doesn't tremble once it is used up", () => {
    const run = hall()
    const [part] = askedOf(pieceOf(run), run)
    strikeAt(run)
    run.events = []
    const right = part.left - CELL / 2
    strikeFurniture(run, { ...part, left: right - CELL, right }, [])
    expect(knocks(run)).toEqual([])
  })
})
