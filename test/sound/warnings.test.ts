import { describe, expect, it } from "vitest"
import { champions } from "@/src/sim/champions"
import { TRICK } from "@/src/sim/champions/champion"
import { type FoeName, foes } from "@/src/sim/foes"
import { ATTACKS as INSOMNIARCH } from "@/src/sim/foes/insomniarchAttacks"
import { ATTACKS as BRIDEGONE } from "@/src/sim/foes/bridegoneAttacks"
import { ATTACKS as BUTLERFLY } from "@/src/sim/foes/butlerflyAttacks"
import { ATTACKS as HUNDREDWIGHT } from "@/src/sim/foes/hundredwightAttacks"
import { ATTACKS as NOBODYS } from "@/src/sim/foes/nobodyAttacks"
import { ATTACKS as STENOTAPH } from "@/src/sim/foes/stenotaphAttacks"
import { ATTACKS as TOLLCRAB } from "@/src/sim/foes/tollcrabAttacks"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { createFoe } from "@/src/sim/stepFoes"
import { type TrapName, traps } from "@/src/sim/traps"
import { ownVoices, windUp } from "@/src/sound/foes"
import { trickVoices } from "@/src/sound/foes/tricks"
import { soundOfTrap } from "@/src/sound/traps"
import { ATTACKS as TALLBOYAR } from "@/src/sim/foes/tallboyarAttacks"
import { newRun, play } from "../sim/play"
import { listenIn } from "./listenIn"

/** What each foe winds up for, if that isn't only one thing. */
const ATTACKS: Partial<Record<FoeName, readonly string[]>> = {
  battledore: ["", "return"],
  crumbailiff: ["roll"],
  dingle: ["", "drop"],
  eiderdowager: [
    "swoop",
    "recoil",
    "quills",
    "tuck",
    "pillows",
    "hem",
    "honk",
    "moult",
    "leak",
  ],
  insomniarch: Object.keys(INSOMNIARCH),
  bridegone: Object.keys(BRIDEGONE),
  butlerfly: Object.keys(BUTLERFLY),
  hundredwight: Object.keys(HUNDREDWIGHT),
  huffkin: ["barge", "puffs", "chord", "skylark", "pogo", "rope", "umbrella"],
  omnibus: ["", "snap"],
  puddlewick: ["", "round"],
  slipsmith: ["oil", "squirt"],
  sloshpot: ["", "lead"],
  stenotaph: Object.keys(STENOTAPH),
  nobody: Object.keys(NOBODYS),
  tallboyar: Object.keys(TALLBOYAR),
  notarantula: ["bath", "carpet", "silver", "cat", "tea"],
  tapewyrm: ["", "reel"],
  tollcrab: Object.keys(TOLLCRAB),
  treble: [
    "timber",
    "scale",
    "chord",
    "skylark",
    "dive",
    "yodel",
    "rope",
    "umbrella",
  ],
  vespergilt: ["dons", "rush", "purse", "drop", "throw", "rain"],
}
/** These need something that isn't here, such as a partner: so it is written down. */
const STEPS: Readonly<Record<string, number>> = {
  // From where the cloth is in his hand
  "butlerfly cloth": 46,
  "battledore return": 14,
  "tapewyrm reel": 30,
  "huffkin barge": 44,
  "huffkin puffs": 42,
  "huffkin chord": 48,
  "huffkin skylark": 54,
  "huffkin pogo": 46,
  "huffkin rope": 48,
  "huffkin umbrella": 50,
  "treble timber": 44,
  "treble scale": 46,
  "treble chord": 48,
  "treble skylark": 54,
  "treble dive": 46,
  "treble yodel": 46,
  "treble rope": 48,
  "treble umbrella": 50,
  "vespergilt dons": 54,
}

/** How many seconds a foe really winds up for. */
const windupOf = (kind: FoeName, attack: string): number => {
  const known = STEPS[`${kind} ${attack}`]
  if (known) return known / STEPS_PER_SECOND
  const run = newRun()
  const { hero } = run
  hero.safeSteps = 10_000
  const foe = createFoe(kind, 900, hero.x + 200, hero.y)
  Object.assign(foe, { mood: "windup", attack, isGrounded: true })
  run.rooms[run.at].foes = [foe]
  play(run, {}, 600, () => foe.mood !== "windup")
  expect(foe.mood).toBe("strike")
  return run.step / STEPS_PER_SECOND
}

/** The last of it may ring on a little into the strike. */
const expectToLast = (ends: readonly number[], seconds: number) => {
  const heard = Math.max(...ends)
  expect(heard).toBeGreaterThan(seconds * 0.85)
  expect(heard).toBeLessThan(seconds * 1.25)
}

const names = Object.keys(foes) as FoeName[]

describe.each(names)("the warning of the %s", (kind) => {
  it("is its own", () => expect(ownVoices[kind]?.windup).toBeDefined())

  it.each(ATTACKS[kind] ?? [""])(
    "lasts as long as its wind-up %s",
    (attack) => {
      const { ends, synth } = listenIn()
      windUp(synth, { foe: kind, attack, turn: 0 })
      expectToLast(ends, windupOf(kind, attack))
    },
  )
})

describe.each(Object.keys(trickVoices) as (keyof typeof champions)[])(
  "the trick of the great %s",
  (kind) => {
    it("is heard for as long as it takes", () => {
      const { ends, synth } = listenIn()
      windUp(synth, { foe: kind, attack: TRICK, turn: 0 })
      const trick = champions[kind]?.trick
      // One that only does more than usual takes as long as usual.
      const seconds =
        trick && "windupSteps" in trick
          ? trick.windupSteps / STEPS_PER_SECOND
          : windupOf(kind, "")
      expectToLast(ends, seconds)
    })
  },
)

describe.each(Object.keys(traps) as TrapName[])("the trap %s", (trap) => {
  it("is heard for as long as it winds up", () => {
    const { ends, synth } = listenIn()
    soundOfTrap(synth, trap, "windup")
    expectToLast(ends, traps[trap].windup / STEPS_PER_SECOND)
  })
})
