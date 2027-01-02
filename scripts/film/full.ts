import { freshSpell } from "@/src/sim/conjure"
import type { FindName } from "@/src/sim/finds"
import { giveFind } from "@/src/sim/finds/bag"
import type { HeroName } from "@/src/sim/heroes"
import { statsOf } from "@/src/sim/heirs"
import type { QuirkName } from "@/src/sim/quirks"
import { startRun } from "@/src/sim/run"
import type { SpellName } from "@/src/sim/spells"
import type { Run } from "@/src/sim/state"
import { fightIn, fullest, PARTS } from "./fights"
import type { Scene } from "./stage"

/*
 * The fullest fights that there are: each hero in each part, with three finds, a spell and
 * two quirks that all show something at once. For `npm run loud` and `npm run film full-`.
 */

type Laden = Readonly<{
  hero: HeroName
  finds: readonly FindName[]
  spell: SpellName
  quirks: readonly [QuirkName, QuirkName]
}>

const LADEN: readonly Laden[] = [
  {
    hero: "angler",
    finds: ["teacupStorm", "pickledBees", "cometOnALeash"],
    spell: "somebodysBathtub",
    quirks: ["ownCloud", "magnetic"],
  },
  {
    hero: "beekeeper",
    finds: ["quarrelsomeKettle", "pickledBees", "sockThunder"],
    spell: "flightOfStools",
    quirks: ["brassBand", "greenFingers"],
  },
  {
    hero: "bellguard",
    finds: ["bottledSunset", "guestBook", "oneSkittle"],
    spell: "secondBestTeeth",
    quirks: ["clockwork", "onStage"],
  },
  {
    hero: "doorward",
    finds: ["dragonsLeftovers", "moonInABucket", "duchessCushion"],
    spell: "paperDart",
    quirks: ["knocksFirst", "greatAunt"],
  },
  {
    hero: "foxglove",
    finds: ["jamJarEcho", "leftBehindShadow", "quarrelsomeKettle"],
    spell: "springCabbage",
    quirks: ["greenFingers", "mothFriend"],
  },
  {
    hero: "grandmother",
    finds: ["sockThunder", "olderSister", "movingGhost"],
    spell: "stitchInTime",
    quirks: ["goose", "mightySneeze"],
  },
  {
    hero: "magpie",
    finds: ["cometOnALeash", "pottersApology", "duchessCushion"],
    spell: "paperDart",
    quirks: ["hearsWaltz", "magnetic"],
  },
  {
    hero: "miller",
    finds: ["pickledBees", "teacupStorm", "clingingDough"],
    spell: "downToTheWick",
    quirks: ["mightySneeze", "giantSteps"],
  },
  {
    hero: "warhorse",
    finds: ["dragonsLeftovers", "sockThunder", "runawaySails"],
    spell: "flightOfStools",
    quirks: ["brassBand", "giantSteps"],
  },
]

const runOf = (part: number, turn: number): Run => {
  const { hero, finds, spell, quirks } = LADEN[turn]
  const [quirk, second] = quirks
  const heir = { name: "Wren", hero, quirk, second }
  const run = startRun({
    random: 200 + part * 10 + turn,
    heir,
    stats: statsOf(heir, {}),
    color: 0,
    gone: 12,
    part,
    holds: [],
  })
  run.hunter = null
  for (const find of finds) giveFind(run, find)
  run.spell = freshSpell(spell)
  return run
}

const all = Array.from({ length: PARTS * LADEN.length }, (_, i) => {
  const [part, turn] = [Math.floor(i / LADEN.length), i % LADEN.length]
  const run = runOf(part, turn)
  // A part without a full fight has none to look at.
  if (fullest(run).length === 0) return []
  return [
    [
      `full-${part + 1}-${LADEN[turn].hero}`,
      () => {
        const fresh = runOf(part, turn)
        return fightIn(fresh, fullest(fresh)[0].room)
      },
    ] as const,
  ]
}).flat()

/** Each lord, and those whose things are the largest. */
const LORDS: readonly HeroName[] = [
  "miller",
  "bellguard",
  "foxglove",
  "grandmother",
  "doorward",
]
const lords = LORDS.map((hero, part) => {
  const turn = LADEN.findIndex((one) => one.hero === hero)
  return [
    `lord-${part + 1}-${hero}`,
    () => {
      const run = runOf(part, turn)
      return fightIn(run, run.castle.boss)
    },
  ] as const
})

export const fullFights: Record<string, () => Scene> = Object.fromEntries([
  ...all,
  ...lords,
])
