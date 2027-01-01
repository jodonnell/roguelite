import { describe, expect, it } from "vitest"
import type { Gone } from "@/src/sim/guild"
import { LAST_PART, lordsOf, parts } from "@/src/sim/parts"
import {
  avengerOf,
  isLost,
  remembered,
  sinceLastWin,
} from "@/src/sim/remembered"
import { kindOf } from "@/src/sim/stepFoes"
import { atBoss } from "./play"

const one = (name: string, more: Partial<Gone> = {}): Gone => ({
  name,
  hero: "bellguard",
  quirk: "storyteller",
  gold: 0,
  rooms: 1,
  hasWon: false,
  part: 0,
  lords: 0,
  felledBy: { type: "foe", kind: "biter", isChampion: false },
  ...more,
})
const by = (kind: "tollcrab" | "treble" | "vespergilt"): Partial<Gone> => ({
  felledBy: { type: "foe", kind, isChampion: false },
})
const winner = (name = "Winner", lords = LAST_PART + 1) =>
  one(name, { hasWon: true, part: LAST_PART, lords, felledBy: null })
const namesOf = (all: readonly Gone[]) => all.map(({ name }) => name)
const many = (count: number) =>
  Array.from({ length: count }, (_, i) => one(`Number ${i}`))

describe("who is lost", () => {
  it("is neither who has won, nor who came home", () => {
    expect(isLost(one("A"))).toBe(true)
    expect(isLost(winner())).toBe(false)
    expect(isLost(one("A", { cameHome: true, felledBy: null }))).toBe(false)
  })
})

describe("what is new since the last win", () => {
  it("is all of the guild at the first one", () => {
    const ringers = [one("A"), one("B"), winner()]
    expect(sinceLastWin(ringers)).toEqual(ringers)
  })

  it("is later only who went after that", () => {
    const ringers = [one("A"), winner("First"), one("B"), winner()]
    expect(namesOf(sinceLastWin(ringers))).toEqual(["B", "Winner"])
  })
})

describe("who is told of", () => {
  it("is everybody who was lost, if there are few, as they went", () => {
    const home = one("Home", { cameHome: true, felledBy: null })
    const ringers = [one("A"), home, one("B"), winner()]
    expect(namesOf(remembered(ringers, 4))).toEqual(["A", "B"])
  })

  it("is never more than there is time for", () => {
    expect(remembered([...many(59), winner()], 4)).toHaveLength(4)
  })

  it("has the first and the last of them in any guild", () => {
    const told = remembered([...many(59), winner()], 4)
    expect(told[0].name).toBe("Number 0")
    expect(told.at(-1)?.name).toBe("Number 58")
  })

  it("prefers whom a lord has felled, and who has another tale to tell", () => {
    const ringers = [
      ...many(20),
      one("Lord", by("tollcrab")),
      ...many(20),
      one("Goose", { quirk: "goose" }),
      ...many(20),
      winner(),
    ]
    const told = namesOf(remembered(ringers, 4))
    expect(told).toContain("Lord")
    expect(told).toContain("Goose")
  })

  it("is nobody if nobody was lost", () => {
    expect(remembered([winner()], 4)).toEqual([])
  })
})

describe("who has avenged somebody", () => {
  const first = one("A", by("tollcrab"))

  it("is the first after that who has beaten that lord", () => {
    const second = one("B", { part: 2, lords: 2 })
    const ringers = [first, one("No"), second, winner()]
    expect(avengerOf(ringers, first)?.name).toBe("B")
  })

  it("is found for whoever any lord of a part has felled", () => {
    for (const part of parts.keys()) {
      for (const hall of lordsOf(part)) {
        const { rooms, at } = atBoss(hall)
        for (const { kind } of rooms[at].foes.filter(
          (foe) => kindOf(foe.kind).isBoss,
        )) {
          const lost = one("A", {
            felledBy: { type: "foe", kind, isChampion: false },
          })
          const avenger = one("B", { part: part + 1, lords: 1 })
          expect(avengerOf([lost, avenger], lost), kind).toBe(avenger)
        }
      }
    }
  })

  it("isn't who went in behind that lord", () => {
    const ringers = [first, winner("Late", 2), winner()]
    expect(avengerOf(ringers, first)?.name).toBe("Winner")
  })

  it("isn't who went before, nor anybody if no lord did it", () => {
    const plain = one("Plain")
    expect(avengerOf([winner(), first], first)).toBeNull()
    expect(avengerOf([plain, winner()], plain)).toBeNull()
  })

  it("is for whom the hunter got whoever has beaten the hunter", () => {
    const hunted = one("A", by("vespergilt"))
    const hunter = one("B", { hasBeatenHunter: true })
    expect(avengerOf([hunted, hunter, winner()], hunted)?.name).toBe("B")
    expect(avengerOf([hunted, winner()], hunted)).toBeNull()
  })
})
