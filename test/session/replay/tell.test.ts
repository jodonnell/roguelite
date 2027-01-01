import { table, tell } from "@/scripts/replay/tell"
import { NO_INPUT } from "@/src/sim/input"
import { statsOf } from "@/src/sim/heirs"
import { createLore } from "@/src/sim/hidden/lore"
import { HANDS } from "@/test/tester/hands"
import { playWritten } from "./written"

const heir = { name: "Wren", hero: "bellguard", quirk: "featherlight" } as const
const OPTIONS = {
  random: 5,
  heir,
  stats: statsOf(heir, {}),
  color: 0,
  lore: createLore(),
}
const SECOND = 60

it("tells of each room in the order of time, and ends with what is worth a look", () => {
  const { replay } = playWritten(
    OPTIONS,
    (now) => HANDS.wandering({ random: 3 }, now),
    25 * SECOND,
  )
  const text = tell(replay)
  const steps = [...text.matchAll(/^\d+:\d\d {2}step (\d+) /gm)].map(
    ([, step]) => Number(step),
  )
  expect(steps.length).toBeGreaterThan(1)
  expect(steps).toEqual(steps.toSorted((a, b) => a - b))
  expect(text).not.toContain("ASTRAY")
  const moments = text.slice(text.indexOf("most worth a look"))
  expect(moments).toMatch(/^ 1\. step \d+/m)
})

it("tells where somebody stood still", () => {
  const { replay } = playWritten(OPTIONS, () => () => NO_INPUT, 15 * SECOND)
  expect(tell(replay)).toMatch(/stood still/)
})

it("sums up several runs, one in each line", () => {
  const { replay } = playWritten(OPTIONS, () => () => NO_INPUT, SECOND)
  const [, , ...lines] = table([replay, replay, replay]).trim().split("\n")
  expect(lines).toHaveLength(3)
})
