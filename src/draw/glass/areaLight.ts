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

/** The moon stands in tall windows that are not there, and clouds go past it. */
const MOON = `
vec3 moonAt(vec2 at, float t, vec2 room) {
  vec2 p = vec2(at.x + at.y * .5 + 260., at.y);
  vec2 cell = vec2(mod(p.x, 720.) - 360., mod(p.y + 40., ${STAGE_HEIGHT}.) - 560.);
  float side = abs(cell.x);
  // A pointed arch, of two rounds that meet
  float arch = cell.y < -140. ? length(vec2(side + 190., cell.y + 140.)) - 380. : side - 190.;
  float glass = smoothstep(9., -9., max(arch, cell.y - 400.));
  glass *= smoothstep(5., 13., abs(cell.x)) * smoothstep(4., 11., abs(mod(cell.y + 140., 180.) - 90.));
  float cloud = .7 + .3 * sin(p.x / 610. - t * .23) * sin(p.y / 470. + t * .11);
  return vec3(.56, .74, 1.) * (.06 + .95 * glass) * cloud;
}`

/** The sun comes in between the slats of the roof, in many thin sheets. */
const SUN = `
vec3 sunAt(vec2 at, float t, vec2 room) {
  float across = at.x + at.y * .62;
  float slat = sin(across / 47.) * .55 + sin(across / 109. + 1.) * .45;
  float beam = smoothstep(.34, .5, slat) * (.72 + .28 * sin(across / 260. + t * .4));
  float soft = .16 + .1 * sin(across / 420. - t * .2);
  return vec3(1., .72, .34) * (soft + .7 * beam);
}`

/** Northern light hangs over the roofs in folds. */
const NORTH = `
vec3 northAt(vec2 at, float t, vec2 room) {
  float down = at.y / ${STAGE_HEIGHT}. + .09 * sin(at.x / 390. + t * .17) + .05 * sin(at.x / 170. - t * .26);
  float along = at.x + 90. * sin(at.y / 360. + t * .21) + 70. * sin(at.x / 260. + t * .13);
  float fold = .5 + .5 * sin(along / 74.);
  float band = fract(down * 1.15 + .1);
  float veil = smoothstep(0., .8, band) * smoothstep(1., .74, band);
  float light = veil * (.16 + .84 * fold * fold) * (.8 + .2 * sin(along / 13.)) * (.65 + .35 * sin(along / 310. - t * .3));
  return mix(vec3(.85, .22, 1.), vec3(.34, 1., .5), smoothstep(.3, .8, band)) * light * 1.8;
}`

/** Somebody reads in an old book, and its lines run over the walls as light. */
const WRITING = `
float anyOf(float a, float b) {
  return fract(sin(a * 127.1 + b * 311.7) * 43758.5453);
}
vec3 writingAt(vec2 at, float t, vec2 room) {
  const float HIGH = 122.;
  const float LINES = 7.;
  // It slants: what is level would look like something to stand on.
  float down = at.y + at.x * .16;
  float line = floor(down / HIGH);
  float y = down - (line + .55) * HIGH;
  float x = at.x + y * .12 + line * 311.;
  // Each word is a row of upright strokes, as a broad quill makes them.
  float word = floor(x / 192.);
  float inWord = x - word * 192.;
  float written = step(8., inWord) * step(inWord, 96. + 80. * anyOf(word, line));
  float pen = floor(x / 16.);
  float off = abs(fract(x / 16.) - .5) * 16.;
  float any = anyOf(pen, line + 7.);
  float top = 18. + 21. * step(.84, any) - off * .9;
  float foot = 18. + 19. * step(any, .1) - off * .9;
  float stroke = smoothstep(5.4, 4., off) * smoothstep(-top - 1., -top + 1., y) * smoothstep(foot + 1., foot - 1., y);
  float since = mod(t * .36 - line - at.x / room.x, LINES);
  float read = exp(-since * .5) * smoothstep(0., .03, since);
  return vec3(1., .72, .3) * (.06 + stroke * written * (.3 + 1.5 * read) + .14 * read);
}`

/** By the part of the castle, the first is 1. None has 0. */
export const AREA_LIGHT = `${FIRE}${MOON}${SUN}${NORTH}${WRITING}
vec3 areaLight(float area, vec2 at, float t, vec2 room) {
  if (area < .5) return vec3(0.);
  if (area < 1.5) return fireAt(at, t, room);
  if (area < 2.5) return moonAt(at, t, room);
  if (area < 3.5) return sunAt(at, t, room);
  if (area < 4.5) return northAt(at, t, room);
  return writingAt(at, t, room);
}
// Which way dust goes there: up over the fire, along with the wind on the roofs, and
// elsewhere it sinks.
vec2 dustWay(float area) {
  if (area > .5 && area < 1.5) return vec2(.05, .42);
  if (area > 3.5 && area < 4.5) return vec2(-.75, -.12);
  return vec2(.09, -.05);
}`

/** How much of it there is in a fight. */
export const AREA_HINT = 0.08
