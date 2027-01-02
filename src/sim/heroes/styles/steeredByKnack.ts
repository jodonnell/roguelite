import type { Style } from "./style"

/** Its dash is a part of its knack, which says how it moves and when that is over. */
export const steeredByKnack: Style = {
  dash: { isSteered: true, step() {} },
}

/** The same, but it is pulled down as it goes. */
export const fallsByKnack: Style = {
  dash: { falls: true, isSteered: true, step() {} },
}
