import {
  Container,
  Geometry,
  GlProgram,
  Graphics,
  Mesh,
  type Renderer,
  Shader,
  type TextureSource,
  UniformGroup,
  type WebGLRenderer,
} from "pixi.js"
import type { Camera } from "@/src/draw/camera"
import { FAR } from "@/src/draw/moods/mood"
import { DUSK } from "@/src/draw/clear"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import type { Alight } from "./alight"
import { AREA_LIGHT, dustWay } from "./areaLight"
import { type Cover, type Parts, WHOLE } from "./cover"
import {
  type Light,
  LIGHT_HEIGHT,
  LIGHTS,
  PANES_WIDE,
  sourceOf,
  VERSION,
} from "./filter"
import { type Haze, hazeOf, HELD } from "./haze"
import { LAYER_NAMES, type LayerName, LAYERS, tilesOf } from "./layers"
import { type FarPart, FAR_SIZE } from "./paint"
import type { Quality } from "./quality"
import type { Maps } from "./shade"
import { type Area, MOST_PANES } from "./sheet"

/*
 * Shows a room: the world outside, and then its sheets of glass one over the
 * other, each in pieces. All of them are lit in the same light.
 */

/** How wide the edge of the light is that comes in with the hero. */
const EDGE = 300
/** Less light in the air than this is never seen, nor is the dust in it. */
const LEAST_BEAM = "0.0004"
/** So little light falls on nobody: it is less than the faintest step of a color. */
const LEAST_AIR = "0.002"
/** What is nearest to the eye is an outline: no lamp lights it, and no won room. */
const FRONT_LIGHT = "0.62"
/** The front makes way for so many bodies at most. */
const MOST_BODIES = 14

/**
 * How soon the light from the windows is seen on heroes, foes and things, and by how
 * much of what they are it can make them brighter. No blending can add more than 1.
 */
const FALL = 4
const MOST_FALL = 0.95
/** How much of that it takes away again, from all colors alike. */
const TAKEN = 0.6

/** The wave of a won room clears the air from so far before its edge to so far behind it. */
const WAVE = { before: 120, behind: 260 }

/** How far the world outside goes with the camera, at most. */
const FAR_PACE: Record<FarPart, number> = { sky: 0.07, land: 0.2 }

const vertex = `${VERSION}
in vec2 aPosition;
out vec2 vPart;
out vec2 vAt;
out vec2 vAir;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
uniform vec4 uTile;
uniform vec4 uCut;
uniform vec4 uPlace;
uniform vec4 uSpan;

void main() {
  // What is cut for a whole room ends where this piece of it does.
  vPart = clamp(aPosition * uCut.xy + uCut.zw, 0., 1.);
  vec2 p = uTile.xy + vPart * uTile.zw;
  mat3 matrix = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
  gl_Position = vec4((matrix * vec3(p, 1.)).xy, 0., 1.);
  // Where in the room it is seen now
  vAt = p * uPlace.xy + uPlace.zw;
  vAir = uSpan.x < 1. ? p : vAt;
}`

