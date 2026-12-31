import {
  BufferImageSource,
  defaultFilterVert,
  Filter,
  GlProgram,
  UniformGroup,
} from "pixi.js"
import type { Alight } from "./alight"
import { AIR_COLUMNS, AIR_ROWS, type Painted, SMALLER } from "./paint"
import type { Quality } from "./quality"
import { HEIGHT, WIDTH } from "./room"
import { MOST_PANES } from "./sheet"

/** Something that throws light on the glass around it. */
export type Light = Readonly<{
  x: number
  y: number
  reach: number
  /** Red, green and blue, from 0 to 1. */
  color: readonly [number, number, number]
  strength: number
}>

/** How many lights there are at most. */
const LIGHTS: Readonly<Record<Quality, number>> = { full: 6, simple: 2 }
/** How high the lights are over the glass. */
const LIGHT_HEIGHT = 64

/** How wide the edge of the light is that comes in with the hero. */
const FRONT = 300

/** Pixi looks for this to know which language it is. */
const VERSION = "#version 300 es\n"

const fragmentOf = (quality: Quality) => `${VERSION}
in vec2 vTextureCoord;
out vec4 finalColor;
uniform vec4 uInputSize;
uniform sampler2D uGlass;
uniform highp sampler2D uDetail;
uniform sampler2D uPanes;
uniform sampler2D uAir;
uniform vec4 uFrame;
uniform vec4 uMood;
uniform vec4 uDoor;
uniform vec2 uSun;
uniform vec4 uLight[${LIGHTS.full}];
uniform vec4 uColor[${LIGHTS.full}];

void main() {
  // Where it is on the stage, in its pixels
  vec2 at = (vTextureCoord * uInputSize.xy + uFrame.xy) * uFrame.z;
  vec2 size = vec2(${WIDTH}., ${HEIGHT}.);
  if (at.x < 0. || at.y < 0. || at.x >= size.x || at.y >= size.y) {
    finalColor = vec4(0.);
    return;
  }
  vec2 part = at / size;
  float time = uMood.x;
  vec4 glass = texture(uGlass, part);
  vec4 detail = texelFetch(uDetail, ivec2(at), 0);
  int id = int(detail.b * 255. + .5) + int(detail.a * 255. + .5) * 256;
  vec4 pane = texelFetch(uPanes, ivec2(id & 127, id >> 7), 0);

  // What is lit breathes a little, each pane in its own time.
  float breath = .96 + .05 * sin(time * 1.1 + pane.a * 40.);
  float lit = max(pane.r * uMood.y, pane.g) * breath;
  float bright = mix(pane.b, 1.08, lit) + pane.g * .35;
  vec3 color = glass.rgb * mix(1., bright, glass.a);
  vec3 tint = glass.rgb / max(max(glass.r, max(glass.g, glass.b)), .16);

  // Beams in the air, and the color that they spill on what they fall on
  vec4 air = texture(uAir, part);
  float angle = (at.x - uSun.x) / (at.y - uSun.y);
  float shaft = .66 + .34 * sin(angle * 46. + time * .35) * sin(angle * 19. - time * .22);
  // Colors mix to gray on their way: this brings them out again.
  vec3 beam = max(mix(vec3(dot(air.rgb, vec3(.333))), air.rgb, 2.4), 0.) * uMood.y * uMood.w;
  color += beam * mix(.8 * shaft + .12 * tint * glass.a, shaft * (2.2 * tint + 1.4) * glass.a, air.a);

  ${
    quality === "full"
      ? `// Dust hangs in the beams, and is seen where they are bright.
  vec2 drift = at / 62. + vec2(time * .09, sin(time * .11) * .5 - time * .05);
  vec2 cell = floor(drift);
  vec2 any = fract(sin(vec2(dot(cell, vec2(127.1, 311.7)), dot(cell, vec2(269.5, 183.3)))) * 43758.5453);
  vec2 off = (drift - cell - .25 - .5 * any - .14 * sin(time * (.3 + any) + any.yx * 6.3)) * 62.;
  float mote = smoothstep(2.6 + 2. * any.x, .6, length(off)) * (.55 + .45 * sin(time * (.6 + any.x) + any.y * 40.));
  color += (beam + .25 * dot(beam, vec3(1.))) * mote * (1. - air.a) * uDoor.w;`
      : ""
  }

  vec2 slope = texture(uDetail, part).rg - .5;
  vec3 normal = normalize(vec3(slope * 2.4, 1.));
  for (int i = 0; i < ${LIGHTS[quality]}; i++) {
    vec2 to = uLight[i].xy - at;
    float fade = 1. - dot(to, to) * uLight[i].z;
    if (fade <= 0.) continue;
    fade *= fade;
    vec3 way = normalize(vec3(to, ${LIGHT_HEIGHT}.));
    float through = max(0., dot(normal, way)) * glass.a * .62;
    vec3 thrown = tint * tint * through;
    ${
      quality === "full"
        ? `float glint = max(0., dot(normal, normalize(way + vec3(0., 0., 1.))));
    glint *= glint; glint *= glint; glint *= glint; glint *= glint; glint *= glint;
    thrown += glint * mix(.8, .5, glass.a);`
        : ""
    }
    color += uColor[i].rgb * fade * thrown;
  }
  // Coming in, the light runs through the room from the door. What can be stood
  // on and what hurts is there ahead of it.
  float far = distance(at, uDoor.xy) - uDoor.z;
  if (far > -${FRONT}.) {
    float needed = smoothstep(.76, .84, pane.b);
    color *= mix(mix(.28, .85, needed), 1., smoothstep(0., -${FRONT}., far));
    color += glass.rgb * smoothstep(${FRONT / 2}., 0., abs(far + ${FRONT / 2}.)) * .45;
  }
  // Bright glass keeps its color: it gets no brighter than it can be shown.
  float most = max(color.r, max(color.g, color.b));
  if (most > .7) color *= (1. - .3 * exp((.7 - most) / .3)) / most;
  finalColor = vec4(color, 1.) * uMood.z;
}`

