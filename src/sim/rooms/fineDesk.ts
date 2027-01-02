import type { RoomTemplate } from "./template"

/** A librarian's desk, as big as the front of a house, whose drawers can be climbed. */
export const fineDesk: RoomTemplate = {
  kind: "hall",
  name: "The Desk of Last Reminders",
  tale: "The librarian went to fetch one missing book. The drawers have kept busy since.",
  furniture: {
    1: "drawer",
    2: "stuckDrawer",
    3: "toyRam",
  },
  picture: String.raw`
##############TTTT##############
#######//..............\\#######
#####//..................\\#####
###//......................\\###
##.........----------.........##
##.....2......................##
##........1.............l.....##
#..................---------...#
#..................v...........#
#..............................#
#.....--------------------.....#
#.......1..............1.......#
#..............................#
L..----.1..............1..---..R
L..............................R
L......o...3..n......a......o..R
################################
################################
`,
}
