import type { RoomTemplate } from "./template"

/**
 * The castle has slept in that bed ever since it was small, or rather, it hasn't. Nobody
 * is under it. A lamp hangs from the slats, over a shoebox and three picture books.
 */
export const underTheBed: RoomTemplate = {
  kind: "hidden",
  name: "Under the Bed",
  tale: "“There is nobody under the bed,” they said each night. It was quite true.",
  furniture: { 1: "nobodysLamp" },
  picture: `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
L.....----............----.....R
L..............................R
L....@..........1.........N....R
################################
################################
`,
}
