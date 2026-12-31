import type { RoomTemplate } from "./template"

/** A round tent with a table in it, at which two gloves mix three thimbles. */
export const thimbleWell: RoomTemplate = {
  kind: "treasure",
  name: "Which Thimble?",
  tale: "A tailor lost his shop at this table, and then his gloves. The gloves still win.",
  furniture: { 1: "thimbles" },
  picture: String.raw`
##############TTTT##############
############//....\\############
##########//........\\##########
########//............\\########
######//......----......\\######
####//....................\\####
##//....o..............o....\\##
#......-----........-----......#
#..............................#
#..............................#
#..............................#
#..............................#
#..............11..............#
L......------------------......R
L..............................R
L..............$..o............R
################################
################################
`,
}
