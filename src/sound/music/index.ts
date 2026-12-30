import { boss } from "./boss"
import { castle } from "./castle"
import { pages } from "./pages"
import type { Piece } from "./piece"

/** All the music there is. */
export const pieces = { boss, castle, pages } satisfies Record<string, Piece>

export type PieceName = keyof typeof pieces
