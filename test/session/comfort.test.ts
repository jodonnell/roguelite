import { COMFORT_CHOICES, createComfort } from "@/src/session/comfort"

let saved: string | null
const storage = {
  getItem: () => saved,
  setItem: (_: string, text: string) => {
    saved = text
  },
}

beforeEach(() => {
  saved = null
})

describe("comfort", () => {
  it("begins with all there is, or with little if the computer asks for it", () => {
    const usual = createComfort(storage)
    expect([usual.shake, usual.flashes]).toEqual([1, 1])
    const calm = createComfort(storage, true)
    expect(calm.shake).toBe(0)
    expect(calm.flashes).toBeLessThan(1)
  })

  it.each(["shake", "flashes"] as const)(
    "gets less %s with each choice, and then all again",
    (row) => {
      const comfort = createComfort(storage)
      for (const _ of COMFORT_CHOICES[row].slice(1)) {
        const before = comfort[row]
        comfort.chooseNext(row)
        expect(comfort[row]).toBeLessThan(before)
      }
      comfort.chooseNext(row)
      expect(comfort[row]).toBe(1)
    },
  )

  it("is remembered, also against what the computer asks for", () => {
    createComfort(storage, true).chooseNext("shake")
    expect(createComfort(storage, true).shake).toBe(1)
  })

  it("begins anew if what was saved makes no sense", () => {
    for (const nonsense of ["{", "null", '{"shake":"wild"}']) {
      saved = nonsense
      expect(createComfort(storage).choices).toEqual({
        shake: "full",
        flashes: "full",
      })
    }
  })
})
