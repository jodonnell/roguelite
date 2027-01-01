import {
  createTape,
  packStep,
  readTape,
  unpackStep,
} from "@/src/session/replay/pack"
import { fromPlain, toPlain } from "@/src/session/replay/plain"

it("keeps what is held, and the side of a mouse", () => {
  const keys = ["left", "right", "jump"]
  const held = { left: true, right: false, jump: true }
  for (const aim of [-1, 0, 1] as const) {
    expect(unpackStep(keys, packStep(keys, held, aim))).toEqual({ held, aim })
  }
})

it("writes what stays the same only once", () => {
  const tape = createTape()
  for (let i = 0; i < 5000; i += 1) tape.add(i < 4000 ? 40 : 7)
  tape.add(40)
  expect(tape.text().length).toBeLessThan(20)
  expect(readTape(tape.text())).toEqual([
    [40, 4000],
    [7, 1000],
    [40, 1],
  ])
})

it("has words for numbers that JSON doesn't know", () => {
  const all = { a: [Infinity, -Infinity, -0, NaN, 1.5], b: "~0", c: "~NaN" }
  const back = fromPlain(JSON.parse(JSON.stringify(toPlain(all))))
  expect(back).toEqual(all)
})
