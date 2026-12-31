import type { RoomTemplate } from "./template"

/** Behind the skirting. Whoever built the castle has practised here first. */
export const smallHouse: RoomTemplate = {
  kind: "hidden",
  name: "The Small House",
  tale: "It is all there, down to the last draft. There is somebody in it, and they have just looked up.",
  furniture: { 1: "modelCastle", 2: "toy" },
  picture: String.raw`
################################
#...................\\##########
#.....................\\########
#.......................\\######
#.........................\\####
#..............................#
#..............................#
#..............................#
#.....................@........#
#..............................#
#..............................R
L..............................R
L......................2.2.2.2.R
L...........1.........##########
##----##########################
##....##########################
##----##########################
##BBBB##########################
`,
}
