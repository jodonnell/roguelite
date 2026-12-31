import { describe, expect, it } from "vitest"
import type { Game } from "@/src/session/game"
import { type FurnitureName, furniture } from "@/src/sim/furniture"
import type { FurnitureKind, Piece } from "@/src/sim/furniture/piece"
import { createRoom } from "@/src/sim/room"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { readPicture, type RoomTemplate } from "@/src/sim/rooms/template"
import { stepRun } from "@/src/sim/run"
import { strikeFurniture } from "@/src/sim/stepFurniture"
import type { Run } from "@/src/sim/state"
import { NO_INPUT } from "@/src/sim/input"
import { createListener, type Cue } from "@/src/sound/cues"
import { furnitureVoices } from "@/src/sound/furniture"
import { playCue } from "@/src/sound/play"
import { newRun } from "../sim/play"
import { listenIn } from "./listenIn"

const templates: Readonly<Record<string, RoomTemplate>> = rooms
const furnished = (Object.keys(rooms) as RoomName[]).filter(
  (name) => templates[name].furniture,
)
type Told = Extract<Cue, { type: "furniture" }>
type Going = Extract<Cue, { type: "furnitureGoes" }>

/** A run in one of the real rooms, without foes, and an ear in it. */
const listenTo = (name: string) => {
  const run = newRun()
  const template = templates[name]
  const plan = readPicture(template)
  run.rooms[run.at] = createRoom(plan, plan.doors, 0, template.furniture)
  run.rooms[run.at].foes = []
  run.hero.safeSteps = 1e6
  const screen = { name: "run", run, isPaused: false }
  const game = { screen, legacy: { levels: {} } } as unknown as Game
  const listen = createListener(game)
  listen(game)
  const cues: Cue[] = []
  /** Plays on by so many steps, and tells what was heard by the end. */
  const hear = (steps: number) => {
    for (let i = 0; i < steps; i += 1) {
      stepRun(run, NO_INPUT)
      run.events.push(...given.splice(0))
      cues.push(...listen(game))
    }
    return cues
  }
  /** What was told between two steps, which would be lost. */
  const given: Run["events"] = []
  const strike = (piece: Piece) => {
    const { boxes }: FurnitureKind = furniture[piece.kind]
    const count = run.events.length
    for (const box of boxes?.(piece, run) ?? []) strikeFurniture(run, box, [])
    given.push(...run.events.splice(count))
  }
  const { pieces } = run.rooms[run.at]
  return { run, pieces, hear, strike, screen }
}

const toldOf = (cues: readonly Cue[], what: string) =>
  cues.filter(
    (cue): cue is Told => cue.type === "furniture" && cue.what === what,
  )
const goingOf = (cues: readonly Cue[]) =>
  cues.filter((cue): cue is Going => cue.type === "furnitureGoes")
const roomOf = (piece: FurnitureName) =>
  furnished.find((name) =>
    Object.values(templates[name].furniture ?? {}).includes(piece),
  ) ?? ""

describe("the furniture", () => {
  it.each(furnished)("of the room %s is heard in all that it does", (name) => {
    const { run, pieces, hear, strike } = listenTo(name)
    for (const piece of pieces) {
      const { ledges }: FurnitureKind = furniture[piece.kind]
      strike(piece)
      hear(60)
      const [ledge] = ledges?.(piece, run) ?? []
      const { x, y } = ledge
        ? { x: (ledge.left + ledge.right) / 2, y: ledge.y - 100 }
        : piece
      Object.assign(run.hero, { x, y, vx: 0, vy: 9, isGrounded: false })
      hear(120)
    }
    const cues = hear(500)
    const told = cues.filter((cue) => cue.type === "furniture")
    expect(told).not.toEqual([])
    for (const { piece, what } of told) {
      expect(furnitureVoices[piece]?.told, piece).toHaveProperty(what)
    }
    const { ends, synth } = listenIn()
    for (const cue of [...told, ...goingOf(cues)]) playCue(synth, cue)
    expect(ends.length).toBeGreaterThan(told.length)
  })

  it("is a note higher with each bud, and a book lower with each slam", () => {
    const court = listenTo(roomOf("bud"))
    for (const piece of court.pieces) {
      court.strike(piece)
      court.hear(5)
    }
    const buds = toldOf(court.hear(5), "unfolds")
    expect(buds.length).toBeGreaterThan(1)
    expect(buds.map(({ nth }) => nth)).toEqual(buds.map((_, i) => i))

    const pile = listenTo(roomOf("readingPile"))
    pile.strike(pile.pieces[0])
    const slams = toldOf(pile.hear(200), "slams")
    expect(slams.map(({ nth }) => nth)).toEqual([0, 1, 2, 3, 4])
  })

  it("is heard to roll for as long as it does, and no longer", () => {
    const { pieces, hear, strike } = listenTo(roomOf("cheese"))
    const cheese = pieces.find(({ kind }) => kind === "cheese")
    if (!cheese) throw new Error("There is no cheese")
    strike(cheese)
    while (cheese.state !== "rolls") hear(1)
    const before = goingOf(hear(0)).length
    while (cheese.state === "rolls") hear(1)
    const { length } = goingOf(hear(0))
    expect(length).toBeGreaterThan(before + 3)
    expect(goingOf(hear(200))).toHaveLength(length)
  })

  it("does not hiss on while the game is paused", () => {
    const { pieces, hear, strike, screen } = listenTo(roomOf("sand"))
    strike(pieces[0])
    const { length } = goingOf(hear(100))
    expect(length).toBeGreaterThan(1)
    screen.isPaused = true
    expect(goingOf(hear(100))).toHaveLength(length)
  })
})
