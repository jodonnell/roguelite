import type { RoomTemplate } from "./template"

/**
 * Between the keys and the paper of a typewriter, and the one long line that it is at.
 * Each key throws up its letter, into whoever stands on that.
 */
export const writingMachine: RoomTemplate = {
  kind: "hall",
  name: "Dear Sir or Madam",
  tale: "It began a letter before the spell. It is still looking for the right word.",
  furniture: { 1: "typeKey" },
  picture: String.raw`
##############TTTT##############
#..............................#
#..............................#
#..............................#
#.........------------.........#
#........................u.....#
#...........................o..#
#.......................------.#
#..............................#
#........PPP...................#
#....----------------------....#
#..............................#
#..............................#
L---........................---R
L..............................R
L.o..1..1..1........1..1..1..o.R
##############----##############
##############BBBB##############
`,
}
