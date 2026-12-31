import { countWords, createTurns, type Rank } from "@/src/draw/turns"
import { STEPS_PER_SECOND } from "@/src/sim/pace"

type Turns = ReturnType<typeof createTurns>
const wait = (turns: Turns, seconds: number) => {
  for (let i = 0; i < seconds * STEPS_PER_SECOND; i += 1) turns.step(true)
}

/** Whether it gets the turn within a second, by asking for it in every step. */
const askFor = (turns: Turns, rank: Rank) => {
  for (let i = 0; i < STEPS_PER_SECOND; i += 1) {
    if (turns.ask(rank, rank, "Oh")) return true
    turns.step(true)
  }
  return false
}

describe("the turns to speak", () => {
  it("are had by one at a time", () => {
    const turns = createTurns()
    expect(turns.ask("a stand", "find", "A sword")).toBe(true)
    expect(turns.ask("a card", "find", "A hat")).toBe(false)
    expect(turns.ask("a stand", "find", "A sword")).toBe(true)
  })

  it("go to what matters more at once", () => {
    const turns = createTurns()
    const order = ["joke", "place", "hint", "find", "danger"] as const
    for (const rank of order) {
      expect(askFor(turns, rank)).toBe(true)
    }
    for (const rank of order.slice(0, -1)) {
      expect(turns.ask(rank, rank, "Oh")).toBe(false)
    }
  })

  it("are left by what can wait to whatever else comes at the same time", () => {
    const turns = createTurns()
    expect(turns.ask("a room", "place", "The Hall")).toBe(false)
    turns.step(true)
    expect(turns.ask("a stand", "find", "A sword")).toBe(true)
  })

  it("are free again a moment after nobody asks for them", () => {
    const turns = createTurns()
    turns.ask("a stand", "find", "A sword")
    turns.step(true)
    turns.step(true)
    expect(turns.ask("a card", "find", "A hat")).toBe(false)
    wait(turns, 1)
    expect(turns.ask("a card", "find", "A hat")).toBe(true)
  })

  it("are only for danger and for what to press in a fight", () => {
    const turns = createTurns()
    expect(askFor(turns, "joke")).toBe(true)
    turns.step(false)
    expect(turns.ask("joke", "joke", "Oh")).toBe(false)
    expect(turns.ask("a room", "place", "The Hall")).toBe(false)
    expect(turns.ask("a stand", "find", "A sword")).toBe(false)
    expect(turns.ask("a wave", "danger", "The last wave")).toBe(true)
  })

  it("leave jokes few words in a minute, however many there are", () => {
    const turns = createTurns()
    const joke = "This joke has exactly seven words, dear."
    const minutes = 10
    let words = 0
    let isOn = false
    for (let i = 0; i < minutes * 60 * STEPS_PER_SECOND; i += 1) {
      turns.step(true)
      // It is asked for two seconds, and again two later.
      const isSaid = i % 240 < 120 && turns.ask("her", "joke", joke)
      if (isSaid && !isOn) words += countWords(joke)
      isOn = isSaid
    }
    expect(words / minutes).toBeLessThanOrEqual(40)
    expect(words / minutes).toBeGreaterThan(20)
  })
})

describe("a word that bursts out of a blow", () => {
  it("isn't said again and again, but in the next run it is", () => {
    const turns = createTurns()
    expect(turns.shout("clang!")).toBe(true)
    turns.step(false)
    expect(turns.shout("clang!")).toBe(false)
    expect(turns.shout("back!")).toBe(true)
    turns.begin()
    expect(turns.shout("clang!")).toBe(true)
  })
})
