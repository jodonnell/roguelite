import { cosOf, sinOf } from "@/src/sim/angles"
import { boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** So many bones, from the one that holds it to the fluke. */
export const BONES = 9
export const BONE_LONG = 1.1 * CELL
/** How far it hangs down once it is cut. */
const DOWN = 0.52
const CREAK_STEPS = 24
const FOE_DAMAGE = 40
const HERO_DAMAGE = 10

/** The top of each bone, along a tail that droops more to its end. */
export const boneAt = ({ x, y }: Piece, bone: number, turn: number) => {
  let at = { x, y, turn: 0 }
  for (let i = 0; i <= bone; i += 1) {
    const bent = turn * Math.min(1, 0.55 + i * 0.09)
    at = {
      x: at.x + cosOf(bent) * BONE_LONG,
      y: at.y + sinOf(bent) * BONE_LONG,
      turn: bent,
    }
  }
  return at
}

const ropeAt = (piece: Piece) => boneAt(piece, BONES - 2, piece.turn)

/**
 * The tail of a whale's skeleton, held up by a rope near its end. When that is cut it
 * comes down, and lies as a stair of bones from the floor up to the spine.
 */
export const whaleTail: FurnitureKind = {
  ledges: (piece) =>
    Array.from({ length: BONES }, (_, bone) => {
      const { x, y } = boneAt(piece, bone, piece.turn)
      return { left: x - BONE_LONG, right: x, y }
    }),
  boxes(piece) {
    if (piece.state !== "") return []
    const { x, y } = ropeAt(piece)
    return [{ left: x - 26, right: x + 26, top: y - 4 * CELL, bottom: y - 10 }]
  },
  struck(piece, run) {
    setState(piece, "creaks")
    tell(run, piece, "cut", ropeAt(piece))
  },
  step(piece, run) {
    if (piece.state === "creaks" && piece.steps >= CREAK_STEPS) {
      setState(piece, "falls")
    }
    if (piece.state !== "falls") return
    piece.spin += 0.0016
    piece.turn += piece.spin
    const tip = boneAt(piece, BONES - 1, piece.turn)
    const under = {
      left: tip.x - 4 * BONE_LONG,
      right: tip.x,
      top: tip.y,
      bottom: tip.y + CELL,
    }
    for (const foe of run.rooms[run.at].foes) {
      if (foe.stunSteps > 0 || !overlaps(under, boxOf(foe))) continue
      hurtFoe(run, foe, FOE_DAMAGE, foe.x < tip.x ? -1 : 1)
    }
    if (run.hero.y > tip.y + CELL / 2 && overlaps(under, boxOf(run.hero))) {
      hurtHero(run, HERO_DAMAGE, tip.x - BONE_LONG, { piece: piece.kind })
    }
    if (piece.turn < DOWN) return
    piece.turn = DOWN
    piece.spin = 0
    setState(piece, "lies")
    tell(run, piece, "crash", boneAt(piece, BONES - 1, DOWN))
  },
}
