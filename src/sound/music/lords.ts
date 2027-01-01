import type { FoeName } from "@/src/sim/foes"
import type { LordPiece } from "./index"

/**
 * Which piece each lord is fought to: one line for each. Whoever isn't here has the
 * piece "boss".
 */
const PIECES: Partial<Record<FoeName, LordPiece>> = {
  huffkin: "heels",
  treble: "heels",
  bridegone: "heels",
  butlerfly: "stairs",
  eiderdowager: "stairs",
  hundredwight: "oneNote",
  // What she reads out is said again, word for word, and comes nearer each time.
  notarantula: "heels",
  stenotaph: "oneNote",
  insomniarch: "oneNote",
  tallboyar: "stairs",
}

export const pieceOfLord = (lord: FoeName): LordPiece => PIECES[lord] ?? "boss"
