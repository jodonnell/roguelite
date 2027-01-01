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

/** Nearly each run has all that is told of, but one may not, whenever castles change. */
const SEEDS = [5, 6, 7]

it("tells of each room in the order of time, and ends with what is worth a look", () => {
  const told = SEEDS.map((random) => {
    const { replay } = playWritten(
      { ...OPTIONS, random },
      () => HANDS.wandering({ random: 3 }),
      25 * SECOND,
    )
    const text = tell(replay)
    const steps = [...text.matchAll(/^\d+:\d\d {2}step (\d+) /gm)].map(
      ([, step]) => Number(step),
    )
    expect(steps).toEqual(steps.toSorted((a, b) => a - b))
    expect(text).not.toContain("ASTRAY")
    const [, moments = ""] = text.split("most worth a look")
    return { rooms: steps.length, hasMoments: /^ 1\. step \d+/m.test(moments) }
  })
  expect(told.some(({ rooms }) => rooms > 1)).toBe(true)
  expect(told.some(({ hasMoments }) => hasMoments)).toBe(true)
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

it("says of a debug run that it is one, and what was chosen", () => {
  const { replay } = playWritten(OPTIONS, () => () => NO_INPUT, SECOND)
  const debug = {
    place: "hunter",
    strength: "all",
    hero: "bellguard",
    cannotFall: true,
  } as const
  const own = { ...replay, debug }
  expect(tell(own)).toMatch(/^Debug run.*\n[^]*to hunter, .*can't die/)
  expect(tell(replay)).not.toMatch(/debug/i)
  const [, , first, second] = table([replay, own]).trim().split("\n")
  expect(first).not.toContain("hunter")
  expect(second).toContain("hunter")
})
