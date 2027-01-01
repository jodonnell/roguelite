import { createHintTimes } from "@/src/draw/hud/hints"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { fakeStorage } from "../session/fakeStorage"

const always = () => true
/** For how many seconds it is shown, if it is of use for so long. */
const shownFor = (
  times: ReturnType<typeof createHintTimes>,
  seconds: number,
  mayShow: (what: string) => boolean = always,
) => {
  let steps = 0
  for (let i = 0; i < seconds * STEPS_PER_SECOND; i += 1) {
    if (times.step(["dash"], mayShow)) steps += 1
  }
  return Math.round(steps / STEPS_PER_SECOND)
}

describe("a hint", () => {
  it("shows for six seconds, three times at the most, also in a later game", () => {
    const storage = fakeStorage()
    for (const seconds of [6, 6, 6, 0]) {
      expect(shownFor(createHintTimes(storage), 60)).toBe(seconds)
    }
  })

  it("comes again in the next castle, but not in the same", () => {
    const times = createHintTimes(fakeStorage())
    expect(shownFor(times, 600)).toBe(6)
    times.begin()
    expect(shownFor(times, 600)).toBe(6)
  })

  it("doesn't come any more once it was done", () => {
    const times = createHintTimes(fakeStorage())
    expect(shownFor(times, 2)).toBe(2)
    times.learn("dash")
    expect(shownFor(times, 600)).toBe(0)
  })

  it("ends with its room", () => {
    const times = createHintTimes(fakeStorage())
    expect(shownFor(times, 5)).toBe(5)
    times.leave()
    expect(shownFor(times, 600)).toBe(0)
  })

  it("comes again if its room was left before one could read it", () => {
    const storage = fakeStorage()
    const times = createHintTimes(storage)
    for (let i = 0; i < 5; i += 1) {
      shownFor(times, 1)
      times.leave()
      shownFor(times, 600, () => false)
    }
    expect(shownFor(times, 600)).toBe(6)
  })

  it("isn't used up while it can't be seen", () => {
    const times = createHintTimes(fakeStorage())
    shownFor(times, 60, () => false)
    expect(shownFor(times, 10)).toBe(6)
  })
})