const HEAD = `${VERSION}
in vec2 vPart;
in vec2 vAt;
in vec2 vAir;
out vec4 finalColor;
uniform vec4 uColor;
uniform vec4 uSpan;
uniform vec4 uMood;
uniform vec4 uDoor;
uniform vec4 uSun;
uniform sampler2D uAir;
uniform float uFall;
uniform float uHeld;
uniform vec4 uHaze;
uniform vec4 uWave;
uniform vec4 uArea;

// While there is a fight the room sinks into a haze of its own color. So one knows at a
// glance where one is, but all that could be taken for somebody is quiet: what is bright
// comes down, what is dark comes up, and the lead between the panes fades.
// Solid things stay darker than that. What fights throws light of its own on it.
vec3 held(vec3 color, float part, float solid) {
  float gray = dot(color, vec3(.3, .55, .15));
  // What is brighter than something else stays so, or a moon would be darker than its sky.
  vec3 deep = max(vec3(0.), mix(vec3(gray), color, ${HELD.deeper})) * sqrt(uHaze.a / max(gray, .01));
  vec3 sunk = mix(deep, uHaze.rgb, ${HELD.sunk}) * (1. - ${HELD.stone} * solid);
  return mix(color, sunk, min(part, 1.)) * (1. - ${HELD.darker} * max(0., part - ${DUSK}));
}

// How far the wave of light has gone past a place since the room was won, from 0 to 1.
float passed(vec2 at) {
  return smoothstep(-${WAVE.before}., ${WAVE.behind}., uWave.z - distance(at, uWave.xy));
}
// Its edge has a little of the rainbow, as light has at the rim of thick glass, and the
// glass behind it glows on for a while.
vec3 waveEdge(vec2 at) {
  float behind = uWave.z - distance(at, uWave.xy);
  vec3 off = (vec3(behind) - vec3(70., 92., 118.)) / vec3(88., 90., 96.);
  float glow = smoothstep(0., 160., behind) * exp(-max(0., behind) / 620.);
  return (exp(-off * off) * vec3(1., .9, .78) + glow * vec3(.62, .54, .42)) * uWave.w;
}

${AREA_LIGHT}

// Light in the air is known for where a place is seen from right before it.
vec3 beamAt(vec2 p, out float onStone) {
  vec2 middle = vec2(${STAGE_WIDTH / 2}., ${STAGE_HEIGHT / 2}.);
  vec2 best = clamp((p - middle) / uSpan.x, vec2(0.), uSpan.yz);
  vec2 at = p + best * (1. - uSpan.x);
  vec4 air = texture(uAir, at / uSun.zw);
  onStone = air.a;
  // Colors mix to gray on their way: this brings them out again.
  return max(mix(vec3(dot(air.rgb, vec3(.333))), air.rgb, 2.4), 0.) * uMood.y * uMood.w;
}
float shaftAt(vec2 at) {
  float angle = (at.x - uSun.x) / (at.y - uSun.y);
  return .66 + .34 * sin(angle * 46. + uMood.x * .35) * sin(angle * 19. - uMood.x * .22);
}
vec3 dustIn(vec3 beam, vec2 at) {
  vec2 drift = at / 62. + uArea.zw * uMood.x + vec2(0., sin(uMood.x * .11) * .5);
  vec2 cell = floor(drift);
  vec2 any = fract(sin(vec2(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)))) * 43758.5453);
  vec2 off = (drift - cell - .25 - .5 * any - .14 * sin(uMood.x * (.3 + any) + any.yx * 6.3)) * 62.;
  float mote = smoothstep(2.6 + 2. * any.x, .6, length(off)) * (.55 + .45 * sin(uMood.x * (.6 + any.x) + any.y * 40.));
  return (beam + .25 * dot(beam, vec3(1.))) * mote * uDoor.w;
}
// Bright glass keeps its color: it gets no brighter than it can be shown.
vec3 shown(vec3 color) {
  float most = max(color.r, max(color.g, color.b));
  return most > .7 ? color * (1. - .3 * exp((.7 - most) / .3)) / most : color;
}
// What the light that falls through a place adds to whoever stands there, and with alpha
// what it takes from all colors alike: so white glass takes the color of the window.
vec4 fallAt(vec2 at) {
  vec3 light = texture(uAir, at / uSun.zw).rgb;
  if (max(light.r, max(light.g, light.b)) < ${LEAST_AIR}) return vec4(0.);
  light = max(mix(vec3(dot(light, vec3(.333))), light, 1.9), 0.) * uMood.y * uMood.w;
  float most = max(light.r, max(light.g, light.b)) + .001;
  float strength = ${MOST_FALL} * (1. - exp(-most * ${FALL}.));
  return vec4(light / most, ${TAKEN}) * strength * uFall * uMood.z;
}
// The far wall has that light already, so it is drawn darker by as much.
vec3 beforeFall(vec3 color) {
  vec4 light = fallAt(vAt);
  return color / (1. + light.rgb - light.a);
}
`

/** It changes what is there already by its own color: lead stays black. */
const fall = `${HEAD}
void main() {
  finalColor = fallAt(vAt) * uColor.a;
}`

/**
 * What a lamp, the hero or a blow adds to the glass around it, before it gets its color.
 * It is worked out for every pixel of a room, so there is no more of it than is needed.
 */
const lampOf = (quality: Quality) => `
vec3 lampAt(vec4 lamp, vec3 normal, vec3 through, float gleam) {
  vec2 to = lamp.xy - vAt;
  float fade = 1. - dot(to, to) * lamp.z;
  if (fade <= 0.) return vec3(0.);
  vec3 way = vec3(to, ${LIGHT_HEIGHT}.);
  way *= inversesqrt(dot(way, way));
  vec3 thrown = through * max(0., dot(normal, way));
  ${
    quality === "full"
      ? `// How far the glass is turned halfway between the lamp and the eye
  float glint = max(0., (dot(normal, way) + normal.z) * inversesqrt(2. + 2. * way.z));
  glint *= glint; glint *= glint; glint *= glint; glint *= glint; glint *= glint;
  thrown += glint * gleam;`
      : ""
  }
  return fade * fade * thrown;
}`

/** All of them. One by one they take far less time than in a loop. */
const lampsOn = (quality: Quality) => `
  vec2 slope = texture(uDetail, vPart).rg - .5;
  vec3 normal = normalize(vec3(slope * 2.4, 1.));
  vec3 through = tint * tint * glass.a * .62;
  float gleam = mix(.8, .5, glass.a);
  // What is farther back gets less of it.
  color += mix(.55, 1., uSpan.w) * (${Array.from(
    { length: LIGHTS[quality] },
    (_, i) => `uGlow[${i}].rgb * lampAt(uLight[${i}], normal, through, gleam)`,
  ).join(" + ")});`

/**
 * "lit" is "full" with the light of a won room, and is only used while there is any: so a
 * fight takes no longer to draw for it, and a slow computer does without.
 */
