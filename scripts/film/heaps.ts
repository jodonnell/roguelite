import type { HeroName } from "@/src/sim/heroes"
import type { Feller } from "@/src/sim/feller"
import type { FoeName } from "@/src/sim/foes"
import { takeFrom } from "@/src/sim/hunter/hoard"
import { createLegacy, endRun } from "@/src/sim/legacy"
import { enterBoss, newRun } from "../../test/sim/play"
import { luckWith } from "../../test/sim/lucky/chases"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./stage"

type Fall = Readonly<{
  kind: FoeName
  gold: number
  /** How many hats it had already. */
  hats?: number
  isFirst?: boolean
  share?: number
}>

const HEROES: readonly HeroName[] = ["grandmother", "beekeeper"]

/** The page after a fall, on which the purse bursts. */
const fallen =
  ({ kind, gold, hats = 0, isFirst, share }: Fall) =>
  (): Scene => {
    const before = HEROES.slice(0, hats).map((hero) => ({ hero, name: "Ada" }))
    const run = newRun({
      ...(hats > 0 && { luck: luckWith(kind, { hats: before }) }),
    })
    const felledBy: Feller = {
      type: "foe",
      kind,
      isChampion: false,
      ...(hats > 0 && { isLucky: true }),
    }
    Object.assign(run, { ending: "fallen", felledBy, gold })
    if (share) run.stats.homeShare = share
    if (kind === "vespergilt") {
      const { hero, name } = run.heir
      run.gold = Math.floor(gold * run.stats.homeShare)
      run.hoard = takeFrom(run.hoard, { hero, name, gold: gold - run.gold })
    }
    const legacy = createLegacy(1)
    if (!isFirst)
      legacy.family.push({
        ...run.heir,
        name: "Ada Tully",
        gold: 90,
        rooms: 9,
        hasWon: false,
      })
    endRun(legacy, run)
    const screen = {
      name: "summary",
      run,
      hasLight: false,
      opened: [],
    } as const
    return { game: gameWith(screen, legacy), steps: 190, step() {} }
  }

/** The page of the hen, where the purse can be given feet. */
const atHen = (): Scene => {
  const legacy = createLegacy(1)
  const run = Object.assign(newRun(), { ending: "fallen" })
  for (let i = 0; i < 5; i += 1) endRun(legacy, run)
  Object.assign(legacy, { gold: 1200, levels: { deepPurse: 2 } })
  const screen = {
    name: "upgrades",
    heir: run.heir,
    chosen: "deepPurse",
    refusals: 0,
  } as const
  return { game: gameWith(screen, legacy), steps: 190, step() {} }
}

export const heapFilms = {
  "footed-purse": atHen,
  "heaps-lucky": fallen({ kind: "puddlewick", gold: 976 }),
  "heaps-hats": fallen({ kind: "lonesole", gold: 976, hats: 2 }),
  "heaps-feet": fallen({ kind: "puddlewick", gold: 976, share: 0.5 }),
  "heaps-lord": fallen({ kind: "tollcrab", gold: 612 }),
  /** It was close, and a blow with a name of its own ended it. */
  "heaps-close": () => {
    const scene = fallen({ kind: "tollcrab", gold: 612 })()
    const { screen } = scene.game
    if (screen.name !== "summary") return scene
    const { run } = screen
    enterBoss(run, "bellChamber")
    for (const foe of run.rooms[run.at].foes) foe.health *= 0.31
    run.felledBy = {
      type: "foe",
      kind: "tollcrab",
      isChampion: false,
      attack: "toll",
    }
    return scene
  },
  "heaps-hunter": fallen({ kind: "vespergilt", gold: 612 }),
  "heaps-boots": fallen({ kind: "biter", gold: 120, isFirst: true }),
  "heaps-only-boots": fallen({ kind: "biter", gold: 0, isFirst: true }),
  "heaps-none": fallen({ kind: "biter", gold: 0 }),
}
