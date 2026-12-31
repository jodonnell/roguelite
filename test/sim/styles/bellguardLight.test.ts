import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Foe } from "@/src/sim/foes/foe"
import { heroes } from "@/src/sim/heroes"
import {
  type BellguardKnack,
  RING_WITHIN,
  TOLL_STEPS,
} from "@/src/sim/heroes/knacks/bellguard"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

/*
 * The light of his bell can be saved: what he catches isn't spent by the answer to
 * it, nor lost by one mistake, nor on the way to the next fight.
 */

const HALL = `
##############################
#............................#
#............................#
#............................#
#............................#
#............................#
#............................#
#........@.c.................#
##############################
`

const bellOf = (run: Run) => run.hero.knack as BellguardKnack
const foeOf = (run: Run): Foe => run.rooms[run.at].foes[0]
const isFree = ({ hero, freeze }: Run) => hero.move === "free" && freeze === 0

/** In a hall where the foe does nothing by itself. */
const inHall = (light = 0, picture = HALL) => {
  const run = runIn(picture, { stats: heroes.bellguard.stats })
  for (const foe of run.rooms[run.at].foes) {
    Object.assign(foe, { mood: "rest", moodSteps: -10_000, health: 1000 })
  }
  Object.assign(bellOf(run), { tolls: light, tollSteps: 1000 })
  return run
}
const shoot = (run: Run) => {
  const { x, y } = run.hero
  const at = { x: x + 10, y: y - 40, vx: -10, vy: 0 }
  launch(run, { look: "blot", size: 30, damage: 9, gravity: 0, ...at })
}
const ring = (run: Run) => {
  shoot(run)
  play(run, { spell: true }, 1)
  playUntil(run, ({ freeze, shots }) => freeze === 0 && shots.length === 0)
}
/** A blow at a foe that is put before him, and what it takes. */
const blow = (run: Run) => {
  const foe = foeOf(run)
  Object.assign(foe, { x: run.hero.x + 90, y: run.hero.y, vx: 0 })
  const { health } = foe
  play(run, { attack: true }, 1)
  playUntil(run, () => foe.health < health, {}, 40)
  playUntil(run, isFree)
  return health - foe.health
}

describe("the light of the bell", () => {
  it("is kept in the answer to a ring, which is as heavy as a third blow", () => {
    const plain = inHall()
    const [, , third] = [blow(plain), blow(plain), blow(plain)]
    const run = inHall()
    ring(run)
    expect(blow(run)).toBe(third)
    expect(bellOf(run).tolls).toBe(1)
  })

  it("goes into the third blow of the row that he begins after that", () => {
    const run = inHall()
    ring(run)
    const answer = blow(run)
    blow(run)
    blow(run)
    expect(bellOf(run).tolls).toBe(1)
    expect(blow(run)).toBeGreaterThan(answer)
    expect(bellOf(run).tolls).toBe(0)
  })

  it("piles up if each catch is answered", () => {
    const run = inHall()
    for (const tolls of [1, 2, 3]) {
      ring(run)
      blow(run)
      expect(bellOf(run).tolls).toBe(tolls)
    }
  })

  it("isn't kept by an answer that never came", () => {
    const run = inHall()
    ring(run)
    foeOf(run).stunSteps = 10_000
    play(run, {}, 90)
    for (const _ of [1, 2, 3]) blow(run)
    expect(bellOf(run).tolls).toBe(0)
  })

  it("loses one when the bell is knocked over his eyes, as by a hit", () => {
    const run = inHall(3, HALL.replace("c", "."))
    play(run, { spell: true }, RING_WITHIN)
    shoot(run)
    play(run, { spell: true }, 1)
    expect(bellOf(run).bell).toBe("over")
    expect(bellOf(run).tolls).toBe(2)
  })

  it("fades in a fight, but not while nobody is there", () => {
    const left = (picture: string) => {
      const run = inHall(3, picture)
      bellOf(run).tollSteps = TOLL_STEPS
      for (const foe of run.rooms[run.at].foes) foe.x += 12 * CELL
      play(run, {}, TOLL_STEPS + 1)
      return bellOf(run).tolls
    }
    expect(left(HALL)).toBe(0)
    expect(left(HALL.replace("c", "."))).toBe(3)
  })
})
