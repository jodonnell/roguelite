import type { RoomTemplate } from "./template"

/**
 * A weapon to take, and jars to try it on. The first Biter flaps under the ceiling of
 * the far corner, and only comes near once the hero is past the weapon.
 */
export const spareRoom: RoomTemplate = {
  kind: "first",
  name: "The Spare Room",
  tale: "Whatever nobody in the family could find a use for is in here, sharpened.",
  hasWeapon: true,
  picture: `
################################
#..............................#
#....b.........................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................R
#.....$........................R
#...#####...o..o..o............R
################################
################################
################################
`,
}