const sourceOf = (
  resource: Uint8Array<ArrayBuffer>,
  width: number,
  height: number,
  scaleMode: "linear" | "nearest" = "linear",
) =>
  new BufferImageSource({
    resource,
    width,
    height,
    format: "rgba8unorm",
    alphaMode: "no-premultiply-alpha",
    scaleMode,
  })

/** The two big maps of a room, as the graphics card has them. */
export const createRoomSources = ({
  glass,
  detail,
}: Pick<Painted, "glass" | "detail">) => ({
  glass: sourceOf(glass, WIDTH, HEIGHT),
  detail: sourceOf(detail, WIDTH, HEIGHT),
})
/** The small picture of a room. It is shown even smaller. */
export const createSmallSource = ({ small }: Painted) => {
  const source = sourceOf(small, WIDTH / SMALLER, HEIGHT / SMALLER)
  source.autoGenerateMipmaps = true
  return source
}
export type RoomSources = ReturnType<typeof createRoomSources>

const PANES_WIDE = Math.sqrt(MOST_PANES)

/** Shows the glass of a room, and all the light on it, in one go. */
export const createGlassFilter = () => {
  const uniforms = new UniformGroup({
    // What to add for the stage's pixels, and how many go into one on screen
    uFrame: { value: new Float32Array(4), type: "vec4<f32>" },
    // The time in seconds, how bright what is lit is, how much is shown, and
    // how bright the beams are
    uMood: { value: new Float32Array(4), type: "vec4<f32>" },
    // The door that the hero came in by, how far its light has run, and
    // how bright the dust is
    uDoor: { value: new Float32Array([0, 0, 1e5, 0]), type: "vec4<f32>" },
    uSun: { value: new Float32Array(2), type: "vec2<f32>" },
    uLight: {
      value: new Float32Array(LIGHTS.full * 4),
      type: "vec4<f32>",
      size: LIGHTS.full,
    },
    uColor: {
      value: new Float32Array(LIGHTS.full * 4),
      type: "vec4<f32>",
      size: LIGHTS.full,
    },
  })
  const panes = sourceOf(
    new Uint8Array(MOST_PANES * 4),
    PANES_WIDE,
    PANES_WIDE,
    "nearest",
  )
  const air = sourceOf(
    new Uint8Array(AIR_COLUMNS * AIR_ROWS * 4),
    AIR_COLUMNS,
    AIR_ROWS,
  )
  const nothing = sourceOf(new Uint8Array(4), 1, 1)

  const create = (quality: Quality) =>
    new Filter({
      glProgram: GlProgram.from({
        vertex: VERSION + defaultFilterVert,
        fragment: fragmentOf(quality),
        name: `glass-${quality}`,
        preferredFragmentPrecision: "highp",
      }),
      resources: {
        light: uniforms,
        uGlass: nothing,
        uDetail: nothing,
        uPanes: panes,
        uAir: air,
      },
      // While the screen shakes, some of the stage is outside of it.
      clipToViewport: false,
      resolution: "inherit",
    })
  const filters = { full: create("full"), simple: create("simple") }

  return {
    filters,
    showRoom({ glass, detail }: RoomSources) {
      for (const { resources } of Object.values(filters)) {
        resources.uGlass = glass
        resources.uDetail = detail
      }
    },
    showAlight(alight: Pick<Alight, "panes" | "air">) {
      panes.resource = alight.panes
      air.resource = alight.air
      panes.update()
      air.update()
    },
    setSun(x: number, y: number) {
      uniforms.uniforms.uSun.set([x, y])
    },
    /** `x` and `y` are where the filter's corner is on the stage. */
    setFrame(x: number, y: number, scale: number) {
      uniforms.uniforms.uFrame.set([x, y, 1 / scale, 0])
    },
    setMood(seconds: number, level: number, shown: number, gain: number) {
      uniforms.uniforms.uMood.set([seconds, level, shown, gain])
    },
    setDoor(x: number, y: number, reach: number, dust: number) {
      uniforms.uniforms.uDoor.set([x, y, reach, dust])
    },
    setLights(lights: readonly Light[]) {
      const { uLight, uColor } = uniforms.uniforms
      uLight.fill(0)
      uColor.fill(0)
      lights.slice(0, LIGHTS.full).forEach((light, i) => {
        const { x, y, reach, color, strength } = light
        uLight.set([x, y, 1 / reach ** 2], i * 4)
        uColor.set(
          color.map((value) => value * strength),
          i * 4,
        )
      })
      uniforms.update()
    },
  }
}
