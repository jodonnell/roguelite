import type { RoomTemplate } from "./template"

/** The only place of the castle that is out of doors: its roof, at night. */
export const starRoof: RoomTemplate = {
  kind: "hidden",
  name: "Above It All",
  tale: "Someone forgot to wind the stars. There were seven, the last time anybody looked.",
  isOutside: true,
  furniture: { 1: "smokingChimney", 2: "sleepingStar" },
  picture: String.raw`
#..............................#
#..............................#
#..............................#
#..............2.......2.......#
#..............................#
#..........2...................#
#..................2.......2...#
#...@..........................#
#.......2......................#
#..............................#
#...1............2.............#
#..###.....................1...#
#..###....................###..#
#..###..............##....###..#
#######\\.........//##\\..###..#
#########\\.....//######\\######
###########----#################
###########BBBB#################
`,
}
