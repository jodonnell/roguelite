import { coinsIn } from "@/src/draw/pages/coins"

it("draws a few coins, also if all that came home was in the boots", () => {
  const most = coinsIn(976, 976)
  expect(coinsIn(244, 976)).toBeLessThan(most)
  // Nothing was carried, and 200 were in the boots.
  expect(coinsIn(200, 0)).toBeLessThanOrEqual(most)
})
