import type { RoomTemplate } from "./template"

/** An egg timer with a neck between two bulbs, and sand that can be let down. */
export const eggTimer: RoomTemplate = {
  kind: "hall",
  hasNoWayHome: true,
  name: "Three Minutes, Soft",
  tale: "The cook turned it over, and was called away before the egg was done.",
  furniture: {
    1: "sand",
    2: "dinnerGong",
  },
  picture: String.raw`
##############TTTT##############
###/........................\###
L..............................R
L............o....o............R
L............------............R
###########..........###########
###########..........###########
###########.$........###########
#############..11..#############
########................########
#####........--............#####
#####......................#####
#####.o....----------......#####
#####-----............-----#####
#####......................#####
#####...c..2..........w.o..#####
##############----##############
##############BBBB##############
`,
}
