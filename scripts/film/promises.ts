import { enterRoom } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import type { Heir } from "@/src/sim/heirs"
import { type Ancestor, createLegacy } from "@/src/sim/legacy"
import type { FoeName } from "@/src/sim/foes"
import type { Vow } from "@/src/sim/promises/vow"
import type { Hat } from "@/src/sim/lucky/luck"
import type { Input } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { luckWith } from "../../test/sim/lucky/chases"
import { newRun } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"
import { gameOf } from "./stage"

/* What is promised: the hat where it lies, who has it on, and the hooks at home. */

const WREN: Hat = { name: "Wren Longfellow", hero: "beekeeper" }
const OF = { of: WREN, part: 0, isLast: true, pays: 90 }
const heirWith = (vow: Vow): Heir => ({
  name: "Maud Lark",
  hero: "bellguard",
  quirk: "storyteller",
  vow,
})
const LUCK = luckWith("biter", { hats: [WREN], gold: 120 })

const runWith = (vow: Vow, seed: number): Run =>
  newRun({ heir: heirWith(vow), seed, last: 4, gone: 4, luck: LUCK })

const scene = (
  run: Run,
  steps: number,
  press: (at: number, run: Run) => Partial<Input>,
  skips = 0,
): Scene => ({
  game: gameOf(run),
  steps,
  skips,
  step(buttons, at) {
    run.hero.safeSteps = 1e9
    stepRun(run, { ...buttons, ...press(at, run) })
  },
})

/** Walks up to the hat, and has it. */
const fetched =
  (seed: number, steps = 420) =>
  (): Scene => {
    const run = runWith({ kind: "hat", ...OF }, seed)
    const place = run.vow?.place
    if (!place) throw new Error("There is no hat")
    enterRoom(run, place.room, 0)
    const room = run.rooms[place.room]
    room.foes = []
    const x = place.x - 2.5 * CELL
    Object.assign(run.hero, { x, wasX: x, y: place.y, wasY: place.y })
    return scene(
      run,
      steps,
      (at) => ({
        right: (at > 90 && at < 160) || (at > 320 && at < 350),
        left: at > 270 && at < 310,
        jump: at > 325 && at < 340,
      }),
      20,
    )
  }

/** Stands before the one that has the hat on, and beats it. */
const beaten =
  (foe: FoeName, seed: number, steps = 420) =>
  (): Scene => {
    const run = runWith({ kind: "score", foe, ...OF }, seed)
    const at = run.vow?.foe
    if (!at) throw new Error("Nobody has the hat on")
    enterRoom(run, at.room, 0)
    const room = run.rooms[at.room]
    room.foes = room.foes.filter(({ hat }) => hat)
    const [one] = room.foes
    const x = one.x - 4.5 * CELL
    Object.assign(run.hero, { x, wasX: x, y: one.y, wasY: one.y })
    run.stats = { ...run.stats, damage: run.stats.damage * 2 }
    return scene(run, steps, (step, { hero }) => {
      const far = one.x - hero.x
      const isNear = Math.abs(far) < 130
      return {
        right: step > 50 && far > 0 && !isNear,
        left: step > 50 && far < 0 && !isNear,
        attack: step > 50 && isNear && step % 24 < 3,
      }
    })
  }

const gone = (name: string, hero: Hat["hero"], more = {}): Ancestor => ({
  name,
  hero,
  quirk: "storyteller",
  gold: 20,
  rooms: 7,
  hasWon: false,
  ...more,
})

/** The front hall, with what is out there and what was fetched. */
const hooks = (): Scene => {
  const run = runWith({ kind: "hat", ...OF }, 4)
  const family = [
    gone("Ada Pepperpot", "bellguard"),
    gone("Otto Finch", "foxglove", { hats: ["Ada Pepperpot"] }),
    gone("Ines Larder", "angler"),
    gone("Bram Tully", "miller", { hats: ["Otto Finch"] }),
    gone(WREN.name, WREN.hero),
    gone("Pim Candle", "magpie", { cameHome: true, hats: ["Bram Tully"] }),
  ]
  const game = gameWith(
    { name: "run", run, isPaused: false, bought: [] },
    { ...createLegacy(3), family, gold: 320, beaten: { bellChamber: 1 } },
  )
  return {
    ...scene(run, 200, (at) => ({ right: at > 110 })),
    game,
    isFirst: true,
  }
}

export const promiseFilms = {
  vowHat: fetched(1),
  vowHatAgain: fetched(3, 160),
  vowFoe: beaten("biter", 2),
  vowHooks: hooks,
}
