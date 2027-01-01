import { isAtTrick } from "@/src/sim/champions/champion"
import { spillCake, spillGold } from "@/src/sim/loot"
import { isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { cauldron } from "./cauldron"
import { dangler } from "./dangler"
import { fuse } from "./fuse"
import type { FurnitureName } from "./index"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"
import { callToad } from "./toad"

/*
 * What hangs in the halls Below Stairs looks like an ornament, and is none: each of these
 * has an answer of its own to a blow. They are small secrets, so nothing tells of them.
 */

/** What answers in a fight does so again only after so many steps. */
export const ANSWERS_AFTER = 540
const WATCH_STOPS = 110
const HAM_HOLDS = 3
/** All of the pans have to be struck within so many steps. */
const DINNER_STEPS = 150
const DINNER_GOLD = 30

/** It has answered, is quiet for a while, and keeps in mind that it did. */
const ANSWERED = "answered"
const mayAnswer = ({ state, steps }: Piece) =>
  state !== ANSWERED || steps >= ANSWERS_AFTER

const pieceIn = (run: Run, kind: FurnitureName) =>
  run.rooms[run.at].pieces.find((piece) => piece.kind === kind)

/** Something that hangs there, with what a blow to it does besides. */
const answering = (
  answer: (piece: Piece, run: Run, isFirst: boolean) => void,
): FurnitureKind => ({
  ...dangler,
  struck(piece, run, direction, which) {
    const isFirst = piece.state !== ANSWERED
    dangler.struck?.(piece, run, direction, which)
    if (mayAnswer(piece)) answer(piece, run, isFirst)
  },
})

/** "Next, please." The toad serves whoever is waiting. */
export const deskBell = answering((piece, run) => {
  const toad = pieceIn(run, "toad")
  if (toad && callToad(toad, run)) setState(piece, ANSWERED)
})

/** The wedding is on after all: the fireworks go off, and there is cake. */
export const weddingBells = answering((piece, run, isFirst) => {
  const fireworks = pieceIn(run, "fuse")
  if (fireworks?.state !== "") return
  fuse.struck?.(fireworks, run, 1, 0)
  if (isFirst) spillCake(run, piece.x, piece.y)
  setState(piece, ANSWERED)
})

/** Time stands still for everybody but the hero. */
export const pocketWatch = answering((piece, run) => {
  const foes = run.rooms[run.at].foes.filter(
    (foe) => isInSight(foe, run) && !isAtTrick(foe) && !kindOf(foe.kind).isBoss,
  )
  if (foes.length === 0) return
  for (const foe of foes) foe.heldSteps = Math.max(foe.heldSteps, WATCH_STOPS)
  tell(run, piece, "stops")
  setState(piece, ANSWERED)
})

/** A blow at the last pan in time brings the soup. */
export const pan = answering((piece, run, isFirst) => {
  setState(piece, "rung")
  const pans = run.rooms[run.at].pieces.filter(({ kind }) => kind === "pan")
  const isCalled = pans.every(
    ({ state, steps }) => state === "rung" && steps <= DINNER_STEPS,
  )
  const pot = pieceIn(run, "cauldron")
  if (!isCalled || pot?.state !== "") return
  cauldron.struck?.(pot, run, run.hero.x < pot.x ? -1 : 1, 0)
  if (isFirst) spillGold(run, DINNER_GOLD, piece.x, piece.y)
  for (const one of pans) setState(one, ANSWERED)
})

/** Both aunts wanted it, and neither ever thought of eating it. */
export const ham: FurnitureKind = {
  ...dangler,
  boxes: (piece, run) =>
    piece.state === "gone" ? [] : (dangler.boxes?.(piece, run) ?? []),
  struck(piece, run, direction, which) {
    if (piece.state === "gone") return
    dangler.struck?.(piece, run, direction, which)
    piece.met.push(run.step)
    if (piece.met.length < HAM_HOLDS) return
    setState(piece, "gone")
    spillCake(run, piece.x, piece.y)
  },
}
