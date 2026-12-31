import type { RoomTemplate } from "./template"

/**
 * Where the dumbwaiter lets out whoever has squeezed into it, at the foot of a ramp
 * for trays.
 */
export const dumbwaiter: RoomTemplate = {
  kind: "start",
  name: "The Dumbwaiter",
  tale: "It says nothing. It has carried the same soup up and down since the spell.",
  picture: String.raw`
####################TTTT########
####...........................#
####...........................#
####...........................#
#................----------....#
#..............................#
#..............................#
#.......---------..............#
#..............................#
#..............................#
#.-----...............-----....#
#..............................#
#..............................#
L......-----............../#####
L......................../######
L.o.o.........@.....o.../#######
################----############
################BBBB############
`,
}
