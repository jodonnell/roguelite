import type { HeroName } from "@/src/sim/heroes"
import { heroes } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { CELL } from "@/src/sim/grid"
import { placeLucky } from "@/src/sim/lucky/stepLucky"
import { luckWith, luckyOf, ordinary } from "../../test/sim/lucky/chases"
import { newRun } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
import { PRESSED } from "./luckyOneKeys"
import { alone, inRoom, type Scene } from "./scenes"

/** Out and back again through a hall that is won, with a jump in between. */
const quick = (hero: HeroName) => () =>
  inRoom({
    room: "bellChamber",
    floor: 15,
    hero,
    column: 4,
    steps: 200,
    stage(run) {
      alone(run)
      run.heir = { ...run.heir, quirk: "storyteller" }
      run.rooms[run.at].color = 1
    },
    press: (at) => ({
      right: at > 5 && at < 110,
      jump: at > 75 && at < 90,
      left: at > 125,
    }),
  })

const KEYS = ["left", "right", "up", "down", "jump", "attack", "dash", "spell"]

const pressedAt = PRESSED.trim()
  .split(/\s+/)
  .flatMap((part) => {
    const [bits, count] = part.split(":")
    const number = Number.parseInt(bits, 36)
    const held = Object.fromEntries(
      KEYS.map((key, i) => [key, ((number >> (7 - i)) & 1) === 1]),
    )
    return Array.from({ length: Number(count) }, () => held as Input)
  })

/** The run in which a bot has pressed all that. */
const chaseRun = (): Run =>
  newRun({
    seed: 7,
    gone: 2,
    heir: { name: "Bram", hero: "miller", quirk: "springHeels" },
    stats: heroes.miller.stats,
    luck: luckWith("gavelkind"),
  })

/** A part of a chase from the first gasp to the hat, as a bot has played it. */
const chase =
  (from: number, steps: number): (() => Scene) =>
  () => {
    const run = chaseRun()
    const none = { ...pressedAt[0] }
    for (const key of KEYS) Object.assign(none, { [key]: false })
    for (let at = 0; at < from; at += 1) stepRun(run, pressedAt[at] ?? none)
    const begins = run.step
    let isSet = false
    return {
      game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
      steps,
      step(_buttons, at) {
        if (isSet) return stepRun(run, pressedAt[from + at] ?? none)
        // The camera takes one step to be set up, and that one doesn't count.
        isSet = true
        run.step = begins
      },
    }
  }

const EACH = 20

/** Each kind for a moment, to see how a hat sits on it. */
const inHats = (): Scene => {
  const names = Object.keys(heroes) as HeroName[]
  const scene = inRoom({
    column: 8,
    steps: EACH * ordinary.length,
    stage(run) {
      alone(run)
      run.hero.safeSteps = 1e9
      run.rooms[run.at].color = 1
    },
  })
  return {
    ...scene,
    step(buttons, at) {
      const { screen } = scene.game
      if (screen.name !== "run") return
      const { run } = screen
      if (at % EACH === 0) {
        const i = at / EACH
        const hats = [0, 1].map((n) => ({
          hero: names[(i + n * 4) % names.length],
          name: "Ada",
        }))
        alone(run)
        placeLucky(run, luckWith(ordinary[i], { hats }))
        const lucky = luckyOf(run)
        const { foe } = lucky
        const x = run.hero.x + 4 * CELL
        const { y } = run.hero
        Object.assign(foe, { id: 5000 + i, x, wasX: x, y, wasY: y })
        Object.assign(lucky, { room: run.at, mood: "pants", steps: 0 })
        run.rooms[run.at].foes = [foe]
      }
      scene.step(buttons, at)
    },
  }
}

export const luckyFilms = {
  "lucky-hats": inHats,
  "lucky-rumor": chase(0, 200),
  "lucky-meets": chase(430, 480),
  "lucky-runs": chase(910, 760),
  "lucky-fights": chase(1660, 940),
  "haste-grandmother": quick("grandmother"),
  "haste-bellguard": quick("bellguard"),
  "haste-warhorse": quick("warhorse"),
}
