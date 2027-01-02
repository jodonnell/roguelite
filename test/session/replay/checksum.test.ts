import { NO_BUTTONS } from "@/src/session/buttons"
import { checksumOf } from "@/src/session/replay/checksum"
import { NO_INPUT } from "@/src/sim/input"
import { runIn } from "@/test/sim/play"

it("is the same in whatever order the buttons come", () => {
  const sums = [NO_BUTTONS, NO_INPUT].flatMap((buttons) => {
    const held = { ...buttons, jump: true }
    const turned = Object.fromEntries(Object.entries(held).toReversed())
    return [held, turned].map((one) => {
      const run = runIn("@\n#")
      run.hero.held = one as typeof held
      return checksumOf(run)
    })
  })
  expect(sums[1]).toBe(sums[0])
  expect(sums[3]).toBe(sums[2])
})
