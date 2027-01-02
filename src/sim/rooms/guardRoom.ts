import type { RoomTemplate } from "./template"

/**
 * All three kinds at once, the way they will be met from here on: on the floor, on a
 * height over it, and in the air.
 */
export const guardRoom: RoomTemplate = {
  kind: "first",
  name: "The Guard Room",
  tale: "The guards left their supper on the table. Something has come to finish it.",
  furniture: { 1: "doorman" },
  picture: `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.........................######
#.....................s...######
#.........................######
#..........Y..............######
L........-----....####.........R
L.................####.........R
L.............c...####.c...11..R
################################
################################
################################
`,
}
