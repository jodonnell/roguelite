import type { Game, Screen } from "@/src/session/game"
import type { FoeName } from "@/src/sim/foes"
import type { HeroName } from "@/src/sim/heroes"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { createLegacy, endRun } from "@/src/sim/legacy"
import type { LordName } from "@/src/sim/revenge/attacks"
import type { Remembered } from "@/src/sim/revenge/memory"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { atBoss } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/*
 * A lord that has felled Oda, and the next of the family, who comes into its hall.
 */

type Press = (run: Run, lord: FoeName) => Partial<Input>
const lordOf = ({ rooms, at }: Run, lord: FoeName) =>
  rooms[at].foes.find(({ kind }) => kind === lord)

/** Away from it, along the side where there is more room. */
const runsOff: Press = (run, lord) => {
  const foe = lordOf(run, lord)
  if (foe?.mood !== "windup" && foe?.mood !== "strike") return {}
  return run.hero.x > 960 ? { left: true } : { right: true }
}
/** Up, just before it comes. */
const jumps: Press = (run, lord) => {
  const foe = lordOf(run, lord)
  return { jump: foe?.mood === "strike" && foe.moodSteps < 26 }
}
const stands: Press = () => ({})

const HALLS: Partial<Record<LordName, RoomName>> = {
  tollcrab: "bellChamber",
  huffkin: "organLoft",
  treble: "organLoft",
  insomniarch: "wakingRoom",
  eiderdowager: "dryingLoft",
  hundredwight: "weighHouse",
  bridegone: "longRoofs",
  butlerfly: "longTable",
  stenotaph: "recordHall",
  notarantula: "lastWill",
}

type Take = Readonly<{
  by: LordName
  attack: string
  press?: Press
  hero?: HeroName
  steps?: number
  /** It gets through to the hero again. */
  isHit?: boolean
}>

const ofOda = (by: LordName, attack: string): Remembered => ({
  [by === "treble" ? "huffkin" : by]: {
    name: "Oda Featherstone",
    hero: "grandmother",
    by,
    attack,
  },
})

const comesIn = (
  by: LordName,
  remembered: Remembered,
  hero: HeroName = "miller",
  name = "Bertram Crumb",
) => {
  const heir = { name, hero, quirk: "storyteller" } as const
  const run = atBoss(HALLS[by] ?? "bellChamber", { seed: 5, heir })
  run.remembered = remembered
  return run
}

const meets = ({
  by,
  attack,
  press = stands,
  hero,
  steps = 420,
  isHit = false,
}: Take): Scene => {
  const run = comesIn(by, ofOda(by, attack), hero)
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps,
    step(buttons) {
      // Whoever makes this film can't play very well.
      if (!isHit && run.revenge?.state === "comes") run.hero.safeSteps = 2
      stepRun(run, { ...buttons, ...press(run, by) })
    },
  }
}

const PAGE_STEPS = 250

/** All of it: Oda falls, the page says by what, and the next one comes in. */
const whole = (by: LordName, attack: string, press: Press): Scene => {
  const first = comesIn(by, {}, "grandmother", "Oda Featherstone")
  first.hero.health = 1
  for (let i = 0; i < 2000; i += 1) {
    const foe = lordOf(first, by)
    if (foe?.mood === "windup" && foe.attack === attack) break
    first.hero.safeSteps = 2
    stepRun(first, NO_INPUT)
  }
  const legacy = createLegacy(5)
  const game = gameWith(
    { name: "run", run: first, isPaused: false, bought: [] },
    legacy,
  )
  const show = (screen: Screen) => Object.assign(game as Game, { screen })
  let next: Run | null = null
  let since = 0
  return {
    game,
    steps: 980,
    step(buttons) {
      since += 1
      if (!first.ending) {
        since = 0
        stepRun(first, buttons)
      } else if (since < 130) stepRun(first, buttons)
      else if (since === 130) {
        endRun(legacy, first)
        show({ name: "summary", run: first, hasLight: true, opened: [] })
      } else if (since === 130 + PAGE_STEPS) {
        next = comesIn(by, legacy.remembered)
        show({ name: "run", run: next, isPaused: false, bought: [] })
      } else if (next) {
        if (next.revenge?.state === "comes") next.hero.safeSteps = 2
        stepRun(next, { ...buttons, ...press(next, by) })
      }
    },
  }
}

export const revengeFilms = {
  "revenge-whole": () => whole("eiderdowager", "tuck", runsOff),
  "revenge-crab": () => meets({ by: "tollcrab", attack: "toll", press: jumps }),
  "revenge-late": () =>
    meets({ by: "tollcrab", attack: "pull", press: jumps, hero: "magpie" }),
  "revenge-him": () => meets({ by: "huffkin", attack: "barge", press: jumps }),
  "revenge-her": () => meets({ by: "treble", attack: "scale", hero: "angler" }),
  "revenge-moon": () =>
    meets({ by: "hundredwight", attack: "heave", press: jumps }),
  "revenge-stone": () =>
    meets({ by: "stenotaph", attack: "cross", press: runsOff }),
  "revenge-again": () =>
    meets({ by: "eiderdowager", attack: "tuck", isHit: true }),
} satisfies Record<string, () => Scene>
