import { heroes } from "@/src/sim/heroes"
import { CELL } from "@/src/sim/grid"
import { rooms } from "@/src/sim/rooms"
import { readPicture, type Side } from "@/src/sim/rooms/template"
import { comeIn } from "../rooms/getThrough"
import { play, playUntil } from "../play"
import { hallWith, isHurt, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

const sideOf = (side: Side) =>
  readPicture(rooms.longFall).doors.findIndex((door) => door.side === side)

const start = (stats = {}) => {
  const { run, trap } = hallWith(PLANS.tomes, { stats })
  play(run, {}, 40)
  return { run, box: trap.box }
}

describe("the tumbling tomes", () => {
  it("come down behind a hero that goes by them, from either side", () => {
    for (const way of [1, -1] as const) {
      const { run, box } = start()
      const [from, keys] =
        way > 0 ? [box.left, { right: true }] : [box.right, { left: true }]
      putHero(run, from - way * 60)
      playUntil(run, () => trapIn(run).mood === "strike", keys)
      expect(trapIn(run).way).toBe(way)
    }
  })

  it("don't get the slowest hero, if it goes on running", () => {
    const speed = Math.min(...Object.values(heroes).map((h) => h.stats.speed))
    const { run, box } = start({ speed })
    putHero(run, box.left - 60)
    playUntil(run, ({ hero }) => hero.x > box.right + 40, { right: true })
    expect(trapIn(run).mood).toBe("strike")
    expect(isHurt(run)).toBe(false)
  })

  it("are at the heels of whoever runs by a long row, and never get them", () => {
    for (const hero of ["miller", "foxglove", "magpie"] as const) {
      const run = comeIn("longFall", hero, sideOf("left"))
      const { box } = trapIn(run)
      playUntil(run, () => run.hero.x > box.right - CELL, { right: true })
      const { x } = run.hero
      expect(x - (box.left + trapIn(run).at)).toBeLessThan(8 * CELL)
      playUntil(run, () => run.hero.x > box.right + CELL, { right: true })
      expect(isHurt(run)).toBe(false)
    }
  })

  it("get one that stops to look", () => {
    const { run, box } = start()
    putHero(run, box.left - 60)
    playUntil(run, () => trapIn(run).mood === "windup", { right: true })
    playUntil(run, isHurt)
  })

  it("fall on foes, away from who swings at them", () => {
    const { run, box } = start()
    const foe = putFoe(run, box.left + 500)
    const { health } = foe
    putHero(run, box.left + 60)
    run.hero.facing = 1
    play(run, { attack: true }, 2)
    playUntil(run, () => foe.health < health, {}, 120)
    playUntil(run, () => trapIn(run).mood === "rest")
    expect(isHurt(run)).toBe(false)
  })

  it("stand up again after a while", () => {
    const { run, box } = start()
    putHero(run, box.left + 60)
    play(run, { attack: true }, 2)
    playUntil(run, () => trapIn(run).mood === "rest")
    playUntil(run, () => trapIn(run).mood === "idle")
    expect(trapIn(run).at).toBe(0)
  })
})
