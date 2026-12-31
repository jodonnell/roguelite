import { daybreak } from "./daybreak"
import { duel } from "./duel"
import { escapement } from "./escapement"
import { pages } from "./pages"
import { panes } from "./panes"
import type { Piece } from "./piece"
import { treasure } from "./treasure"
import { undercroft } from "./undercroft"

/** All the music there is. */
export const pieces = {
  daybreak,
  duel,
  escapement,
  pages,
  panes,
  treasure,
  undercroft,
} satisfies Record<string, Piece>

export type PieceName = keyof typeof pieces
