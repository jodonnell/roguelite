import type { RoomTemplate } from "./template"

/**
 * An ironing board over a trunk, as good as a pair of scales. Beside it stands a linen
 * press as high as a house, and the way on is over the top of that.
 */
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
####//.......------.......\\####
##//........................\\##
#..............................#
#.....-----........----........R
#..............................R
#.$..........K...........o.c...R
#-----..................########
#.......................########
#.......................########
L....................---########
L.......................########
L..o...........1...y..H.########
######----######################
######BBBB######################
`,
}
