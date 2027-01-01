import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { createLegacy, endRun } from "@/src/sim/legacy"
import { goDeeper } from "@/src/sim/descent"
import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { atBoss, newRun } from "../play"

const HALLS: readonly (readonly [RoomName, FoeName, string])[] = [
  ["bellChamber", "tollcrab", "toll"],
  ["organLoft", "huffkin", "barge"],
  ["organLoft", "treble", "timber"],
  ["dryingLoft", "eiderdowager", "tuck"],
  ["weighHouse", "hundredwight", "heave"],
  ["longRoofs", "bridegone", "feet"],
  ["wakingRoom", "insomniarch", "crook"],
  ["longTable", "butlerfly", "china"],
  ["recordHall", "stenotaph", "stamp"],
  ["lastWill", "notarantula", "bath"],
]
const heir = (name: string) =>
  ({ name, hero: "miller", quirk: "storyteller" }) as const

/** Somebody of this name is felled by this foe, in the middle of this. */
const falls = (run: Run, kind: FoeName, attack: string) => {
  const foe =
    run.rooms[run.at].foes.find((one) => one.kind === kind) ??
    createFoe(kind, 900, run.hero.x, run.hero.y)
  Object.assign(foe, { attack, mood: "strike" })
  Object.assign(run.hero, { health: 1, safeSteps: 0 })
  hurtHero(run, 50, foe.x, { foe })
  expect(run.ending).toBe("fallen")
}
const fellLords = (run: Run, kinds?: readonly FoeName[]) => {
  for (const foe of run.rooms[run.at].foes.slice()) {
    if (kinds && !kinds.includes(foe.kind)) continue
    foe.safeSteps = 0
    hurtFoe(run, foe, 1e6, 1, { isMighty: true })
  }
}

describe("a lord remembers whom it has felled", () => {
  it.each(HALLS)("in the %s: %s with its %s", (hall, kind, attack) => {
    const legacy = createLegacy(1)
    const run = atBoss(hall, { heir: heir("Oda Wick") })
    falls(run, kind, attack)
    endRun(legacy, run)
    const victim = { name: "Oda Wick", hero: "miller", by: kind, attack }
    expect(Object.values(legacy.remembered)).toEqual([victim])
  })

  it("knows the second half of an attack as that attack", () => {
    const legacy = createLegacy(1)
    const run = atBoss("bellChamber")
    falls(run, "tollcrab", "drop")
    endRun(legacy, run)
    expect(legacy.remembered.tollcrab?.attack).toBe("hang")
  })

  it("always knows the last one, whoever fell elsewhere since", () => {
    const legacy = createLegacy(1)
    for (const [name, attack] of [
      ["Oda", "swoop"],
      ["Odo", "tuck"],
    ]) {
      const run = atBoss("dryingLoft", { heir: heir(name) })
      falls(run, "eiderdowager", attack)
      endRun(legacy, run)
    }
    const other = newRun({ heir: heir("Ada") })
    other.remembered = legacy.remembered
    falls(other, "biter", "")
    endRun(legacy, other)
    expect(legacy.remembered.eiderdowager).toMatchObject({
      name: "Odo",
      attack: "tuck",
    })
    expect(Object.keys(legacy.remembered)).toEqual(["eiderdowager"])
  })

  it("has forgotten once it is beaten, and the others have not", () => {
    const run = atBoss("weighHouse")
    const victim = { name: "Oda", hero: "miller" } as const
    run.remembered = {
      hundredwight: { ...victim, by: "hundredwight", attack: "heave" },
      tollcrab: { ...victim, by: "tollcrab", attack: "toll" },
    }
    fellLords(run)
    expect(Object.keys(run.remembered)).toEqual(["tollcrab"])
    const legacy = createLegacy(1)
    endRun(legacy, run)
    expect(Object.keys(legacy.remembered)).toEqual(["tollcrab"])
  })

  it("isn't forgotten by the pair as long as one of them stands", () => {
    const run = atBoss("organLoft")
    const victim = { name: "Oda", hero: "miller", by: "treble" } as const
    run.remembered = { huffkin: { ...victim, attack: "scale" } }
    fellLords(run, ["treble"])
    expect(run.remembered.huffkin?.name).toBe("Oda")
    fellLords(run)
    expect(run.remembered).toEqual({})
  })

  it("goes along into the next part", () => {
    const run = newRun({ last: 1 })
    const victim = { name: "Oda", hero: "miller" } as const
    run.remembered = { huffkin: { ...victim, by: "huffkin", attack: "barge" } }
    expect(goDeeper(run).remembered).toEqual(run.remembered)
  })
})
