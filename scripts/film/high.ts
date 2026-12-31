import { type Buttons } from "@/src/session/buttons"
import { enterRoom } from "@/src/sim/doors"
import { starAt } from "@/src/sim/furniture/fallingStar"
import { HAT_FAR } from "@/src/sim/furniture/farRoof"
import { STOP } from "@/src/sim/furniture/fullStop"
import { THREAD_END } from "@/src/sim/furniture/looseThread"
import type { Piece } from "@/src/sim/furniture/piece"
import { LOOP_ASIDE, SIGNED } from "@/src/sim/furniture/signHere"
import { dripOf } from "@/src/sim/furniture/thirstyPot"
import { CELL } from "@/src/sim/grid"
import type { HeroName } from "@/src/sim/heroes"
import { heroes } from "@/src/sim/heroes"
import { createLore } from "@/src/sim/hidden/lore"
import type { Input } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import { highKinds } from "@/src/sim/secrets/high/kinds"
import { type HighLore, NO_HIGH_LORE } from "@/src/sim/secrets/high/lore"
import type { HighName } from "@/src/sim/secrets/high/names"
import { put } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { newRun } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/** What is pressed: `at` counts the steps, and `goTo` tells whether it is there. */
type Pilot = (
  at: number,
  run: Run,
  piece: Piece,
  goTo: (x: number) => Partial<Input> | null,
) => Partial<Input>

/** Does one after the other, each for so many steps, or until it is there. */
const inTurn = (
  ...acts: readonly ((piece: Piece) => number | Partial<Input>)[]
): Pilot => {
  let now = 0
  let since = 0
  return (_at, _run, piece, goTo) => {
    const act = acts[now]?.(piece)
    if (act === undefined) return {}
    since += 1
    const keys = typeof act === "number" ? goTo(act) : act
    const isOver = typeof act === "number" ? !keys : since > 34
    if (isOver) {
      now += 1
      since = 0
    }
    // A press is short, and a jump is held.
    if (typeof act !== "number" && act.attack && since > 3) return {}
    if (typeof act !== "number" && act.jump && since > 22) return {}
    return keys ?? {}
  }
}

const pilots: Record<HighName, () => Pilot> = {
  looseThread: () =>
    inTurn(
      () => ({}),
      (piece) => piece.x + piece.vx * THREAD_END,
      () => ({}),
      (piece) => piece.x + piece.vx * (THREAD_END + 9 * CELL),
    ),
  thirstyPot: () => (at, run, piece, goTo) => {
    if (piece.state === "slides" || at < 60) return {}
    if (Math.abs(piece.x - dripOf(piece)) < 40 || piece.state !== "") return {}
    const off = (piece.x - run.hero.x) * piece.vx
    if (off < 50 || off > 100) return goTo(piece.x - piece.vx * 78) ?? {}
    if (run.hero.facing !== piece.vx)
      return piece.vx > 0 ? { right: true } : { left: true }
    return { attack: at % 24 < 3 }
  },
  fallingStar: () => (_at, run, piece, goTo) => {
    if (piece.state === "caught") return {}
    const x = piece.x + piece.vx * 20
    const keys = goTo(x)
    if (keys && run.hero.isGrounded) return keys
    const next = starAt(piece, piece.steps + 13)
    return {
      jump:
        piece.steps > 230
          ? false
          : piece.steps > 70 && (next.x - x) * piece.vx > -30,
    }
  },
  farRoof: () =>
    inTurn(
      () => ({}),
      (piece) => piece.x + piece.vx * 90,
      () => ({ jump: true }),
      (piece) => piece.x - piece.vx * HAT_FAR,
      () => ({}),
      () => ({ jump: true }),
    ),
  signHere: () =>
    inTurn(
      (piece) => piece.x - SIGNED + 8,
      () => ({}),
      (piece) => piece.x - LOOP_ASIDE - 70,
      () => ({ jump: true, right: true }),
      (piece) => piece.x,
      (piece) => piece.x + LOOP_ASIDE - 70,
      () => ({ jump: true, right: true }),
      (piece) => piece.x + SIGNED + 20,
    ),
  fullStop: () =>
    inTurn(
      () => ({}),
      (piece) => piece.homeX + STOP.aside - 66,
      () => ({ attack: true }),
      (piece) => piece.homeX + STOP.aside + 40,
    ),
}

