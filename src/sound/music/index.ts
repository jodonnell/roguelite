import { ashes } from "./ashes"
import { below } from "./below"
import { breathing } from "./breathing"
import { daybreak } from "./daybreak"
import { duel } from "./duel"
import { pages } from "./pages"
import type { Piece } from "./piece"
import { treasure } from "./treasure"

/** All the music there is. */
export const pieces = {
  ashes,
  below,
  breathing,
  daybreak,
  duel,
  pages,
  treasure,
} satisfies Record<string, Piece>

export type PieceName = keyof typeof pieces
