import { boss } from "./boss"
import { castle } from "./castle"
import { daybreak } from "./daybreak"
import { loft } from "./loft"
import { pages } from "./pages"
import type { Piece } from "./piece"
import { treasure } from "./treasure"

/** All the music there is. */
export const pieces = {
  boss,
  castle,
  daybreak,
  loft,
  pages,
  treasure,
} satisfies Record<string, Piece>

export type PieceName = keyof typeof pieces
