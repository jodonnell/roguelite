import { describe, expect, it } from "vitest"
import type { FoeName } from "@/src/sim/foes"
import type { Foe } from "@/src/sim/foes/foe"
import { hurtHero } from "@/src/sim/hurt"
import type { IdeaName } from "@/src/sim/ideas"
import { createLegacy, endRun } from "@/src/sim/legacy"
import { attacksKnown, knownAs, openingFor } from "@/src/sim/revenge/attacks"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import { NO_INPUT } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { atBoss, enterBoss, play, playUntil } from "../play"

const HALLS: Partial<Record<FoeName, RoomName>> = {
  tollcrab: "bellChamber",
  huffkin: "organLoft",
  treble: "organLoft",
  eiderdowager: "dryingLoft",
  hundredwight: "weighHouse",
  bridegone: "longRoofs",
  butlerfly: "longTable",
  stenotaph: "recordHall",
  notarantula: "lastWill",
  insomniarch: "wakingRoom",
  nobody: "underTheBed",
  tallboyar: "topDrawer",
}
const ALL = (Object.keys(HALLS) as FoeName[]).flatMap((kind) =>
  attacksKnown(kind).map((attack) => ({ kind, attack })),
)

/** An heir comes in to a lord that has felled Oda like this. */
const meets = (
  kind: FoeName,
  attack: string | null,
  { seed = 1, idea = null as IdeaName | null } = {},
) => {
  const run = atBoss(HALLS[kind] ?? "bellChamber", { seed })
  run.idea = idea
  const victim = { name: "Oda", hero: "miller", by: kind } as const
  if (attack)
    run.remembered = {
      [kind === "treble" ? "huffkin" : kind]: { ...victim, attack },
    }
  return run
}
const lordIn = (run: Run, kind: FoeName): Foe => {
  const foe = run.rooms[run.at].foes.find((one) => one.kind === kind)
  if (!foe) throw new Error("It isn't there")
  return foe
}
const keepWell = (run: Run) => Object.assign(run.hero, { safeSteps: 100 })
/** The first attacks that are begun here, by whom, and how long each warned. */
const begun = (run: Run, count: number) => {
  const all: {
    kind: FoeName
    attack: string
    steps: number
    isOver?: boolean
  }[] = []
  const last = new Map<number, string>()
  for (let i = 0; i < 4000 && !all[count - 1]?.isOver; i += 1) {
    keepWell(run)
    stepRun(run, NO_INPUT)
    for (const { id, kind, attack, mood } of run.rooms[run.at].foes) {
      const isNew = mood === "windup" && last.get(id) !== `${attack} windup`
      last.set(id, `${attack} ${mood}`)
      // To send the light over is no attack.
      if (attack === "shove" || attack === "fetch") continue
      if (isNew) all.push({ kind, attack, steps: 0 })
      const now = all.findLast((one) => one.kind === kind)
      if (!now) continue
      if (mood === "windup") now.steps += 1
      else now.isOver = true
    }
  }
  return all.slice(0, count)
}
const isComing = ({ revenge }: Run) => revenge?.state === "comes"
const isSettled = ({ revenge }: Run) =>
  revenge?.state === "avenged" || revenge?.state === "pleased"
const whats = (run: Run, steps: number) =>
  play(run, {}, steps).flatMap((event) =>
    event.type === "revenge" ? event.what : [],
  )

describe.each(ALL)("$kind, who felled somebody by its $attack", (one) => {
  const { kind, attack } = one
  it("opens with that, or with what is nearest, and warns as long as ever", () => {
    const run = meets(kind, attack)
    const opening = openingFor({ by: kind, attack }, null)
    // What the two of the pair do as one is begun by both in the same step.
    const first = begun(run, 2).find((each) => each.kind === kind)
    expect(first).toMatchObject({ kind, attack: opening })
    // As long as it does when that comes by itself in its first phase.
    // One of them may be caught at it, as whoever stands still has the light there.
    const least = kind === "nobody" ? 0 : 20
    expect(first?.steps).toBeGreaterThan(least)
    expect(run.revenge?.victim.name).toBe("Oda")
  })
})

it("does what its idea is if it has that with it, and else what is like it", () => {
  for (const [kind, attack, idea] of [
    ["tollcrab", "guest", "guest"],
    ["huffkin", "rope", "rope"],
    ["huffkin", "umbrella", "umbrella"],
    ["hundredwight", "bowl", "bowls"],
    ["hundredwight", "plumb", "plumb"],
    ["stenotaph", "stop", "stop"],
    ["stenotaph", "stays", "stays"],
  ] as const) {
    const [first] = begun(meets(kind, attack, { idea }), 1)
    expect(first.attack).toBe(attack)
    const [other] = begun(meets(kind, attack), 1)
    expect(other.attack).not.toBe(attack)
  }
})

it("remembers whom it has felled itself, also after another lord of that castle", () => {
  for (const { kind, attack } of ALL) {
    if (kind === "nobody") continue
    const run = meets("nobody", "slap")
    begun(run, 1)
    const { remembered } = meets(kind, attack)
    run.remembered = remembered
    enterBoss(run, HALLS[kind] ?? "bellChamber")
    const first = begun(run, 2).find((each) => each.kind === kind)
    expect(first?.attack).toBe(openingFor({ by: kind, attack }, null))
  }
})

