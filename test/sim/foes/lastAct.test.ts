import { describe, expect, it } from "vitest"
import { matOf } from "@/src/sim/foes/crumbailiff"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { crown } from "@/src/sim/champions/crown"
import { play, playUntil, runIn } from "../play"

/*
 * Some foes let go of what they have held back as they fall, so that each has done what
 * it is there for. Who waits for their attack first fells them without that.
 */

const roomWith = (mark: string) =>
  runIn(`
########################
#......................#
#......................#
#......................#
#......................#
#.....@....${mark}...........#
########################
`)
const foeOf = (run: Run) => run.rooms[run.at].foes[0]
const fell = (run: Run, foe: Foe) =>
  hurtFoe(run, foe, 1e6, foe.x < run.hero.x ? -1 : 1, { isMighty: true })
/** So long anybody has to see it, and to go. */
const SEEN_FOR = 24
const threats = ({ shots }: Run) => shots.filter((shot) => !shot.isFriendly)

const KINDS = [
  ["the candleback", "c"],
  ["the puddlewick", "w"],
  ["the crumbailiff", "r"],
] as const

describe.each(KINDS)("%s, as it falls", (_, mark) => {
  it("lets go of what it has held back", () => {
    const run = roomWith(mark)
    play(run, {}, 1)
    fell(run, foeOf(run))
    expect(threats(run).length).toBeGreaterThan(0)
    for (const { thrower } of threats(run)) {
      expect(thrower).toMatchObject({ type: "foe" })
    }
  })

  it("lets go of it too if a swing fells it, which goes on for a while", () => {
    const run = roomWith(mark)
    const foe = foeOf(run)
    run.hero.x = foe.x - foe.width / 2 - run.hero.width / 2 - 4
    foe.health = 1
    run.hero.safeSteps = 1000
    play(run, {}, 1)
    playUntil(run, () => run.rooms[run.at].foes.length === 0, { attack: true })
    play(run, {}, SEEN_FOR)
    expect(threats(run).length).toBeGreaterThan(0)
  })

  it("has nothing left once it has struck", () => {
    const run = roomWith(mark)
    play(run, {}, 1)
    const foe = foeOf(run)
    setMood(foe, "strike")
    // A blow leaves it like this.
    setMood(foe, "idle")
    fell(run, foe)
    expect(threats(run)).toEqual([])
  })

  it("hurts nobody before that can be seen coming", () => {
    const run = roomWith(mark)
    const foe = foeOf(run)
    // As near as a blow brings one.
    run.hero.x = foe.x - foe.width / 2 - run.hero.width / 2 - 4
    play(run, {}, 1)
    fell(run, foe)
    const { health } = run.hero
    play(run, {}, SEEN_FOR)
    expect(run.hero.health).toBe(health)
  })

  it("hurts who stays where they are", () => {
    const run = roomWith(mark)
    const foe = foeOf(run)
    run.hero.x = foe.x - foe.width / 2 - run.hero.width / 2 - 4
    play(run, {}, 1)
    fell(run, foe)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 200)
  })

  it("is over after a while", () => {
    const run = roomWith(mark)
    run.hero.safeSteps = 1e4
    fell(run, foeOf(run))
    playUntil(run, (now) => threats(now).length === 0, {}, 600)
  })

  it("keeps it to itself as a champion, who has a trick for that", () => {
    const run = roomWith(mark)
    const room = run.rooms[run.at]
    room.foes = room.foes.map((foe) => crown(foe))
    const foe = foeOf(run)
    if (foe.reign) foe.reign.pact = "refused"
    setMood(foe, "idle")
    foe.safeSteps = 0
    fell(run, foe)
    expect(threats(run)).toEqual([])
  })
})

it("the candle of a candleback does nothing to the first ringer, who is still learning", () => {
  const run = roomWith("c")
  run.gone = 0
  fell(run, foeOf(run))
  expect(threats(run)).toEqual([])
})

it("the crumbailiff has no pin to let go of once it is off its mat", () => {
  const run = roomWith("r")
  const foe = foeOf(run)
  foe.x = matOf(foe, run.rooms[run.at].grid).right + CELL
  play(run, {}, 2)
  expect(foe.attack).toBe("lost")
  fell(run, foe)
  expect(threats(run)).toEqual([])
})

it("the pin of a fallen crumbailiff rolls at the hero, who can jump it", () => {
  const run = roomWith("r")
  fell(run, foeOf(run))
  const [pin] = threats(run)
  const { x } = pin
  const { health } = run.hero
  playUntil(run, () => Math.abs(pin.x - run.hero.x) < 2.2 * CELL, {}, 120)
  expect(pin.x).toBeLessThan(x)
  play(run, { jump: true }, 40)
  expect(run.hero.health).toBe(health)
})