const highScene =
  (
    name: HighName,
    steps: number,
    {
      hero = "bellguard" as HeroName,
      high = {} as Partial<HighLore>,
      from = 1,
      does = true,
    } = {},
  ) =>
  (): Scene => {
    for (let seed = from; seed < from + 100; seed += 1) {
      const run = newRun({
        seed,
        part: highKinds[name].part,
        last: 4,
        stats: heroes[hero].stats,
        heir: { name: "Wren Inkthumb", hero, quirk: "storyteller" },
        lore: { ...createLore(), high: { ...NO_HIGH_LORE, ...high } },
        left: {
          hasWon: false,
          last: {
            name: "Odo Inkthumb",
            felledBy: { type: "foe", kind: "candleback", isChampion: false },
          },
        },
      })
      const at = run.rooms.findIndex(({ pieces }) =>
        pieces.some(({ kind }) => kind === name),
      )
      const room = run.rooms[at]
      const piece = room?.pieces.find(({ kind }) => kind === name)
      if (!piece) continue
      Object.assign(room, { foes: [], siege: null, color: 1 })
      const [exit] = run.castle.rooms[at].exits
      enterRoom(run, at, exit.door)
      const x = piece.homeX - 170
      Object.assign(run.hero, { x, wasX: x, y: piece.homeY, wasY: piece.homeY })
      Object.assign(run.hero, { vx: 0, vy: 0, isGrounded: true, facing: 1 })
      const pilot = pilots[name]()
      const goTo = (to: number): Partial<Input> | null => {
        const away = to - run.hero.x
        const stops = Math.abs(run.hero.vx) * 3
        if (Math.abs(away) < 12 + stops)
          return Math.abs(run.hero.vx) > 0.5 ? {} : null
        return away > 0 ? { right: true } : { left: true }
      }
      return {
        game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
        steps,
        step(buttons: Buttons, step) {
          const keys = does ? pilot(step, run, piece, goTo) : {}
          stepRun(run, { ...buttons, ...keys })
        },
      }
    }
    throw new Error(`No castle has a ${name}`)
  }

/** What a caught star does in the next room: it falls on the strongest foe. */
const wishScene = (): Scene => {
  const part = highKinds.fallingStar.part
  const run = newRun({ seed: 3, part, last: 4, stats: heroes.magpie.stats })
  const at = run.rooms.findIndex(
    ({ foes }, room) => foes.length > 2 && room !== run.castle.boss,
  )
  const [exit] = run.castle.rooms[at].exits
  enterRoom(run, at, exit.door)
  const { foes } = run.rooms[at]
  const [strongest] = foes.toSorted((a, b) => b.health - a.health)
  const x = strongest.x - 5 * CELL
  Object.assign(run.hero, { x, wasX: x, y: strongest.y, wasY: strongest.y })
  put({ run }, at, "wishStar", { x: 2 * CELL, y: 2 * CELL })
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    steps: 150,
    step: (buttons: Buttons) => stepRun(run, buttons),
  }
}

/** The secrets high up, each as it is answered. */
export const highFilms: Readonly<Record<string, () => Scene>> = {
  "high-thread": highScene("looseThread", 330),
  "high-pot": highScene("thirstyPot", 460, { hero: "foxglove" }),
  "high-pot-tree": highScene("thirstyPot", 460, {
    high: { grown: 3, waterers: ["Odo Inkthumb"] },
    from: 5,
  }),
  "high-pot-bush": highScene("thirstyPot", 460, {
    high: { grown: 1, waterers: ["Odo Inkthumb"] },
    from: 9,
  }),
  "high-star": highScene("fallingStar", 280, { hero: "magpie" }),
  "high-wish": wishScene,
  "high-roof": highScene("farRoof", 330),
  "high-sign": highScene("signHere", 380, { hero: "foxglove" }),
  "high-stop": highScene("fullStop", 420),
}
