import type { RoomTemplate } from "./template"

/**
 * A round dovecote with a ladder that turns. Somebody hid silver under its roof, and
 * the letters that roost there have been waiting for an answer.
 */
export const paperVault: RoomTemplate = {
  kind: "treasure",
  name: "The Dovecote of Letters",
  tale: "Letters that nobody answered fold themselves, and roost.",
  traps: [
    { kind: "letters", column: 1, row: 2, columns: 30, rows: 14, isDare: true },
  ],
  furniture: { 1: "turnpole", 2: "letterGoose" },
  picture: String.raw`
################################
##########//........\\##########
#########/............\#########
########/..............\########
#######/...........2....\#######
######/.*................\######
#####/-----...............\#####
#####......................#####
####/.....2..............2.\####
####........................####
####...................----.####
####----..................--####
####....2..............2....####
L..............................R
L..............................R
L..............1...............R
################################
################################
`,
}
