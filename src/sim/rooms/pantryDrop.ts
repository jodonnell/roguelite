import type { RoomTemplate } from "./template"

/**
 * Shelves to drop through, and a lid of wax that only a plunge breaks. The first
 * Sloshpot dozes right under the upper shelf, where a plunge gets it too.
 */
export const pantryDrop: RoomTemplate = {
  kind: "first",
  name: "The Pantry Drop",
  tale: "The last cook took the stairs with her. She had paid for them herself.",
  furniture: { 1: "waxLid" },
  sleeps: "lightly",
  picture: `
################################
#..............................#
L..............................#
L..............................#
L..............................#
#######----------------------###
#..............................#
#..............................#
#..............................#
#..............................#
#..o.o.......1111......s.$..o..#
#############....###############
#############....###############
#..............................#
#..............................#
#..............................#
##############----##############
##############BBBB##############
`,
}