type Way = Quality | "lit"
/** So many pictures are drawn in the way "lit" at first, or the first win would wait for it. */
const WARM_UP = 3

const sheetOf = (
  way: Way,
  isFront: boolean,
  quality: Quality = way === "simple" ? "simple" : "full",
  hasFall = quality === "full" && !isFront,
) => `${HEAD}
uniform sampler2D uGlass;
uniform highp sampler2D uDetail;
uniform sampler2D uPanes;
uniform vec4 uLight[${LIGHTS.full}];
uniform vec4 uGlow[${LIGHTS.full}];
${isFront ? `uniform vec4 uBody[${MOST_BODIES}];` : lampOf(quality)}

void main() {
  vec4 glass = texture(uGlass, vPart);
  // Up to the middle it is the edge of the lead, and then it is glass.
  float there = min(1., glass.a * 2.02);
  if (there < .01) discard;
  glass.a = max(0., glass.a * 2.008 - 1.008);
  vec4 detail = texelFetch(uDetail, min(ivec2(vPart * vec2(textureSize(uDetail, 0))), textureSize(uDetail, 0) - 1), 0);
  int id = int(detail.b * 255. + .5) + int(detail.a * 255. + .5) * 256;
  vec4 pane = texelFetch(uPanes, ivec2(id & 127, id >> 7), 0);

  // What is lit breathes a little, each pane in its own time.
  float breath = .96 + .05 * sin(uMood.x * 1.1 + pane.a * 40.);
  float lit = max(pane.r * uMood.y, pane.g) * breath;
  float bright = ${isFront ? FRONT_LIGHT : "mix(pane.b, 1.08, lit) + pane.g * .35"};
  vec3 color = glass.rgb * mix(1., bright, glass.a);
  vec3 tint = glass.rgb / max(max(glass.r, max(glass.g, glass.b)), .16);

  ${
    isFront
      ? ""
      : `float onStone;
  vec3 beam = beamAt(vAir, onStone);
  onStone *= uSpan.w;
  // Most of a room is out of the beams.
  if (max(beam.r, max(beam.g, beam.b)) > ${LEAST_BEAM}) {
    float shaft = shaftAt(vAt);
    color += beam * mix(.8 * shaft + .12 * tint * glass.a, shaft * (2.2 * tint + 1.4) * glass.a, onStone);
    ${quality === "full" ? "color += dustIn(beam, vAt) * (1. - onStone);" : ""}
  }`
  }

  ${
    isFront
      ? ""
      : `// The lips of floors and ledges are needed, and don't sink.
  float solid = smoothstep(.76, .84, pane.b);
  float lip = smoothstep(.94, .98, pane.b);
  float keeps = uHeld * (1. - uSpan.w * lip);
  float body = uSpan.w * solid;
  ${
    way === "lit"
      ? `float gone = passed(vAt);
  // It falls on walls, also on those that are painted with the ground, and on nothing solid.
  float here = max(gone, uArea.y) * (1. - max(solid * uSpan.w, onStone));
  vec3 own = areaLight(uArea.x, vAir, uMood.x, uSun.zw) * here * uMood.w;
  color += own * (.2 + tint * .2 + glass.rgb * .7) * glass.a;
  color = held(color, keeps * (1. - gone), body);
  color *= 1. + ${HELD.lips} * uSpan.w * lip * min(1., uHeld * (1. - gone));
  color += waveEdge(vAt) * (tint * .34 + glass.rgb * .9) * glass.a * (1. - .5 * uSpan.w);`
      : `color = held(color, keeps, body) * (1. + ${HELD.lips} * uSpan.w * lip * min(1., uHeld));`
  }`
  }

  ${isFront ? "" : lampsOn(quality)}
  // Coming in, the light runs through the room from the door. What can be stood
  // on and what hurts is there ahead of it.
  float far = distance(vAt, uDoor.xy) - uDoor.z;
  if (far > -${EDGE}.) {
    float needed = smoothstep(.76, .84, pane.b);
    color *= mix(mix(.28, .85, needed), 1., smoothstep(0., -${EDGE}., far));
    color += glass.rgb * smoothstep(${EDGE / 2}., 0., abs(far + ${EDGE / 2}.)) * .45;
  }
  ${
    isFront
      ? `for (int i = 0; i < ${MOST_BODIES}; i++) {
    vec2 to = uBody[i].xy - vAt;
    there *= smoothstep(.35, 1., dot(to, to) * uBody[i].z);
  }`
      : ""
  }
  finalColor = vec4(${hasFall ? "beforeFall(shown(color))" : "shown(color)"}, 1.) * there * uMood.z * uColor;
}`

