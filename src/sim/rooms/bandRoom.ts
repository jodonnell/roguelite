import type { RoomTemplate } from "./template"

/**
 * A drum that throws a hero up to the way out, and the map of the castle. The two foes
 * that one knows by now are here together: one comes near while the other spits.
 */
export const bandRoom: RoomTemplate = {
  kind: "first",
  name: "The Band Room",
  tale: "The band ran away. The drum was too fat for the door.",
  furniture: { 1: "drum", 2: "wallMap" },
  picture: `
##############TTTT##############
#..............................#
#..............................#
#..............................#
#..............................#
#..............................R
#..............................R
#........................o.o...R
#........................#######
#........................#######
#........................#######
#........................#######
L........................#######
L........................#######
L.....s.......22.....1.c.#######
################################
################################
################################
`,
}
