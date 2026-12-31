import { enterRoom } from "@/src/sim/doors"
import type { FurnitureName } from "@/src/sim/furniture"
import type { Piece } from "@/src/sim/furniture/piece"
import type { SecretName } from "@/src/sim/secrets/names"
import { SECRET_NAMES } from "@/src/sim/secrets/names"
import { type Laid, partsOf, pieceIn } from "@/src/sim/secrets/secret"
import { PANES_EACH, type Panes } from "@/src/sim/secrets/window"
import type { Run } from "@/src/sim/state"
import { newRun } from "../play"

/** All panes but those of one kind, so that a castle has a secret of that. */
export const allBut = (kind: SecretName | null): Panes =>
  Object.fromEntries(
    SECRET_NAMES.map((name) => [name, name === kind ? 0 : PANES_EACH]),
  )

type Hidden = Readonly<{ run: Run; laid: Laid }>

/** A castle with a secret of this kind. */
export const castleWith = (kind: SecretName, from = 1): Hidden => {
  for (let seed = from; seed < from + 200; seed += 1) {
    const run = newRun({ seed, panes: allBut(kind) })
    const laid = run.secrets.laid.find((one) => one.kind === kind)
    if (laid) return { run, laid }
  }
  throw new Error(`No castle has a ${kind}`)
}

/** Takes the hero there, with nobody to fight, now or in a later wave. */
export const goTo = (run: Run, room: number) => {
  run.rooms[room].foes = []
  run.rooms[room].siege = null
  const [exit] = run.castle.rooms[room].exits
  enterRoom(run, room, exit.door)
}

/** Has the hero stand at a place of the room. */
export const standAt = ({ hero }: Run, x: number, y: number) =>
  Object.assign(hero, {
    x,
    y,
    wasX: x,
    wasY: y,
    vx: 0,
    vy: 0,
    isGrounded: true,
    move: "free",
  })

export const partOf = (run: Run, laid: Laid, which = 0): Piece =>
  partsOf(run, laid)[which]

export const keepsakeOf = (run: Run, laid: Laid): Piece => {
  const piece = pieceIn(run, laid.keptIn, laid.keepsake)
  if (!piece) throw new Error("It keeps nothing")
  return piece
}

export const told = (
  events: Run["events"],
  piece: FurnitureName,
  what: string,
) =>
  events.some(
    (event) =>
      event.type === "furniture" &&
      event.piece === piece &&
      event.what === what,
  )