const outsideOf = (way: "full" | "lit") => `${HEAD}
uniform sampler2D uGlass;
uniform vec4 uFar;

void main() {
  vec4 glass = texture(uGlass, vPart);
  float there = min(1., glass.a * 2.02);
  if (there < .01) discard;
  vec3 color = glass.rgb * uFar.x;
  float onStone;
  color += beamAt(vAir, onStone) * .5 * shaftAt(vAt);
  ${
    way === "lit"
      ? `float gone = passed(vAt);
  color = held(color, uHeld * (1. - gone), 0.);
  color += waveEdge(vAt) * glass.rgb * .5;
  // Northern light is in the sky itself.
  if (uArea.x > 3.5 && uArea.x < 4.5) {
    color += northAt(vAt, uMood.x, uSun.zw) * max(gone, uArea.y) * uMood.w * (.12 + glass.rgb * .35);
  }`
      : "color = held(color, uHeld, 0.);"
  }
  float far = distance(vAt, uDoor.xy) - uDoor.z;
  if (far > -${EDGE}.) color *= mix(.28, 1., smoothstep(0., -${EDGE}., far));
  finalColor = vec4(beforeFall(shown(color)), 1.) * there * uMood.z * uColor;
}`

const programOf = (fragment: string, name: string) =>
  GlProgram.from({
    vertex,
    fragment,
    name,
    preferredFragmentPrecision: "highp",
  })

const vec4 = (values = [0, 0, 0, 0]) => ({
  value: new Float32Array(values),
  type: "vec4<f32>" as const,
})
const vec4s = (size: number) => ({
  value: new Float32Array(size * 4),
  type: "vec4<f32>" as const,
  size,
})

export type TileSources = Readonly<{
  glass: TextureSource
  detail: TextureSource
}>
export const createTileSources = (
  { glass, detail }: Maps,
  width: number,
  height: number,
): TileSources => ({
  glass: sourceOf(glass, width, height),
  detail: sourceOf(detail, width, height),
})
export const createFarSource = (pixels: Uint8Array<ArrayBuffer>) =>
  sourceOf(pixels, FAR_SIZE.width, FAR_SIZE.height)

type Size = Readonly<{ width: number; height: number }>

/** Paints these parts of an area, and nothing between them. */
const cornersOf = (parts: Parts, { x, y, width, height }: Area): number[] => {
  const corners: number[] = []
  for (let i = 0; i < parts.length; i += 4) {
    const left = x + parts[i] * width
    const top = y + parts[i + 1] * height
    const right = x + parts[i + 2] * width
    const bottom = y + parts[i + 3] * height
    corners.push(left, top, right, top, right, bottom, left, bottom)
  }
  return corners
}
const shapeOf = (corners: number[]) =>
  new Geometry({
    attributes: { aPosition: corners },
    indexBuffer: Array.from({ length: corners.length / 8 }, (_, i) =>
      [0, 1, 2, 0, 2, 3].map((corner) => i * 4 + corner),
    ).flat(),
  })
/** As large as whatever it is used for. */
const UNIT: Area = { x: 0, y: 0, width: 1, height: 1 }
const UNCUT = [1, 1, 0, 0]
const FAR_AREA: Area = { x: 0, y: 0, width: FAR.width, height: FAR.height }
/** What is seen past the ends of a sheet while a blow shakes the picture: one part on each side. */
const AROUND: Parts = new Float32Array([
  -1, -1, 2, 0, -1, 1, 2, 2, -1, 0, 0, 1, 1, 0, 2, 1,
])
/** How large all these parts are together, from 0 to 1. */
const partOf = (parts: Parts): number => {
  let sum = 0
  for (let i = 0; i < parts.length; i += 4)
    sum += (parts[i + 2] - parts[i]) * (parts[i + 3] - parts[i + 1])
  return sum
}
/** The box around all light in the air, as a part of the room, or none if there is none. */
const litBox = (air: Uint8Array, columns: number): number[] | null => {
  const rows = air.length / 4 / columns
  let [left, top, right, bottom] = [columns, rows, -1, -1]
  for (let i = 0; i < columns * rows; i += 1) {
    if (!air[i * 4] && !air[i * 4 + 1] && !air[i * 4 + 2]) continue
    const [x, y] = [i % columns, Math.floor(i / columns)]
    left = Math.min(left, x)
    right = Math.max(right, x)
    top = Math.min(top, y)
    bottom = Math.max(bottom, y)
  }
  if (right < 0) return null
  // It is mixed with the dark next to it.
  const [x, y] = [(left - 1) / columns, (top - 1) / rows]
  return [(right + 2) / columns - x, (bottom + 2) / rows - y, x, y]
}
/** The area that all of these fill. */
const sizeOf = (areas: readonly Area[]): Area => {
  const [{ x, y }, last] = [areas[0], areas[areas.length - 1]]
  return {
    x,
    y,
    width: last.x + last.width - x,
    height: last.y + last.height - y,
  }
}

type Body = Readonly<{ x: number; y: number; width: number; height: number }>
const isHider = (layer: LayerName): layer is Hider =>
  layer === "wall" || layer === "ground"
/** In so many steps a piece appears that comes late. */
const APPEAR_STEPS = 24

