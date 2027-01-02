import type { RoomTemplate } from "./template"

/** Between the keys and the paper of a typewriter. Each key throws up its letter. */
export const writingMachine: RoomTemplate = {
  kind: "hall",
  name: "Dear Sir or Madam",
  tale: "It began a letter before the spell. It is still looking for the right word.",
  furniture: { 1: "typeKey" },
  picture: `
##############TTTT##############
#..............................#
#..............................#
#..............................#
#.........------------.........#
#..............................#
#..............................#
#..-----................-----..#
#..............................#
#......PPP..............u......#
#...--------......--------.....#
#..............................#
#..............................#
L---.................---.......R
L..............................R
L.o..1..1..1........1..1..1..o.R
##############----##############
##############BBBB##############
`,
}
