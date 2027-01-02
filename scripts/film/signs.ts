import { enterRoom } from "@/src/sim/doors"
import type { FurnitureName } from "@/src/sim/furniture"
import { CELL, cellAt } from "@/src/sim/grid"
import { heroes } from "@/src/sim/heroes"
import { hiddenRooms } from "@/src/sim/hidden/ways"
import { HIDDEN_NAMES, NEXT_DOOR } from "@/src/sim/hidden/names"
import { createLore } from "@/src/sim/hidden/lore"
import { stepRun } from "@/src/sim/run"
import { highKinds } from "@/src/sim/secrets/high/kinds"
import { HIGH_NAMES } from "@/src/sim/secrets/high/names"
import { LITTLE_IN } from "@/src/sim/secrets/little/names"
import { LOW_IN } from "@/src/sim/secrets/low/names"
import {
  ODDMENT_NAMES,
  type OddmentName,
  SECRET_NAMES,
  type SecretName,
} from "@/src/sim/secrets/names"
import { PANES_EACH } from "@/src/sim/secrets/window"
import type { Run } from "@/src/sim/state"
import { newRun } from "../../test/sim/play"
import { gameOf, type Scene } from "./stage"

/*
 * What tells of each secret, in each part of the castle that can have it, as one sees it
 * who has won the room: `npm run film sign- -- --every=120`. In another part its glass has
 * another wall behind it, and may be lost there.
 */

type Spot = Readonly<{ room: number; x: number; y: number }>
type Sign = (run: Run) => Spot | undefined

const PARTS = [0, 1, 2, 3, 4]
/** So far from it the hero stands, to one of its sides. */
const ASIDE = 3.5 * CELL

const ofPiece = (run: Run, room: number, id: number): Spot | undefined => {
  const piece = run.rooms[room].pieces.find((one) => one.id === id)
  return piece && { room, x: piece.x, y: piece.y }
}

const ofSecret =
  (kind: SecretName | OddmentName): Sign =>
  (run) => {
    const laid = run.secrets.laid.find((one) => one.kind === kind)
    return laid && ofPiece(run, laid.room, laid.parts[0])
  }

/** The other half of it, which tells of the first from another room. */
const ofTelling: Sign = (run) => {
  const sign = run.secrets.laid.find(
    ({ kind }) => kind === "tellingWindow",
  )?.sign
  return sign ? ofPiece(run, sign.room, sign.piece) : undefined
}

const ofKind =
  (kind: FurnitureName): Sign =>
  (run) => {
    for (const [room, { pieces }] of run.rooms.entries()) {
      const piece = pieces.find((one) => one.kind === kind)
      if (piece) return { room, x: piece.x, y: piece.y }
    }
    return undefined
  }

const castleIn = (seed: number, part: number, missed: string) =>
  newRun({
    seed,
    part,
    last: 4,
    stats: heroes.bellguard.stats,
    heir: { name: "Wren Inkthumb", hero: "bellguard", quirk: "storyteller" },
    panes: Object.fromEntries(
      SECRET_NAMES.map((name) => [name, name === missed ? 0 : PANES_EACH]),
    ),
    recipe: ODDMENT_NAMES.filter((name) => name !== missed),
    lore: {
      ...createLore(),
      seen: HIDDEN_NAMES.filter((name) => name !== missed),
    },
    left: {
      hasWon: false,
      last: {
        name: "Odo Inkthumb",
        felledBy: { type: "foe", kind: "candleback", isChampion: false },
      },
    },
  })

const signScene =
  (name: string, part: number, sign: Sign, isFight: boolean) => (): Scene => {
    for (let seed = 1; seed < 120; seed += 1) {
      const run = castleIn(seed, part, name)
      const spot = sign(run)
      if (!spot) continue
      const room = run.rooms[spot.room]
      const [exit] = run.castle.rooms[spot.room].exits
      if (!isFight) Object.assign(room, { foes: [], siege: null, color: 1 })
      enterRoom(run, spot.room, exit.door)
      // On its feet there, or the picture would be of where it falls to.
      const holds = (x: number) =>
        ["solid", "platform"].includes(
          cellAt(room.grid, Math.floor(x / CELL), Math.floor(spot.y / CELL)),
        )
      const isFree = (x: number) =>
        holds(x) &&
        [1, 2].every(
          (up) =>
            cellAt(
              room.grid,
              Math.floor(x / CELL),
              Math.floor((spot.y - 1) / CELL) + 1 - up,
            ) === "empty",
        )
      const x =
        [spot.x - ASIDE, spot.x + ASIDE, spot.x - CELL].find(isFree) ?? spot.x
      Object.assign(run.hero, { x, wasX: x, y: spot.y, wasY: spot.y })
      Object.assign(run.hero, { vx: 0, vy: 0 })
      run.hero.facing = x < spot.x ? 1 : -1
      return {
        game: gameOf(run),
        steps: 120,
        step: (buttons) => {
          if (!isFight) stepRun(run, buttons)
        },
      }
    }
    // Not every kind has a place in every part: then it is only the entrance.
    const run = castleIn(1, part, name)
    return { game: gameOf(run), steps: 1, step: () => undefined }
  }

const signs: readonly (readonly [string, Sign, readonly number[]])[] = [
  ...[...SECRET_NAMES, ...ODDMENT_NAMES].map(
    (name) => [name, ofSecret(name), PARTS] as const,
  ),
  ["tellingSign", ofTelling, PARTS],
  ...HIDDEN_NAMES.filter((name) => name !== NEXT_DOOR).map(
    (name) => [name, ofKind(hiddenRooms[name].way), PARTS] as const,
  ),
  ...HIGH_NAMES.map(
    (name) => [name, ofKind(name), [highKinds[name].part]] as const,
  ),
]

const LOW_SIGNS = {
  leak: "leak",
  supper: "supperHatch",
  soot: "sootShape",
  strayPage: "strayPage",
  catBooks: "catBooks",
  bookAhead: "bookAhead",
} as const

const lowSigns = PARTS.flatMap((part) =>
  (LOW_IN[part] ?? []).map(
    (name) => [name, ofKind(LOW_SIGNS[name]), [part]] as const,
  ),
)

const littleSigns = PARTS.flatMap((part) =>
  LITTLE_IN[part].map((name) => [name, ofKind(name), [part]] as const),
)

export const signFilms: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    [...signs, ...lowSigns, ...littleSigns].flatMap(([name, sign, where]) =>
      where.flatMap((part) => [
        [`sign-${name}-${part + 1}`, signScene(name, part, sign, false)],
        [`fought-${name}-${part + 1}`, signScene(name, part, sign, true)],
      ]),
    ),
  )
