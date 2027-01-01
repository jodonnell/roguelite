import type { RoomTemplate } from "./template"

/** Right behind the front hall, where the first ringer of all learns to run: a step to jump on, and boxes in the way. */
export const cloakroom: RoomTemplate = {
  kind: "first",
  name: "The Cloakroom",
  tale: "Five pegs for five coats. They left in such a hurry that all five are still here.",
  furniture: { 1: "hatStack" },
  picture: `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#......................#########
#......................#########
#......................#########
#......................#########
L...........o.o................R
L.........########.............R
L..@......########...o..11.....R
################################
################################
################################
`,
}
