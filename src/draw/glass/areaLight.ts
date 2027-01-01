import { STAGE_HEIGHT } from "@/src/draw/size"

/*
 * The light that is at home in each part of the castle, as it falls on the walls of its
 * rooms. In a fight it is only a hint. Once a room is won, all of it is there.
 *
 * Each is a function of a place on the wall, the time in seconds and the size of the room.
 * They lie behind all that moves, and a slow computer does without them.
 */

/** A fire under the floor: its light licks up the walls. */
const FIRE = `
vec3 fireAt(vec2 at, float t, vec2 room) {
  // High rooms have a fire for each screen: over the lowest it begins softly.
  float over = room.y - at.y;
  float up = mod(over, ${STAGE_HEIGHT}.) / 620.;
  float begins = over < ${STAGE_HEIGHT}. ? 1. : smoothstep(0., .22, up);
  float sway = at.x + 34. * sin(up * 5. - t * 1.3 + at.x / 210.);
  // Two rows of tongues, one before the other, that lick at their own pace
  float back = .62 + .3 * abs(sin(sway / 96.)) + .12 * sin(sway / 41. + t * 1.1);
  float front = .3 + .26 * abs(sin(sway / 67. + 1.)) + .08 * sin(sway / 29. - t * 1.7);
  float outer = smoothstep(.03, -.03, up - back) * (.45 + .55 * up / back);
  float inner = smoothstep(.02, -.02, up - front) * (.4 + .6 * up / front);
  return vec3(1., .56, .16) * (.1 + .32 * outer * begins) + vec3(1., .74, .3) * .26 * inner * begins;
}`

/** By the part of the castle, the first is 1. None has 0. */
export const AREA_LIGHT = `${FIRE}
vec3 areaLight(float area, vec2 at, float t, vec2 room) {
  if (area < .5) return vec3(0.);
  if (area < 1.5) return fireAt(at, t, room);
  if (area < 2.5) return vec3(0.);
  if (area < 3.5) return vec3(0.);
  if (area < 4.5) return vec3(0.);
  return vec3(0.);
}
// Which way dust goes there: up over the fire, along with the wind on the roofs, and
// elsewhere it sinks.
vec2 dustWay(float area) {
  if (area > .5 && area < 1.5) return vec2(.05, .42);
  return vec2(.09, -.05);
}`

/** How much of it there is in a fight. */
export const AREA_HINT = 0.16
