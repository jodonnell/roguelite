import type { RoomTemplate } from "./template"

/** A pantry that two aunts began to saw in two, with the saw still in the wall. */
export const splitPantry: RoomTemplate = {
  kind: "hall",
  name: "Half Each",
  tale: "Two aunts got one pantry between them, and a saw. They fell out before they were through.",
  furniture: { 1: "saw", 2: "ham" },
  picture: String.raw`
######TTTT######################
####//....\\##############//...#
##//........\\##########//.....#
#.............########//.......#
#.....-----...######//.........R
#........2....####.............R
#.oo..........####.............R
#------.......####............/#
#.............####...s......./##
#..............11.........../###
#------.......####........./####
#.............####......../#####
#...oo........####......./######
L..------.............../#######
L....................../########
L......r....c........./#########
################----############
################BBBB############
`,
}
