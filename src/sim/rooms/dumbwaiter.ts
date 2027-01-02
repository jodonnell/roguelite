import type { RoomTemplate } from "./template"

/**
 * Where the dumbwaiter lets out whoever has squeezed into it: right under the slant of the
 * roof. A ramp for trays goes up along it, and two beams go on from there to the ridge.
 */
export const dumbwaiter: RoomTemplate = {
  kind: "start",
  name: "The Dumbwaiter",
  tale: "It says nothing. It has carried the same soup up and down since the spell.",
  ledges: { "=": "beam" },
  picture: String.raw`
####################TTTT########
##################//....\\######
################//........\\####
##############//............\\##
############//....--------.....#
##########//...................#
########//..o..................#
######//..=================....R
####//.........................R
##//...........................R
#..........................//###
#........................//#####
L......................//#######
L....................//#########
L.o.o........@.....//###########
########----####################
########....####################
########BBBB####################
`,
}
