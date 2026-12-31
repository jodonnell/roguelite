import type { RoomTemplate } from "./template"

/** An ironing board over a trunk, under the slant of the roof. It is as good as a pair of scales. */
export const ironingDay: RoomTemplate = {
  kind: "hall",
  hasNoWayHome: true,
  name: "Heavier Than She Looks",
  tale: "Two sisters weighed themselves on it once. One of them never came down again.",
  furniture: { 1: "seesaw" },
  picture: String.raw`
##############TTTT##############
##########//........\\##########
########//............\\########
######//................\\######
####//......--------......\\####
##//........................\\##
#..............................#
#..-------............-------..#
#..............................#
#.$................j....o......#
#------.............------.....#
#..............................#
#..............................#
L.....-----..........-----.....R
L..............................R
L..o............1..c...H....o..R
######----######################
######BBBB######################
`,
}
