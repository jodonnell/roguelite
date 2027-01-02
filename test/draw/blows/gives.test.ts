import { createBody } from "@/src/draw/blows/body"
import { givesOf } from "@/src/draw/blows/gives"
import { createFoe } from "@/src/sim/stepFoes"
import { foes, type FoeName } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import { createBlowsView } from "@/src/draw/blows"
import { createFlashes } from "@/src/draw/flashes"
import { hurtFoe } from "@/src/sim/hurt"
import { newRun } from "@/test/sim/play"

const SECOND = 60
const common = (Object.keys(foes) as FoeName[]).filter(
  (kind) => !(foes[kind] as FoeKind).isBoss,
)

/** How far a blow to the right ever brings a foe out of its shape and its place. */
const movedBy = (kind: FoeName) => {
  const run = newRun()
  const { x, y } = run.hero
  const foe = Object.assign(createFoe(kind, 900, x + 60, y), { health: 1e5 })
  run.rooms[run.at].foes = [foe]
  const comfort = { shake: 1, flashes: 1 }
  const view = createBlowsView({
    comfort,
    flashes: createFlashes(comfort),
    room: { answer: () => {} },
    hero: { blaze: () => {} },
  })
  run.events = []
  hurtFoe(run, foe, run.stats.damage, 1, { kind: "swing" })
  let most = 0
  for (let i = 0; i < SECOND; i += 1) {
    view.step(run)
    const { wide, tall, turn, lean } = view.bodyOf(foe) ?? {
      wide: 1,
      tall: 1,
      turn: 0,
      lean: 0,
    }
    const off = [wide - 1, tall - 1, turn, lean].map(Math.abs)
    most = Math.max(most, ...off)
    run.freeze = 0
    run.events = []
  }
  return { most, isStill: view.bodyOf(foe) === null }
}

describe("how a foe gives way under a blow", () => {
  it.each(common)("moves the %s, and it is still again in a second", (kind) => {
    const { most, isStill } = movedBy(kind)
    expect(most).toBeGreaterThan(0)
    expect(isStill).toBe(true)
  })

  it("hardly moves a goat of stone, next to a pillow", () => {
    expect(movedBy("buttress").most).toBeLessThan(movedBy("fortywink").most / 3)
  })

  it("tips over the way of the blow first", () => {
    const body = createBody({
      much: 0.2,
      direction: -1,
      isDown: false,
      rings: 0,
      gives: givesOf("inglecrook"),
    })
    body.step(false)
    expect(body.now().turn).toBeLessThan(0)
  })
})
