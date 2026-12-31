import { describe, expect, it } from "vitest"
import { HIDDEN_NAMES } from "@/src/sim/hidden/names"
import { goIn } from "@/src/sim/hidden/goIn"
import { createFoe } from "@/src/sim/stepFoes"
import { boxOf } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { comeInto, play, playUntil } from "../play"
import { goTo, standAt } from "../secrets/hide"
import { castleWith, inside, wayPiece } from "./find"

describe.each(HIDDEN_NAMES)("the way into %s", (kind) => {
  it("takes the hero there, and the family remembers it", () => {
    const { run, way } = castleWith(kind)
    goTo(run, way.room)
    const piece = wayPiece(run, way)
    standAt(run, piece.x, piece.y)
    goIn(piece, run)
    playUntil(run, ({ at }) => at === way.to)
    expect(run.rooms[way.to].isVisited).toBe(true)
    expect(run.hidden.lore?.seen).toContain(kind)
    expect(run.events.map(({ type }) => type)).toContain("room")
    // It is on the map from now on.
    expect(run.castle.rooms[way.to].exits).toHaveLength(1)
    expect(run.rooms[way.to].doors).toHaveLength(1)
  })

  it("has a door inside that leads back to where one was", () => {
    const { run, way } = inside(kind)
    const [door] = run.rooms[run.at].doors
    const { left, right, top, bottom } = door.box
    const isSide = door.side === "left" || door.side === "right"
    standAt(run, (left + right) / 2, isSide ? bottom : top)
    const beyond = { left: -200, right: 200, top: 0, bottom: 0 }[door.side]
    run.hero.x += beyond
    if (door.side === "bottom") run.hero.y = bottom + 200
    if (door.side === "top") run.hero.y = top - 200
    play(run, {}, 1)
    expect(run.at).toBe(way.room)
    const piece = wayPiece(run, way)
    expect(Math.abs(run.hero.x - piece.x)).toBeLessThan(2)
    expect(Math.abs(run.hero.y - piece.y)).toBeLessThan(2)
    play(run, {}, 30)
    expect(boxOf(run.hero).bottom).toBeCloseTo(piece.y, 0)
  })

  it("stays open, so that one can come again", () => {
    const { run, way } = inside(kind)
    comeInto(run, way.room)
    goIn(wayPiece(run, way), run)
    playUntil(run, ({ at }) => at === way.to)
    expect(run.castle.rooms[way.to].exits).toHaveLength(1)
  })

  it("isn't taken while there is somebody to fight", () => {
    const { run, way } = castleWith(kind)
    goTo(run, way.room)
    const piece = wayPiece(run, way)
    const { foes, grid } = run.rooms[run.at]
    const wide = grid[0].length * CELL
    const away = piece.x < wide / 2 ? 900 : -900
    foes.splice(0)
    foes.push(createFoe("candleback", 900, piece.x + away, piece.y))
    goIn(piece, run)
    play(run, {}, 60)
    expect(run.at).toBe(way.room)
  })
})

describe("on its way", () => {
  it("does nothing else, and nothing hurts it", () => {
    const { run, way } = castleWith(HIDDEN_NAMES[0])
    goTo(run, way.room)
    const piece = wayPiece(run, way)
    standAt(run, piece.x, piece.y)
    goIn(piece, run)
    play(run, { right: true, attack: true }, 10)
    expect(run.hidden.going).not.toBeNull()
    expect(run.hero.x).toBeCloseTo(piece.x, 0)
    expect(run.hero.move).toBe("free")
    expect(run.hero.safeSteps).toBeGreaterThan(0)
  })
})
