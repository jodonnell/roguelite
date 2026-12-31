import { type Alight } from "@/src/draw/glass/alight"
import { createBossLight, thirdsLost } from "@/src/draw/glass/bossLight"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

test("a lord loses thirds of its health", () => {
  expect(thirdsLost(300, 300)).toBe(0)
  expect(thirdsLost(201, 300)).toBe(0)
  expect(thirdsLost(200, 300)).toBe(1)
  expect(thirdsLost(100, 300)).toBe(2)
  expect(thirdsLost(0, 300)).toBe(3)
})

test("the window behind a boss comes alight once with each third that it loses", () => {
  const { health } = kindOf("tollcrab")
  const boss = { kind: "tollcrab", health }
  const run = { at: 0, rooms: [{ foes: [boss] }] } as unknown as Run
  const reaches: number[] = []
  const alight = {
    spread: (_x: number, _y: number, reach: number) => reaches.push(reach),
  } as unknown as Alight
  const light = createBossLight()
  const step = (part: number) => {
    boss.health = health * part
    return light.step(run, alight, { x: 0, y: 0 })
  }
  expect(step(1)).toBe(false)
  expect(reaches).toEqual([])
  expect(step(0.6)).toBe(true)
  const first = reaches.at(-1) ?? 0
  expect(step(0.5)).toBe(false)
  expect(step(0.3)).toBe(true)
  expect(reaches.at(-1)).toBeGreaterThan(first)
  // It got up again, and nothing goes out.
  expect(step(0.5)).toBe(false)
  expect(step(0)).toBe(false)
})
