import {
  choiceOf,
  COMFORT_CHOICES,
  COMFORT_ROWS,
  createComfort,
} from "@/src/session/comfort"
import { NO_HELP } from "@/src/sim/help"
import { fakeStorage } from "./fakeStorage"

describe("comfort", () => {
  it("begins with all there is, or with little if the computer asks for it", () => {
    const usual = createComfort(fakeStorage())
    expect([usual.shake, usual.flashes, usual.rumble]).toEqual([1, 1, 1])
    expect(usual.numbers).toBe(true)
    expect(usual.help).toEqual(NO_HELP)
    const calm = createComfort(fakeStorage(), true)
    expect(calm.shake).toBe(0)
    expect(calm.flashes).toBeLessThan(1)
  })

  it.each(["shake", "flashes", "rumble"] as const)(
    "gets less %s with each choice",
    (row) => {
      const comfort = createComfort(fakeStorage())
      for (const choice of COMFORT_CHOICES[row].keys()) {
        if (choice === 0) continue
        const before = comfort[row]
        comfort.choose(row, choice)
        expect(comfort[row]).toBeLessThan(before)
      }
    },
  )

  it("has thorns on what is dangerous only for whoever asks for them", () => {
    const storage = fakeStorage()
    const comfort = createComfort(storage)
    expect(comfort.hasThorns).toBe(false)
    comfort.choose("danger", 1)
    expect(comfort.hasThorns).toBe(true)
    expect(createComfort(storage).hasThorns).toBe(true)
  })

  it("helps more with each choice, but foes never stand still", () => {
    const comfort = createComfort(fakeStorage())
    for (const [row, part] of [
      ["harm", "harm"],
      ["foes", "pace"],
    ] as const) {
      for (const choice of COMFORT_CHOICES[row].keys()) {
        if (choice === 0) continue
        const before = comfort.help[part]
        comfort.choose(row, choice)
        expect(comfort.help[part]).toBeLessThan(before)
        expect(comfort.help[part]).toBeGreaterThan(0)
      }
    }
  })

  it("has nothing past the ends of a row", () => {
    const comfort = createComfort(fakeStorage())
    comfort.choose("shake", -1)
    comfort.choose("shake", COMFORT_CHOICES.shake.length)
    expect(choiceOf(comfort, "shake")).toBe(0)
  })

  it("is remembered, also against what the computer asks for", () => {
    const storage = fakeStorage()
    const first = createComfort(storage, true)
    for (const row of COMFORT_ROWS) {
      first.choose(row, choiceOf(first, row) === 0 ? 1 : 0)
    }
    const again = createComfort(storage, true)
    expect(again.shake).toBe(1)
    expect(again.choices).toEqual(first.choices)
  })

  it("begins anew if what was saved makes no sense", () => {
    const { choices } = createComfort(fakeStorage())
    for (const comfort of ["{", "null", '{"shake":"wild"}']) {
      expect(createComfort(fakeStorage({ comfort })).choices).toEqual(choices)
    }
  })
})
