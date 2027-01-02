import { CELL } from "@/src/sim/grid"
import { readPicture } from "@/src/sim/rooms/template"
import { middleOf } from "@/src/sim/traps/trap"
import { contraryRoom } from "@/src/sim/rooms/contraryRoom"
import { play, playUntil, runIn } from "../play"
import { hallWith, isHurt, putFoe, putHero, trapIn } from "./stage"
import { PLANS } from "./plans"

const start = () => {
  const { run, trap } = hallWith(PLANS.mirror)
  const { box } = trap
  return { run, x: middleOf(box), y: (box.top + box.bottom) / 2, box }
}

describe("the mirror", () => {
  it("does nothing to who only goes by", () => {
    const { run, box } = start()
    putHero(run, box.left)
    play(run, { right: true, jump: true }, 200)
    expect(isHurt(run)).toBe(false)
    expect(trapIn(run).mood).toBe("idle")
  })

  it("gives a blow back on the other side, and the other way up", () => {
    const { run, x, y, box } = start()
    const aside = 5 * CELL
    putHero(run, x - aside)
    run.hero.facing = 1
    // What is as far over the middle as the hero is under it.
    const reached = x + aside - run.stats.reach / 2
    const above = putFoe(run, reached, 2 * y - box.bottom + 110)
    const beside = putFoe(run, reached, box.bottom)
    const { health } = above
    const float = () => {
      above.y = 2 * y - box.bottom + 110
      return above.health < health
    }
    play(run, { attack: true }, 4)
    playUntil(run, float, {}, 90)
    expect(beside.health).toBe(health)
    expect(isHurt(run)).toBe(false)
  })

  it("hits who strikes at its middle and stays there", () => {
    const { run, x, y } = start()
    putHero(run, x - 90, y + 63)
    play(run, { attack: true }, 4)
    const hold = () => {
      putHero(run, x - 90, y + 63)
      return isHurt(run)
    }
    playUntil(run, hold, {}, 90)
  })

  it("hangs in a room that is the same upside down", () => {
    const stone = readPicture(contraryRoom).grid.map((cells) =>
      cells.map((cell) => cell === "solid"),
    )
    expect(stone.toReversed().map((cells) => cells.toReversed())).toEqual(stone)
  })

  it("has a blow at one of its judges hit the other as well", () => {
    const { picture, traps } = contraryRoom
    const run = runIn(picture, { traps })
    const judges = run.rooms[run.at].foes.filter(
      ({ kind }) => kind === "gavelkind",
    )
    run.rooms[run.at].foes = judges
    for (const [here, there] of [judges, judges.toReversed()]) {
      const { health } = there
      run.hero.safeSteps = 1e6
      for (const judge of judges)
        Object.assign(judge, { mood: "rest", moodSteps: -1000 })
      putHero(run, here.x - 1.5 * CELL, here.y)
      run.hero.facing = 1
      play(run, { attack: true }, 4)
      playUntil(run, () => there.health < health, {}, 90)
    }
  })
})