it("opens as ever after another lord that remembers somebody", () => {
  for (const kind of Object.keys(HALLS) as FoeName[]) {
    const run = meets("nobody", "slap")
    begun(run, 1)
    enterBoss(run, HALLS[kind] ?? "bellChamber")
    expect(attacksKnown(kind)).toContain(knownAs(kind, begun(run, 1)[0].attack))
  }
})

it("keeps to the cross that felled somebody, whatever else it has thought of", () => {
  const run = meets("stenotaph", "cross", { idea: "stop" })
  expect(begun(run, 1)[0].attack).toBe("cross")
})

it("goes on as ever after it, and shows each of its attacks once", () => {
  for (const kind of ["tollcrab", "eiderdowager", "stenotaph"] as const) {
    const usual = begun(meets(kind, null), 3).map(({ attack }) => attack)
    const own = begun(meets(kind, usual[2]), 3).map(({ attack }) => attack)
    expect(own).toEqual([usual[2], usual[0], usual[1]])
  }
})

it("doesn't wait any longer before it", () => {
  for (const { kind, attack } of ALL) {
    const stepsTo = (run: Run) => {
      const isBegun = () =>
        run.rooms[run.at].foes.some(
          ({ mood, attack: now }) => mood === "windup" || now.startsWith("to "),
        )
      for (let i = 0; i < 1000 && !isBegun(); i += 1) {
        keepWell(run)
        stepRun(run, NO_INPUT)
      }
      return run.step
    }
    const usual = stepsTo(meets(kind, null))
    expect(stepsTo(meets(kind, attack))).toBeLessThanOrEqual(usual)
  }
})

it("is nothing to a lord that has felled nobody", () => {
  const run = meets("eiderdowager", null)
  playUntil(run, () => lordIn(run, "eiderdowager").mood === "windup")
  expect(run.revenge).toBe(null)
})

describe("the heir that meets it again", () => {
  it("has its revenge once that has gone past, and only once", () => {
    for (const { kind, attack } of ALL) {
      const run = meets(kind, attack)
      for (let i = 0; i < 1600 && !isSettled(run); i += 1) {
        keepWell(run)
        stepRun(run, NO_INPUT)
      }
      expect([kind, attack, run.revenge?.state]).toEqual([
        kind,
        attack,
        "avenged",
      ])
      keepWell(run)
      run.hero.safeSteps = 1e6
      expect(whats(run, 200)).toEqual([])
    }
  })

  it("has it only once nothing of that comes at it any more", () => {
    for (const [kind, attack] of [
      ["hundredwight", "heave"],
      ["tollcrab", "toll"],
      ["huffkin", "chord"],
    ] as const) {
      const run = meets(kind, attack)
      run.hero.safeSteps = 1e6
      const foe = lordIn(run, kind)
      playUntil(run, () => foe.mood === "strike")
      playUntil(run, ({ shots }) => shots.length > 0)
      expect(run.revenge?.state).toBe("comes")
      playUntil(run, isSettled)
      // What it throws next is another matter.
      const nears = run.shots.filter(
        ({ x, vx, thrower }) =>
          thrower?.type === "foe" &&
          thrower.attack === attack &&
          (run.hero.x - x) * vx > 0,
      )
      expect([kind, nears.length]).toEqual([kind, 0])
    }
  })

  it("has it at once by a blow that gets through as it strikes", () => {
    const run = meets("eiderdowager", "quills")
    run.hero.safeSteps = 1e6
    playUntil(run, isComing)
    const foe = lordIn(run, "eiderdowager")
    playUntil(run, () => foe.mood === "strike")
    expect(run.revenge?.state).toBe("comes")
    Object.assign(run.hero, { x: foe.x - 60, y: foe.y, wasX: foe.x - 60 })
    run.hero.facing = 1
    run.stats.healthPerFoe = 0
    play(run, { attack: true }, 1)
    playUntil(run, isSettled, {}, 14)
    expect(run.revenge?.state).toBe("avenged")
  })

  it("isn't avenged if it is hit by the same, and the lord is pleased", () => {
    const run = meets("stenotaph", "cross")
    // Whoever stands still is where it comes down.
    run.hero.safeSteps = 0
    const told = playUntil(run, isSettled)
    expect(run.revenge?.state).toBe("pleased")
    const said = told.flatMap((one) => (one.type === "revenge" ? one.what : []))
    expect(said).toEqual(["comes", "pleased"])
    run.hero.safeSteps = 1e6
    expect(whats(run, 300)).toEqual([])
  })
})

it("is as it was for a whole family: fall, page, and the next one comes in", () => {
  const legacy = createLegacy(1)
  const run = atBoss("dryingLoft")
  const foe = lordIn(run, "eiderdowager")
  Object.assign(foe, { attack: "tuck", mood: "strike" })
  Object.assign(run.hero, { health: 1, safeSteps: 0 })
  hurtHero(run, 50, foe.x, { foe })
  endRun(legacy, run)
  const next = atBoss("dryingLoft")
  next.remembered = legacy.remembered
  expect(begun(next, 1)[0].attack).toBe("tuck")
})
