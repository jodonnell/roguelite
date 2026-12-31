import { expect, it } from "vitest"
import { hurtFoe } from "@/src/sim/hurt"
import { playUntil } from "../play"
import { calm, foeOf, give, knackOf, magpieIn, pressKnack } from "./magpie"

it("makes a foe pay for the next blows that it gets, but not for ever", () => {
  const run = magpieIn("#...@.......c.....#")
  const foe = foeOf(run)
  calm(foe)
  foe.health = 10_000
  const coins = () => run.rooms[run.at].loot.length
  hurtFoe(run, foe, 1, 1)
  expect(coins()).toBe(0)
  give(run, "stamp")
  pressKnack(run)
  playUntil(run, () => foe.id in knackOf(run).debts)
  let paid = 0
  for (let blow = 0; blow < 30; blow += 1) {
    const before = coins()
    hurtFoe(run, foe, 1, 1)
    if (coins() > before) paid += 1
  }
  expect(paid).toBeGreaterThan(3)
  expect(paid).toBeLessThan(30)
})
