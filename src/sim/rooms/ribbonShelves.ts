import type { RoomTemplate } from "./template"

/** A sewing table. A spool on it can be sent across the pins, and leaves its ribbon there. */
export const ribbonShelves: RoomTemplate = {
  kind: "hall",
  name: "The Pincushion",
  tale: "A tailor worked here, for somebody with a very large collar.",
  furniture: { 1: "spool", 2: "dinnerGong" },
  picture: String.raw`
#############TTTT###############
#..............................#
#..............................#
L...........o..y...............#
L..........--------...o........#
L...1...............------.....R
######\\.....q.................R
########\\...............f.2...R
###########...........##########
###########...........##########
###########...........##########
###########.---....---.........#
###########....................#
###########.o.......H........o.#
###########-------------...----#
###########....................#
###########....^^^.....----....#
#######################BBBB#####
`,
}
