import { statsOf } from "@/src/sim/heirs"
import type { HeroName } from "@/src/sim/heroes"
import type { FurnitureName } from "@/src/sim/furniture"
import { SPINE } from "@/src/sim/furniture/catBooks"
import type { Piece } from "@/src/sim/furniture/piece"
import { SOOT } from "@/src/sim/furniture/sootShape"
import type { Input } from "@/src/sim/input"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/*
 * The secrets of the two lowest parts, in castles as they are built, and played by the
 * keys alone. Only the foes were sent away.
 */

const SEEDS = 80
type Keys = Partial<Input>
type Play = (run: Run, at: number, piece: Piece) => Keys

const pieceOf = (run: Run, kind: FurnitureName, room = run.at) =>
  run.rooms[room].pieces.find((piece) => piece.kind === kind)

const castleWith = (
  kind: FurnitureName,
  part: number,
  hero: HeroName,
  isIt: (piece: Piece) => boolean,
) => {
  for (let random = 1; random < SEEDS; random += 1) {
    const heir = { name: "Wren", hero, quirk: "goodNapper" } as const
    const stats = statsOf(heir, {})
    const run = startRun({ random, heir, stats, color: 0, part })
    const room = run.rooms.findIndex(({ pieces }) =>
      pieces.some((piece) => piece.kind === kind && isIt(piece)),
    )
    if (room >= 0) return { run, room }
  }
  throw new Error(`No castle has a ${kind}`)
}

const to = ({ hero }: Run, x: number, near = 12): Keys =>
  Math.abs(hero.x - x) < near ? {} : { right: hero.x < x, left: hero.x > x }

const scene =
  (
    kind: FurnitureName,
    part: number,
    hero: HeroName,
    away: number,
    steps: number,
    press: Play,
    isIt: (piece: Piece) => boolean = () => true,
  ) =>
  (): Scene => {
    const { run, room } = castleWith(kind, part, hero, isIt)
    for (const one of run.rooms) {
      one.foes = []
      one.siege = null
      one.traps = []
    }
    run.at = room
    run.rooms[room].isVisited = true
    const piece = pieceOf(run, kind)
    if (!piece) throw new Error(`There is no ${kind}`)
    const x = piece.x + away
    Object.assign(run.hero, { x, wasX: x, y: piece.y, wasY: piece.y, vy: 0 })
    Object.assign(run.hero, { isGrounded: true, facing: away < 0 ? 1 : -1 })
    return {
      game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
      steps,
      step: (buttons, at) =>
        stepRun(run, {
          ...buttons,
          ...press(run, at, pieceOf(run, kind) ?? piece),
        }),
    }
  }

const every = (at: number, steps: number) => at % steps < 3

export const lowSecretScenes: Readonly<Record<string, () => Scene>> = {
  "low-leak": scene("leak", 0, "miller", 0, 900, (run, at, piece) => {
    const pail = pieceOf(run, "pail")
    if (!pail || at < 100) return {}
    const way = Math.sign(piece.x - pail.x)
    if (pail.state === "under") return to(run, piece.x - 150)
    if (pail.vx !== 0) return {}
    const walks = to(run, pail.x - way * 64, 16)
    if (walks.left || walks.right) return walks
    if (run.hero.facing !== way) return { left: way < 0, right: way > 0 }
    return { attack: every(at, 40) }
  }),
  "low-supper": scene(
    "supperHatch",
    0,
    "grandmother",
    330,
    260,
    (run, at, piece) => {
      if (at < 40) return {}
      const walks = to(run, piece.x + 74)
      if (walks.left || walks.right) return walks
      return piece.state === "away" ? { attack: every(at, 40) } : {}
    },
    ({ state }) => state === "here",
  ),
  "low-supper-held": scene(
    "supperHatch",
    0,
    "grandmother",
    330,
    260,
    (run, at, piece) => {
      const mate = pieceOf(run, "supperHatch", piece.vx)
      if (mate && at === 0) mate.state = "cut"
      return at < 40 ? {} : to(run, piece.x + 40)
    },
    ({ state }) => state === "here",
  ),
  "low-soot": scene("sootShape", 0, "bellguard", 0, 330, (run, at, piece) => {
    if (at < 20) return { right: piece.vx < 0, left: piece.vx > 0 }
    if (at < 90) return to(run, piece.x + piece.vx * 270)
    if (at < 260) return to(run, piece.x + piece.vx * SOOT.fits, 8)
    return {}
  }),
  "low-page": scene(
    "strayPage",
    1,
    "foxglove",
    -300,
    260,
    (run, at, piece) =>
      at < 40 || piece.state !== "rests" ? {} : to(run, piece.x),
    ({ state }) => state === "rests",
  ),
  "low-book-mended": scene(
    "tornBook",
    1,
    "foxglove",
    -150,
    260,
    (run, at, book) => {
      const page = pieceOf(run, "strayPage")
      if (page && at === 1) {
        page.state = "flies"
        page.x = page.wasX = book.x - 500
        page.y = page.wasY = book.y - 300
        page.steps = 0
      }
      return {}
    },
  ),
  "low-cat": scene("catBooks", 1, "magpie", -210, 620, (run, at, piece) => {
    if (piece.state === "wakes" || piece.state === "gone")
      return to(run, piece.x + 330)
    if (at < 60) return {}
    // The first that isn't in its turn behind the others goes to the end.
    const { met } = piece
    const next = [0, 1, 2, 3].find((book, i) => {
      const before = met.indexOf(book - 1)
      return i > 0 && met.indexOf(book) < before
    })
    if (next === undefined) return {}
    const x = piece.x + (met.indexOf(next) - 1.5) * SPINE - 34
    const walks = to(run, x, 14)
    if (walks.left || walks.right) return walks
    if (run.hero.facing < 0) return { right: true }
    return { attack: every(at, 60) }
  }),
  "low-ahead": scene(
    "bookAhead",
    1,
    "beekeeper",
    -150,
    620,
    (run, at, piece) => {
      if (at < 30) return {}
      if (at < 100) return to(run, piece.x)
      if (at < 180) return { jump: at > 110 && at < 120 }
      if (piece.state !== "reads") return {}
      if (piece.length === 0)
        return at % 30 < 2
          ? { left: run.hero.facing > 0, right: run.hero.facing < 0 }
          : {}
      if (piece.length === 1) return { jump: at % 70 < 6 }
      return { attack: every(at, 60) }
    },
  ),
}
