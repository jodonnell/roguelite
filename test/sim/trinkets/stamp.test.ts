import { expect, it } from "vitest"
import { hurtFoe } from "@/src/sim/hurt"
import { play, playUntil } from "../play"
import { calm, foeOf, give, knackOf, magpieIn, pressKnack } from "./magpie"

it("makes a foe pay for the next blows that it gets, but not for ever", () => {
  const run = magpieIn("#...@.......c.....#")
  const foe = foeOf(run)
  calm(foe)
  foe.health = 10_000
  const coins = () => run.rooms[run.at].loot.length
  hurtFoe(run, foe, 1, 1, { kind: "swing" })
  expect(coins()).toBe(0)
  give(run, "stamp")
  pressKnack(run)
  playUntil(run, () => foe.id in knackOf(run).debts)
  let paid = 0
  for (let blow = 0; blow < 30; blow += 1) {
    const before = coins()
    hurtFoe(run, foe, 1, 1, { kind: "swing" })
    if (coins() > before) paid += 1
    // Longer than there is between two blows.
    play(run, {}, 40)
  }
  expect(paid).toBeGreaterThan(3)
  expect(paid).toBeLessThan(30)
})

it("isn't paid by the peck", () => {
  const pecked = (rest: number) => {
    const run = magpieIn("#...@.......c.....#")
    const foe = foeOf(run)
    calm(foe)
    foe.health = 10_000
    knackOf(run).debts[foe.id] = { blows: 8, rest: 0 }
    let fines = 0
    for (let blow = 0; blow < 6; blow += 1) {
      const before = run.events.length
      hurtFoe(run, foe, 1, 1, { kind: "swing" })
      fines += run.events
        .slice(before)
        .filter(
          (event) => event.type === "knack" && event.what === "fine",
        ).length
      play(run, {}, rest)
    }
    return fines
  }
  expect(pecked(40)).toBe(6)
  expect(pecked(2)).toBeLessThan(3)
})
