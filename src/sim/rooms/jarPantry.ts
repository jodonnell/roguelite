import type { RoomTemplate } from "./template"

/** A pantry under a staircase. What would not keep was put up in jars. */
export const jarPantry: RoomTemplate = {
  kind: "treasure",
  name: "What Would Not Keep",
  tale: "Great-grandmother put up a summer, a good laugh, a Tuesday, and one thunderstorm.",
  furniture: {
    1: "stormJar",
  },
  picture: `
##########################TTTT##
######################.........#
###################............#
################...............#
#############.............-----#
##########.....................#
#######....................o.o.#
####.....................------#
#..............................#
#........o.oo...............o.o#
#.....--------............-----#
#..............................#
#...o.o.o..................o.o.#
L.--------...............------R
L..............................R
L....o.............1....o......R
##########----##################
##########BBBB##################
`,
}