/** Two sheets hide what is behind them: the far wall, and the ground with all that stands on it. */
type Hider = "wall" | "ground"
/** Where one can see through such a sheet, and how large a part of it that is. */
type Holes = Readonly<{ geometry: Geometry; part: number }>

type Piece = Readonly<{
  mesh: Mesh<Geometry, Shader>
  shaders: Readonly<Record<string, Shader>>
}>
type Tile = {
  mesh: Mesh<Geometry, Shader>
  shaders: Record<Way, Shader>
  layer: LayerName
  area: Area
  cover: Cover
  /** What there is of it, whatever hides it, and how large a part of the piece that is. */
  own: Geometry
  there: number
}
type FarTile = Readonly<{
  mesh: Mesh<Geometry, Shader>
  shaders: Record<"full" | "lit", Shader>
}>

export const createScene = () => {
  const lights = new UniformGroup({
    uMood: vec4(),
    /** Whether the light of the windows falls on whoever stands in it. */
    uFall: { value: 1, type: "f32" },
    /** How far the room holds back for a fight, from 0 to 1. */
    uHeld: { value: 0, type: "f32" },
    /** The color that it sinks into then, and how light that is. */
    uHaze: vec4(hazeOf({ color: [0.3, 0.3, 0.3], isOutside: false })),
    // Where the light of a won room comes from, how far it is, and how bright its edge is
    uWave: vec4([0, 0, -1e5, 0]),
    // Which part of the castle this is, from 1, and how much of its light is
    // there. Then which way dust goes
    uArea: vec4(),
    // The door that the hero came in by, how far its light has run, and
    // how bright the dust is
    uDoor: vec4([0, 0, 1e5, 0]),
    // Where the sun is, and the size of the room
    uSun: vec4([0, 0, 1, 1]),
    uFar: vec4(),
    uLight: vec4s(LIGHTS.full),
    uGlow: vec4s(LIGHTS.full),
    uBody: vec4s(MOST_BODIES),
  })
  const panes = sourceOf(
    new Uint8Array(MOST_PANES * 4),
    PANES_WIDE,
    PANES_WIDE,
    "nearest",
  )
  /** The light in the air has the size of the room. */
  let air = sourceOf(new Uint8Array(4), 1, 1)
  const quad = shapeOf(cornersOf(WHOLE, UNIT))
  const programs = {
    full: programOf(sheetOf("full", false), "sheet-full"),
    lit: programOf(sheetOf("lit", false), "sheet-lit"),
    simple: programOf(sheetOf("simple", false), "sheet-simple"),
  }
  const front = programOf(sheetOf("simple", true), "sheet-front")
  const far = {
    full: programOf(outsideOf("full"), "outside"),
    lit: programOf(outsideOf("lit"), "outside-lit"),
  }
  const falling = programOf(fall, "fall")
  /** What the graphics card hasn't been told yet how to draw. */
  const untold = [front, far.full, falling]

  const createLayer = () => ({
    view: new Container(),
    place: new UniformGroup({
      // How large it is seen against the ground, and where its corner is there
      uPlace: vec4([1, 1, 0, 0]),
      // Its pace, how far the camera can go, and whether it is the ground
      uSpan: vec4([1, 0, 0, 0]),
    }),
  })
  const layers = {
    wall: createLayer(),
    hall: createLayer(),
    ground: createLayer(),
    front: createLayer(),
  }
  const outsides = { sky: createLayer(), land: createLayer() }
  /** The light that falls on all that stands in the room. */
  const inLight = createLayer()
  let fallMesh: Mesh<Geometry, Shader> | null = null
  const farTiles: Partial<Record<FarPart, FarTile>> = {}
  /**
   * The holes of the far wall and of the ground, each in its own places: nothing else is
   * seen of what is behind them. One is missing if its sheet has changed since.
   */
  const holes: Partial<Record<Hider, Holes>> = {}
  const farShown: Partial<Record<FarPart, TextureSource>> = {}
  const tiles = new Map<string, Tile>()
  /** Dark glass stands in for the pieces of the far wall that are to come. */
  const curtains = new Map<string, Graphics>()
  /** What drifts by outside goes here. */
  const weather = new Container()
  const back = new Container({
    children: [
      outsides.sky.view,
      outsides.land.view,
      weather,
      layers.wall.view,
      layers.hall.view,
      layers.ground.view,
    ],
  })
  let quality: Quality = "full"
  let isTold = false
  /** Whether this computer is fast enough for the light of won rooms. */
  let hasWonLight = true
  /** Whether a won room has light of its own now. */
  let isLit = false
  /** How many pictures there were with glass in the way "lit". */
  let warm = 0
  let way: Way = "lit"
  const showWay = () => {
    const wanted = hasWonLight && (isLit || warm < WARM_UP) ? "lit" : quality
    if (wanted === way) return
    way = wanted
    for (const { mesh, shaders } of tiles.values()) mesh.shader = shaders[way]
    for (const { mesh, shaders } of Object.values(farTiles)) {
      mesh.shader = shaders[way === "lit" ? "lit" : "full"]
    }
  }
  let room: Size = { width: STAGE_WIDTH, height: STAGE_HEIGHT }
  let farFlip = 1

  const createShader = (
    glProgram: GlProgram,
    layer: ReturnType<typeof createLayer>,
    area: Area,
    maps: { uGlass?: TextureSource; uDetail?: TextureSource },
  ) =>
    new Shader({
      glProgram,
      resources: {
        lights,
        place: layer.place,
        tile: {
          uTile: vec4([area.x, area.y, area.width, area.height]),
          uCut: vec4(UNCUT),
        },
        uAir: air,
        ...(maps.uDetail ? { uPanes: panes } : {}),
        ...maps,
      },
    })

  const forgetHoles = (hider: Hider) => {
    for (const { mesh } of Object.values(farTiles)) mesh.geometry = quad
    for (const { mesh, own } of tiles.values()) mesh.geometry = own
    holes[hider]?.geometry.destroy()
    delete holes[hider]
  }
  const findHoles = (hider: Hider): Holes => {
    const there = [...tiles.values()].filter(({ layer }) => layer === hider)
    const areas = tilesOf(hider, room)
    const open = areas.map(
      ({ x, y }) =>
        there.find(({ area }) => x === area.x && y === area.y)?.cover.open ??
        WHOLE,
    )
    const corners = areas.flatMap((area, i) => cornersOf(open[i], area))
    return {
      geometry: shapeOf([...corners, ...cornersOf(AROUND, sizeOf(areas))]),
      part: open.reduce((sum, one) => sum + partOf(one), 0) / areas.length,
    }
  }
  const holesOf = (hider: Hider) => (holes[hider] ??= findHoles(hider))

  /** Paints a piece only where it is seen through the holes of what is before it. */
  const cutBy = (
    hider: Hider | null,
    { mesh, shaders }: Piece,
    own: Geometry,
    { view }: ReturnType<typeof createLayer>,
    area: Area,
  ) => {
    const cut = [...UNCUT]
    if (hider) {
      const before = layers[hider].view
      const across = view.scale.x * area.width
      const down = view.scale.y * area.height
      cut[0] = before.scale.x / across
      cut[1] = before.scale.y / down
      cut[2] = (before.x - view.x) / across - area.x / area.width
      cut[3] = (before.y - view.y) / down - area.y / area.height
    }
    mesh.geometry = hider ? holesOf(hider).geometry : own
    for (const { resources } of Object.values(shaders)) {
      resources.tile.uniforms.uCut.set(cut)
    }
  }
  /** Leaves out what nobody sees, as it is behind something solid: that is most of it. */
  const cutAll = () => {
    // What is still fading in hides nothing.
    const isSolid = lights.uniforms.uMood[2] >= 1 && back.alpha >= 1
    const [wall, ground] = [holesOf("wall").part, holesOf("ground").part]
    for (const part of ["sky", "land"] as const) {
      const tile = farTiles[part]
      const hider = wall < ground ? "wall" : "ground"
      if (tile)
        cutBy(isSolid ? hider : null, tile, quad, outsides[part], FAR_AREA)
    }
    for (const tile of tiles.values()) {
      const { own, layer, area, there } = tile
      if (layer !== "wall" && layer !== "hall") continue
      const hider = isSolid && ground < there ? "ground" : null
      cutBy(hider, tile, own, layers[layer], area)
    }
  }

  const drop = (name: string) => {
    const tile = tiles.get(name)
    if (!tile) return
    tile.mesh.destroy()
    tile.own.destroy()
    for (const shader of new Set(Object.values(tile.shaders))) shader.destroy()
    tiles.delete(name)
    if (isHider(tile.layer)) forgetHoles(tile.layer)
  }

  /** Puts a layer so that this place of it is in the middle of the picture. */
  const setPlace = (
    { view, place }: ReturnType<typeof createLayer>,
    pace: number,
    camera: Camera,
    middle: Readonly<{ x: number; y: number }>,
    flip = 1,
  ) => {
    // The eye leans aside: what is on the ground doesn't move.
    const x = middle.x - camera.leanX * (1 - pace) * flip
    const y = middle.y - camera.leanY * (1 - pace)
    const scale = 1 + (camera.scale - 1) * pace
    view.scale.set(scale * flip, scale)
    view.position.set(
      STAGE_WIDTH / 2 - x * scale * flip,
      STAGE_HEIGHT / 2 - y * scale,
    )
    const large = scale / camera.scale
    place.uniforms.uPlace.set([
      large * flip,
      large,
      camera.x - x * large * flip,
      camera.y - y * large,
    ])
    place.update()
  }

  return {
    back,
    front: layers.front.view,
    /** Lies over all that stands in the room, and lights it. */
    fall: inLight.view,
    ground: layers.ground.view,
    weather,
    /** Begins with an empty room. */
    showRoom(size: Size, isFlipped: boolean) {
      for (const name of tiles.keys()) drop(name)
      for (const curtain of curtains.values()) curtain.destroy()
      curtains.clear()
      room = size
      forgetHoles("wall")
      forgetHoles("ground")
      farFlip = isFlipped ? -1 : 1
      const lastFall = fallMesh?.shader
      fallMesh?.destroy()
      // The air that all rooms share would hold on to it.
      lastFall?.destroy()
      const area = { x: 0, y: 0, ...size }
      fallMesh = new Mesh<Geometry, Shader>({
        geometry: quad,
        shader: createShader(falling, inLight, area, {}),
      })
      // With no alpha of its own, it adds what is there times its color.
      fallMesh.blendMode = "multiply"
      inLight.view.addChild(fallMesh)
    },
    /** Whether this is what is shown of the world outside. */
    isFar: (source: TextureSource) => Object.values(farShown).includes(source),
    showFar(part: FarPart, source: TextureSource) {
      farShown[part] = source
      const last = farTiles[part]
      last?.mesh.destroy()
      // They would hold on to the glass of a sky that is given back.
      for (const shader of Object.values(last?.shaders ?? {})) shader.destroy()
      const layer = outsides[part]
      const shaders = {
        full: createShader(far.full, layer, FAR_AREA, { uGlass: source }),
        lit: createShader(far.lit, layer, FAR_AREA, { uGlass: source }),
      }
      const mesh = new Mesh<Geometry, Shader>({
        geometry: quad,
        shader: shaders[way === "lit" ? "lit" : "full"],
      })
      farTiles[part] = { mesh, shaders }
      layer.view.addChild(mesh)
    },
    /** Hides the world outside where a piece of the far wall is still missing. */
    addCurtain(name: string, { x, y, width, height }: Area, color: string) {
      if (curtains.has(name)) return
      const curtain = new Graphics().rect(x, y, width, height).fill(color)
      curtain.tint = 0x6c6c6c
      curtains.set(name, curtain)
      layers.wall.view.addChildAt(curtain, 0)
    },
    /** Pieces that came late appear, before what stood in for them goes. */
    step() {
      for (const [name, curtain] of curtains) {
        const mesh = tiles.get(name)?.mesh
        if (!mesh) continue
        mesh.alpha = Math.min(1, mesh.alpha + 1 / APPEAR_STEPS)
        if (mesh.alpha < 1) continue
        curtain.destroy()
        curtains.delete(name)
      }
    },
    hasTile: (name: string) => tiles.has(name),
    addTile(
      name: string,
      layer: LayerName,
      area: Area,
      {
        sources: { glass, detail },
        cover,
      }: Readonly<{ sources: TileSources; cover: Cover }>,
    ) {
      drop(name)
      const maps = { uGlass: glass, uDetail: detail }
      const of = (program: GlProgram) =>
        createShader(program, layers[layer], area, maps)
      const only = layer === "front" ? of(front) : null
      const shaders = {
        full: only ?? of(programs.full),
        lit: only ?? of(programs.lit),
        simple: only ?? of(programs.simple),
      }
      const own = shapeOf(cornersOf(cover.there, UNIT))
      const mesh = new Mesh<Geometry, Shader>({
        geometry: own,
        shader: shaders[way],
      })
      if (curtains.has(name)) mesh.alpha = 0
      layers[layer].view.addChild(mesh)
      const there = partOf(cover.there)
      tiles.set(name, { mesh, shaders, layer, area, cover, own, there })
      if (isHider(layer)) forgetHoles(layer)
    },
    dropTile: drop,
    /**
     * Tells the graphics card how to draw a room, one thing in each call. Left to the first
     * frame of a run, all of it together takes long enough to be seen.
     */
    tellNext(renderer: Renderer) {
      if (!isTold) {
        isTold = true
        untold.push(programs[quality])
        // The first run begins in this way: see `WARM_UP`.
        if (way === "lit") untold.push(far.lit, programs.lit)
      }
      const next = untold.pop()
      if (!next || !("shader" in renderer)) return
      const { shader } = renderer as WebGLRenderer
      shader.bind(new Shader({ glProgram: next, resources: {} }), true)
    },
    setQuality(to: Quality, withWonLight: boolean) {
      if (to === quality && withWonLight === hasWonLight) return
      quality = to
      hasWonLight = withWonLight
      // A slow computer does without it, so nothing has to be darker for it.
      lights.uniforms.uFall = to === "full" ? 1 : 0
      showWay()
    },
    showAlight(alight: Pick<Alight, "panes" | "air">, airColumns: number) {
      const rows = alight.air.length / 4 / airColumns
      if (air.pixelWidth !== airColumns || air.pixelHeight !== rows) {
        const last = air
        air = sourceOf(alight.air, airColumns, rows)
        const shaders = [
          ...[...tiles.values()].flatMap((tile) => Object.values(tile.shaders)),
          ...Object.values(farTiles).flatMap((tile) =>
            Object.values(tile.shaders),
          ),
          ...(fallMesh?.shader ? [fallMesh.shader] : []),
        ]
        for (const { resources } of shaders) resources.uAir = air
        // Shaders of rooms that are gone still know it, so it isn't destroyed.
        last.unload()
      }
      // In a fight next to none is in the air, so it is painted only where some is.
      const lit = litBox(alight.air, airColumns)
      if (fallMesh) fallMesh.visible = lit !== null
      if (lit && fallMesh?.shader)
        fallMesh.shader.resources.tile.uniforms.uCut.set(lit)
      panes.resource = alight.panes
      air.resource = alight.air
      panes.update()
      air.update()
    },
    setSun(x: number, y: number) {
      lights.uniforms.uSun.set([x, y, room.width, room.height])
    },
    /** `outside` is how bright the world behind the windows is. */
    setMood(
      seconds: number,
      level: number,
      shown: number,
      gain: number,
      outsideLight: number,
    ) {
      lights.uniforms.uMood.set([seconds, level, shown, gain])
      lights.uniforms.uFar[0] = outsideLight
    },
    /**
     * How far the room holds back for a fight. `dusk` is how far it still does where the
     * wave of a won room has not been yet, and null if there is no wave.
     */
    hold(part: number, wave: readonly number[], dusk: number | null) {
      lights.uniforms.uHeld = hasWonLight ? (dusk ?? part) : part
      lights.uniforms.uWave.set(wave)
    },
    /** Which color the room has as a whole, for its fights. */
    setHaze(haze: Haze) {
      lights.uniforms.uHaze.set(hazeOf(haze))
    },
    /** `settled` is how much of the light of this part of the castle has come to stay. */
    setArea(area: number, settled: number, isInWave: boolean) {
      lights.uniforms.uArea.set([area, settled, ...dustWay(area)])
      isLit = isInWave || settled > 0.01
      showWay()
    },
    setDoor(x: number, y: number, reach: number, dust: number) {
      lights.uniforms.uDoor.set([x, y, reach, dust])
    },
    setLights(all: readonly Light[]) {
      const { uLight, uGlow } = lights.uniforms
      uLight.fill(0)
      uGlow.fill(0)
      all.slice(0, LIGHTS.full).forEach((light, i) => {
        const { x, y, reach, color, strength } = light
        uLight.set([x, y, 1 / reach ** 2], i * 4)
        uGlow.set(
          color.map((value) => value * strength),
          i * 4,
        )
      })
    },
    /** Nothing in front ever hides one of these. */
    setBodies(bodies: readonly Body[]) {
      const { uBody } = lights.uniforms
      for (let i = 0; i < MOST_BODIES; i += 1) {
        const body = bodies[i]
        if (!body) uBody.set([1e5, 1e5, 1, 0], i * 4)
        else {
          const { x, y, width, height } = body
          const reach = Math.hypot(width, height) / 2 + 150
          uBody.set([x, y - height / 2, 1 / reach ** 2, 0], i * 4)
        }
      }
      lights.update()
    },
    /**
     * Puts all layers where they are seen from here. Pieces farther out of the
     * picture than `around` are left out.
     */
    look(camera: Camera, around: number) {
      const wayX = Math.max(0, room.width - STAGE_WIDTH)
      const wayY = Math.max(0, room.height - STAGE_HEIGHT)
      for (const name of LAYER_NAMES) {
        const { pace } = LAYERS[name]
        const layer = layers[name]
        layer.place.uniforms.uSpan.set([
          pace,
          wayX,
          wayY,
          name === "ground" ? 1 : 0,
        ])
        setPlace(layer, pace, camera, {
          x: STAGE_WIDTH / 2 + (camera.x - STAGE_WIDTH / 2) * pace,
          y: STAGE_HEIGHT / 2 + (camera.y - STAGE_HEIGHT / 2) * pace,
        })
      }
      inLight.view.visible = quality === "full"
      if (way === "lit" && tiles.size > 0) warm += 1
      setPlace(inLight, 1, camera, camera)
      for (const { mesh, layer, area } of tiles.values()) {
        const { position, scale } = layers[layer].view
        const left = area.x * scale.x + position.x
        const top = area.y * scale.y + position.y
        mesh.visible =
          left < STAGE_WIDTH + around &&
          top < STAGE_HEIGHT + around &&
          left + area.width * scale.x > -around &&
          top + area.height * scale.y > -around
      }
      for (const part of ["sky", "land"] as const) {
        // In a very wide room it goes slower, or it would end.
        const pace = Math.min(
          FAR_PACE[part],
          (FAR.width - STAGE_WIDTH - 280) / (wayX || 1),
          (FAR.height - STAGE_HEIGHT - 120) / (wayY || 1),
        )
        setPlace(
          outsides[part],
          FAR_PACE[part],
          camera,
          {
            x: FAR.width / 2 + (camera.x - room.width / 2) * pace * farFlip,
            y: FAR.height / 2 + (camera.y - room.height / 2) * pace,
          },
          farFlip,
        )
      }
      cutAll()
    },
  }
}
