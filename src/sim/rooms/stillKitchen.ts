import type { RoomTemplate } from "./template"

/** The room behind a room: it is only ever found, so no castle is laid out with it. */
export const stillKitchen: RoomTemplate = {
  kind: "hidden",
  name: "The Room That Stayed Put",
  tale: "Everything else in this castle moves about. Somebody had to mind the soup.",
  furniture: { 1: "greatWindow" },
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
#..o.o....................$.o..#
#.------................------.#
#..............................#
#..............................#
L......---............---......R
L..............................R
L..o.o.........1..........o..o.R
################################
################################
`,
}
