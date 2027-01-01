import { Container } from "pixi.js"
import type { FoeName } from "@/src/sim/foes"
import { CELL, cellAt } from "@/src/sim/grid"
import { type Hat, HAT_HEIGHT } from "@/src/sim/quirks/hatLover"
import { isDart } from "@/src/sim/spells/paperDart"
import { coronet, DARK_GOLD, GOLD } from "../champions/dress"
import { foeGlasses } from "../foes/index"
import { disc } from "../foes/pieces"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import { createSpring } from "../spring"
import type { QuirkLook } from "./look"

/*
 * Each foe leaves a hat of its own. All sit with their brim at 0, 0, and are
 * about as wide as the box in which the rules let them be hit.
 */

const brim = (color: string, wide = 27): Shape => ({
  points: [-wide, 3, -wide + 3, -4, wide - 3, -4, wide, 3, 0, 6],
  colors: [color],
  light: 1.1,
  outer: 4,
})
const half = (x: number) => (x < 0 ? 0 : 1)

type Colors = readonly string[]
const SHAPES: Readonly<Record<FoeName, (colors: Colors) => Glass>> = {
  /** The hoop of a racket, with its strings. */
  battledore: ([wood, light, string, grip]) => [
    {
      points: [-23, -2, -21, -20, -8, -31, 8, -31, 21, -20, 23, -2],
      colors: [wood, light],
      outer: 4,
      light: 1.1,
      cut: half,
    },
    {
      points: [-14, -3, -13, -16, -5, -23, 5, -23, 13, -16, 14, -3],
      colors: [string],
      outer: 3,
      light: 1.2,
      cut: (x, y) => Math.floor((x + 14) / 9.4) + 3 * Math.floor(-y / 9),
    },
    brim(grip, 27),
  ],
  /** A nightcap that a book was put away in. */
  biter: ([a, b, , gold]) => [
    {
      points: [
        -20, 0, -17, -16, -4, -27, 14, -28, 30, -16, 27, -11, 17, -13, 20, 0,
      ],
      colors: [a, b],
      outer: 4,
      light: 1.1,
      cut: (x) => Math.floor(x / 11) + 4,
    },
    brim(b, 24),
    disc(30, -11, 5.5, 5.5, gold, { outer: 3, light: 1.3 }),
  ],
  /** The top of a tower. */
  buttress: ([a, , , , b]) => [
    {
      points: [
        -22, 2, -22, -26, -12, -26, -12, -18, -5, -18, -5, -26, 5, -26, 5, -18,
        12, -18, 12, -26, 22, -26, 22, 2,
      ],
      colors: [a, b],
      isSharp: true,
      outer: 4,
      light: 1.1,
      cut: (x, y) => half(x) + (y < -10 ? 0 : 1),
    },
  ],
  /** A candlestick, still warm. */
  candleback: ([a, wax, gold, , flame]) => [
    brim(gold, 24),
    {
      points: [-9, -3, -9, -22, 9, -24, 9, -3],
      colors: [wax],
      outer: 4,
      light: 1.15,
    },
    {
      points: [0, -42, 6, -31, 2, -24, -4, -25, -6, -32],
      colors: [flame ?? a],
      outer: 2,
      light: 1.6,
    },
  ],
  /** A paper crown out of a cracker, as he would. */
  cousin: ([a, b]) => [
    {
      points: [-24, 0, -28, -24, -15, -13, 0, -30, 15, -13, 28, -24, 24, 0],
      colors: [a, b ?? a],
      isSharp: true,
      outer: 4,
      light: 1.2,
      cut: (x) => Math.floor((x + 28) / 14),
    },
    brim(b ?? a, 25),
  ],
  /** A dandelion that hasn't lost its hair yet. */
  dandelord: ([white, , leaf, , gold]) => [
    {
      points: [
        0, -46, 9, -39, 20, -38, 21, -27, 27, -18, 18, -11, 0, -8, -18, -11,
        -27, -18, -21, -27, -20, -38, -9, -39,
      ],
      colors: [white],
      isSharp: true,
      outer: 4,
      light: 1.2,
      cut: (x, y) => Math.floor(((Math.atan2(y + 24, x) + Math.PI) / 6.3) * 7),
    },
    disc(0, -23, 7, 7, gold, { outer: 3, light: 1.3 }),
    {
      points: [
        -29, 1, -18, -12, -10, -5, 0, -14, 10, -5, 18, -12, 29, 1, 12, 5, 0, 2,
        -12, 5,
      ],
      colors: [leaf],
      isSharp: true,
      outer: 4,
      light: 1.1,
    },
  ],
  /** The hat of its office, with the badge. */
  crumbailiff: ([, , baize, gold]) => [
    {
      points: [-24, 0, -20, -22, 0, -29, 20, -23, 24, 0],
      colors: [baize],
      outer: 4,
      light: 1.1,
      cut: half,
    },
    brim(baize, 31),
    disc(2, -13, 7, 7, gold, { outer: 3, light: 1.3 }),
  ],
  dingle: ([a, , b, gold]) => [
    {
      points: [
        -20, 0, -26, -20, -34, -15, -26, -30, -10, -22, 0, -36, 10, -22, 26,
        -30, 34, -15, 26, -20, 20, 0,
      ],
      colors: [a, b],
      outer: 4,
      light: 1.1,
      cut: (x) => Math.floor((x + 36) / 18),
    },
    brim(b, 23),
    disc(-34, -12, 5, 5, gold, { outer: 3, light: 1.3 }),
    disc(34, -12, 5, 5, gold, { outer: 3, light: 1.3 }),
  ],
  /** Its bonnet, with both ears still in it. */
  eavesdropper: ([a, b, blush, , sky]) => [
    ...[-1, 1].map((way) => ({
      points: [
        way * 8,
        -14,
        way * 14,
        -36,
        way * 29,
        -45,
        way * 32,
        -26,
        way * 20,
        -10,
      ],
      colors: [way < 0 ? a : b],
      outer: 4,
      light: 1.1,
    })),
    {
      points: [-23, 0, -19, -16, 0, -25, 19, -16, 23, 0],
      colors: [sky, "#c8efff"],
      outer: 4,
      light: 1.1,
      cut: (x) => Math.floor((x + 23) / 12),
    },
    brim(blush, 26),
  ],
  /** A nightcap, that has slept in many beds. */
  fortywink: ([, , , cap, white]) => [
    {
      points: [
        -22, 0, -20, -16, -4, -29, 16, -30, 33, -14, 24, -12, 14, -17, 22, 0,
      ],
      colors: [cap, white],
      outer: 4,
      light: 1.1,
      cut: (_, y) => Math.floor(-y / 9),
    },
    brim(white, 25),
    disc(32, -10, 6.5, 6.5, white, { outer: 3, light: 1.2 }),
  ],
  /** The end of a glove's finger, inky from all the pages. */
  hushpuppet: ([linen, , cuff, ink]) => [
    {
      points: [-15, 0, -16, -22, -9, -36, 9, -36, 16, -22, 15, 0],
      colors: [linen, ink],
      outer: 4,
      light: 1.1,
      cut: (_, y) => (y < -21 ? 1 : 0),
    },
    brim(cuff, 25),
  ],
  /** A lampshade, as it is worn late at a party. */
  lumbago: ([silk, light, brass]) => [
    {
      points: [-27, 0, -14, -27, 14, -27, 27, 0],
      colors: [silk, light, silk],
      isSharp: true,
      outer: 4,
      light: 1.1,
      cut: (x, y) => Math.floor((x / (1 - y * -0.018) + 27) / 18),
    },
    brim(brass, 29),
  ],
  /** Its sleeve, which was too large for it in the end. */
  rubric: ([rubber, , blue, card]) => [
    {
      points: [-17, 0, -11, -29, 21, -29, 15, 0],
      colors: [blue, card],
      outer: 4,
      light: 1.1,
      cut: (_, y) => (y > -20 && y < -10 ? 1 : 0),
    },
    brim(rubber, 25),
  ],
  /** A hinge with the knob on it. */
  circumspect: ([steel, plum, gold]) => [
    {
      points: [-6, -16, -8, -31, 0, -35, 8, -31, 6, -16],
      colors: [steel],
      outer: 4,
      light: 1.1,
      cut: half,
    },
    {
      points: [-21, 1, -19, -12, -8, -20, 8, -20, 19, -12, 21, 1],
      colors: [plum],
      outer: 4,
      light: 1.1,
    },
    brim(gold, 26),
  ],
  /** A wig, with a curl at each side. */
  gavelkind: ([, , wig]) => [
    {
      points: [-25, 2, -26, -13, -13, -26, 0, -23, 13, -26, 26, -13, 25, 2],
      colors: [wig, "#f4dcb8"],
      outer: 4,
      light: 1.1,
      cut: half,
    },
    disc(-26, 0, 8, 7, wig, { outer: 3, light: 1.1 }),
    disc(26, 0, 8, 7, wig, { outer: 3, light: 1.1 }),
  ],
  /** A small cushion of patches with a button, and a fluff of down that got out. */
  eiderdowager: ([a, b, c, gold]) => [
    disc(-23, -20, 9, 8, "#fff6dc", { outer: 3, light: 1.2 }),
    {
      points: [
        -27, -1, -23, -12, -28, -25, -12, -22, 0, -25, 12, -22, 28, -25, 23,
        -12, 27, -1, 12, -3, 0, 1, -12, -3,
      ],
      colors: [a, b ?? a, c ?? a],
      outer: 4,
      light: 1.1,
      cut: (x, y) => half(x) + (y < -13 ? 1 : 0),
    },
    disc(0, -13, 5.5, 5.5, gold ?? a, { outer: 3, light: 1.4 }),
  ],
  /** Another fur hat, for on top of a hat, and a small drawer in it. */
  tallboyar: ([wood, fur, gold]) => [
    {
      points: [-23, 1, -25, -18, -29, -38, 0, -42, 29, -38, 25, -18, 23, 1],
      colors: [fur, "#6c4a82"],
      outer: 4,
      light: 0.9,
      cut: half,
    },
    {
      points: [-15, -6, -15, -22, 15, -22, 15, -6],
      colors: [wood],
      isSharp: true,
      outer: 3,
      light: 1.1,
    },
    disc(-7, -14, 3, 3, gold, { outer: 2, light: 1.4 }),
    disc(7, -14, 3, 3, gold, { outer: 2, light: 1.4 }),
  ],
  /** The dome of a dinner for one. */
  butlerfly: ([, plum, , bow, metal]) => [
    disc(0, -31, 5, 5, bow, { outer: 3, light: 1.3 }),
    {
      points: [-23, -4, -20, -18, -10, -27, 10, -27, 20, -18, 23, -4],
      colors: [metal],
      outer: 4,
      light: 1.25,
    },
    brim(plum, 27),
  ],
  /** A little weight, which is quite enough for a hat. */
  /** A stovepipe that got shorter. */
  bridegone: ([, lining, flower, pipe]) => [
    {
      points: [-15, -3, -16, -22, -20, -38, 8, -42, 13, -20, 15, -3],
      colors: [pipe, flower],
      outer: 4,
      light: 1.15,
      cut: (_, y) => (y > -11 ? 1 : 0),
    },
    brim(lining, 25),
  ],
  /** His nightcap, with the crown on it. */
  insomniarch: ([, brass, cap, , gold]) => [
    {
      points: [
        -16, -3, -13, -22, -2, -38, 16, -42, 31, -30, 35, -14, 28, -13, 22, -26,
        10, -28, 15, -14, 16, -3,
      ],
      colors: [cap],
      outer: 4,
      light: 1.15,
    },
    disc(32, -11, 6, 6, gold, { outer: 3.5, light: 1.2 }),
    {
      points: [-18, 0, -21, -15, -10, -8, 0, -18, 10, -8, 21, -15, 18, 0],
      colors: [brass],
      outer: 4,
      light: 1.2,
    },
  ],
  hundredwight: ([iron, , brass, moon]) => [
    disc(0, -30, 9, 8, brass, { outer: 4, light: 1.2 }),
    {
      points: [-25, 0, -21, -15, -14, -24, 14, -24, 21, -15, 25, 0],
      colors: [iron],
      outer: 4,
      light: 1.1,
    },
    disc(0, -12, 5, 5, moon, { outer: 3, light: 1.5 }),
  ],
  /** What is left of a wish: a saucer with a small flame. */
  glimmer: ([a, b]) => [
    {
      points: [0, -34, 9, -17, 5, -5, -5, -5, -9, -17],
      colors: [a, b ?? a],
      outer: 3,
      light: 1.6,
      cut: half,
    },
    brim(b ?? a, 22),
  ],
  /** The lid of a soup bowl, with its knob. */
  tureen: ([china, , blue, gold]) => [
    disc(0, -29, 6, 5, gold, { outer: 3, light: 1.3 }),
    {
      points: [-25, 0, -20, -15, -8, -23, 8, -23, 20, -15, 25, 0],
      colors: [china],
      outer: 4,
      light: 1.15,
    },
    brim(blue, 27),
  ],
  /** The top of a pair of bellows, with its folds. */
  huffkin: ([a, b, c, d]) => [
    {
      points: [
        -21, 0, -25, -7, -18, -13, -22, -20, -12, -29, 12, -29, 22, -20, 18,
        -13, 25, -7, 21, 0,
      ],
      colors: [a, b ?? a],
      outer: 4,
      light: 1.1,
      cut: (_, y) => Math.floor(-y / 9),
    },
    brim(c ?? a, 27),
    disc(0, -33, 7, 6, d ?? c ?? a, { outer: 3, light: 1.3 }),
  ],
  /** A page, folded twice. */
  /** The lid of its pipe, that never sat quite straight. */
  inglecrook: ([enamel, light, brass, tin]) => [
    {
      points: [-9, -12, -8, -30, 9, -30, 10, -12],
      colors: [tin],
      isSharp: true,
      outer: 3.5,
      light: 1.1,
    },
    {
      points: [-22, -26, 0, -44, 24, -30],
      colors: [brass],
      outer: 4,
      light: 1.2,
    },
    {
      points: [-24, 0, -20, -13, 20, -13, 24, 0],
      colors: [enamel, light],
      outer: 4,
      light: 1.1,
      cut: half,
    },
    brim(brass, 28),
  ],
  leaflet: ([a, b, white]) => [
    {
      points: [-27, 3, 0, -33, 27, 3],
      colors: [a, white],
      isSharp: true,
      outer: 4,
      light: 1.15,
      cut: half,
    },
    {
      points: [-27, 4, -23, -7, 23, -7, 27, 4],
      colors: [b],
      isSharp: true,
      outer: 3.5,
      light: 1.1,
    },
  ],
  /** A boot, the wrong way up. The other one is still missing. */
  lonesole: ([a, b, tan, , cream]) => [
    {
      points: [
        -17, 0, -19, -24, -17, -37, 22, -37, 33, -31, 32, -21, 15, -17, 17, 0,
      ],
      colors: [a, b],
      outer: 4,
      light: 1.1,
      cut: (_, y) => (y < -19 ? 0 : 1),
    },
    {
      points: [-20, -35, -20, -43, 34, -43, 36, -35],
      colors: [tan],
      isSharp: true,
      outer: 3.5,
      light: 1.15,
    },
    brim(cream, 24),
  ],
  /** The lid of its box, with the bow. Nobody has seen the hat. */
  hatboa: ([down, a, , ribbon]) => [
    {
      points: [-25, 0, -22, -17, -10, -21, 10, -21, 22, -17, 25, 0],
      colors: [a],
      outer: 4,
      light: 1.1,
    },
    {
      points: [-4, 0, -4, -21, 4, -21, 4, 0],
      colors: [ribbon],
      isSharp: true,
      outer: 3,
      light: 1.2,
    },
    {
      points: [0, -23, -15, -33, -14, -20, 0, -23, 14, -20, 15, -33],
      colors: [ribbon],
      isSharp: true,
      outer: 3.5,
      light: 1.25,
    },
    brim(down, 27),
  ],
  /** Half a window. It lets the rain in. */
  skylurk: ([cream, copper, moon]) => [
    {
      points: [-24, 0, -22, -17, -12, -29, 0, -33, 12, -29, 22, -17, 24, 0],
      colors: [copper],
      outer: 4,
      light: 1.1,
    },
    {
      points: [-16, -2, -14, -14, -7, -23, 0, -25, 7, -23, 14, -14, 16, -2],
      colors: [moon, cream],
      outer: 3,
      light: 1.3,
      cut: half,
    },
    brim(copper, 27),
  ],
  /** A seal the wrong way up, and a feather that is still wet. */
  notarantula: ([wax, vellum, brass, ink]) => [
    {
      points: [2, -14, 6, -32, 18, -48, 30, -52, 26, -36, 14, -18, 8, -10],
      colors: [ink],
      outer: 4,
      light: 1.25,
    },
    {
      points: [-16, -4, -19, -18, -8, -27, 8, -26, 19, -16, 15, -4],
      colors: [wax],
      outer: 4,
      light: 1.15,
    },
    {
      points: [-17, -10, 17, -10, 17, -4, -17, -4],
      colors: [vellum, brass],
      outer: 3,
      light: 1.2,
    },
  ],
  /** The one that blew under the bed, with somebody's tag on it. */
  nobody: ([a, b, band]) => [
    {
      points: [-18, -4, -20, -24, -14, -36, 0, -32, 13, -37, 20, -22, 18, -4],
      colors: [a, b ?? a],
      outer: 4,
      light: 1.1,
      cut: (x) => (x < 0 ? 0 : 1),
    },
    {
      points: [-19, -4, -19, -11, 19, -11, 19, -4],
      colors: [band ?? a],
      isSharp: true,
      outer: 3,
      light: 1.25,
    },
    brim(b ?? a, 34),
  ],
  /** A small stone with a round top, and a daisy that has come up on it. */
  stenotaph: ([a, b, gold, white]) => [
    {
      points: [-19, 0, -19, -22, -13, -34, 0, -39, 13, -34, 19, -22, 19, 0],
      colors: [a, b ?? a],
      outer: 4,
      light: 1.1,
      cut: (_, y) => (y < -17 ? 0 : 1),
    },
    brim(b ?? a, 26),
    disc(-6, -42, 6, 6, white ?? a, { outer: 3, light: 1.3 }),
    disc(-6, -42, 2.6, 2.6, gold ?? a, { outer: 1.5, light: 1.4 }),
  ],
  moonbob: ([a, sky, moon]) => [
    {
      points: [-19, 0, -14, -20, 2, -44, 13, -20, 19, 0],
      colors: [sky, a],
      outer: 4,
      light: 1,
      cut: (_, y) => Math.floor(-y / 15),
    },
    brim(a, 25),
    disc(1, -17, 6.5, 6.5, moon, { outer: 3, light: 1.4 }),
  ],
  /** A mortarboard: it has read a lot. */
  omnibus: ([a, b, c]) => [
    {
      points: [-16, 3, -16, -14, 16, -14, 16, 3],
      colors: [a],
      outer: 4,
      light: 1,
    },
    {
      points: [-31, -15, 0, -25, 31, -15, 0, -6],
      colors: [b, a],
      isSharp: true,
      outer: 4,
      light: 1.1,
      cut: half,
    },
    {
      points: [22, -16, 26, -16, 28, 1, 21, 1],
      colors: [c],
      outer: 2.5,
      light: 1.3,
    },
  ],
  overdue: ([a, , b, paper]) => [
    {
      points: [-17, 0, -19, -33, 19, -33, 17, 0],
      colors: [a, b],
      outer: 4,
      light: 1,
      cut: half,
    },
    {
      points: [-18, -4, -18, -12, 18, -12, 18, -4],
      colors: [paper],
      isSharp: true,
      outer: 3,
      light: 1.2,
    },
    brim(a, 28),
  ],
  /** The cushion that was on it, with its tassels. */
  pewter: ([, , velvet, gold]) => [
    {
      points: [-29, -2, -31, -12, -20, -23, 20, -23, 31, -12, 29, -2, 0, 3],
      colors: [velvet],
      outer: 4,
      light: 1.15,
      cut: half,
    },
    disc(0, -14, 5, 4, gold, { outer: 2.6, light: 1.4 }),
    disc(-30, 0, 5, 6, gold, { outer: 3, light: 1.2 }),
    disc(30, 0, 5, 6, gold, { outer: 3, light: 1.2 }),
  ],
  puddlewick: ([a, b, flame]) => [
    {
      points: [-21, 0, -19, -15, -8, -25, 8, -25, 19, -15, 21, 0],
      colors: [a, b],
      outer: 4,
      light: 1.1,
      cut: (x) => Math.floor((x + 21) / 14),
    },
    {
      points: [0, -37, 5, -29, 0, -23, -5, -29],
      colors: [flame],
      outer: 2.5,
      light: 1.5,
    },
    brim(b, 26),
  ],
  /** A funnel. */
  /** What is left of the toe. */
  sockdolager: ([cloth, cream, toe]) => [
    {
      points: [-21, 0, -19, -18, -8, -30, 10, -32, 25, -24, 24, -12, 20, 0],
      colors: [cloth, cream, toe],
      outer: 4,
      light: 1.2,
      cut: (_, y) => (y > -10 ? 0 : y > -20 ? 1 : 2),
    },
    brim(cream, 25),
  ],
  /** A ball of glass, with what is left of the rod. */
  rodomontade: ([copper, glass, light]) => [
    {
      points: [-4, -18, -3, -44, 0, -52, 3, -44, 4, -18],
      colors: [copper],
      outer: 4,
      light: 1.2,
    },
    disc(0, -14, 15, 13, glass, { outer: 4, light: 1.2 }),
    disc(5, -19, 4, 3, light, { outer: 0, light: 1.4 }),
    brim(copper, 25),
  ],
  slipsmith: ([copper, tin, , , gold]) => [
    {
      points: [-4, -20, -3, -45, 6, -45, 6, -20],
      colors: [tin],
      isSharp: true,
      outer: 3.5,
      light: 1.2,
    },
    {
      points: [-27, 0, -6, -24, 8, -24, 27, 0],
      colors: [copper, tin],
      outer: 4,
      light: 1.1,
      cut: half,
    },
    brim(gold, 28),
  ],
  /** An ink pot, turned over. */
  sloshpot: ([a, b, c]) => [
    {
      points: [-18, 0, -18, -21, -9, -27, 9, -27, 18, -21, 18, 0],
      colors: [b, a],
      outer: 4,
      light: 1.05,
      cut: (_, y) => (y < -13 ? 0 : 1),
    },
    brim(a, 26),
    {
      points: [6, -20, 24, -47, 26, -28, 13, -17],
      colors: [c],
      outer: 3,
      light: 1.2,
    },
  ],
  /** The thimble that it wore as a crown. */
  tapewyrm: ([, jade, , brass]) => [
    {
      points: [-20, 0, -15, -26, -7, -34, 7, -34, 15, -26, 20, 0],
      colors: [brass, "#ffd870"],
      outer: 4,
      light: 1.2,
      cut: (x, y) => (Math.floor(x / 11) + Math.floor(y / 11)) & 1,
    },
    brim(jade, 25),
  ],
  /** What is left of a crown. */
  tollcrab: ([a, gold]) => [
    {
      points: [-24, 3, -28, -26, -13, -14, 0, -34, 13, -14, 28, -26, 24, 3],
      colors: [gold, a],
      isSharp: true,
      outer: 4,
      light: 1.3,
      cut: (x) => Math.floor((x + 28) / 14),
    },
    disc(0, -7, 5, 5, "#6fd3ff", { outer: 3, light: 1.4 }),
  ],
  /** Two tall ears, and the clasp of a purse between them. */
  vespergilt: ([plum, gilt, ivory]) => [
    {
      points: [-22, 0, -30, -34, -10, -14, 0, -19, 10, -14, 30, -34, 22, 0],
      colors: [plum],
      outer: 4,
      light: 1.2,
      cut: half,
    },
    brim(gilt, 25),
    disc(0, -6, 5.5, 5.5, ivory ?? gilt, { outer: 3, light: 1.2 }),
  ],
  /** Three pipes of an organ, on a band. */
  treble: ([a, b, c]) => [
    {
      points: [-22, -2, -22, -24, -8, -24, -8, -2],
      colors: [b ?? a],
      isSharp: true,
      outer: 3.5,
      light: 1.1,
    },
    {
      points: [8, -2, 8, -30, 22, -30, 22, -2],
      colors: [b ?? a],
      isSharp: true,
      outer: 3.5,
      light: 1.1,
    },
    {
      points: [-8, -2, -8, -44, 8, -44, 8, -2],
      colors: [a],
      isSharp: true,
      outer: 3.5,
      light: 1.25,
      cut: half,
    },
    brim(c ?? a, 25),
  ],
  /** An egg cup, turned over. */
  yolkel: ([, , china, cape]) => [
    {
      points: [-6, -20, -5, -30, -17, -36, 17, -36, 5, -30, 6, -20],
      colors: [china],
      outer: 3.5,
      light: 1.15,
    },
    {
      points: [-25, 0, -23, -13, -10, -23, 10, -23, 23, -13, 25, 0],
      colors: [china],
      outer: 4,
      light: 1.15,
    },
    brim(cape, 27),
  ],
}
/** What a champion had on, and larger than all hats. */
const crown = coronet(58, 42, 5, "#c86aff")
const foeHats = Object.fromEntries(
  (Object.keys(SHAPES) as FoeName[]).map((name) => [
    name,
    SHAPES[name](foeGlasses[name].splinters),
  ]),
) as Record<FoeName, Glass>
const hatGlass: Readonly<Record<Hat, Glass>> = { ...foeHats, crown }

const splintersOf = (hat: Hat) =>
  hat === "crown" ? [GOLD, DARK_GOLD] : foeGlasses[hat].splinters

const LEAST_APART = 6
const LANDS_STEPS = 16
const FLIES_STEPS = 80

type Worn = { name: Hat; view: Container; age: number }
type Lost = {
  view: Container
  vx: number
  vy: number
  spin: number
  age: number
}

export const hatLover: QuirkLook = ({ burst }) => {
  preloadGlass(Object.values(hatGlass))
  const tower = new Container()
  const flying = new Container()
  const before = new Container({ children: [tower, flying] })
  let worn: Worn[] = []
  let lost: Lost[] = []
  let losses = 0
  const sway = createSpring(0, { stiffness: 0.09, damping: 0.86 })

  return {
    before,
    step({ odd, hero, events, freeze }) {
      const names = odd.hats?.worn ?? []
      // What it wears is told by the rules: the rest falls off here.
      const isChanged = () => {
        const last = worn.at(-1)
        return !!last && last.name !== names[worn.length - 1]
      }
      while (worn.length > names.length || isChanged()) {
        const top = worn.pop()
        if (!top) break
        const { x, y } = before.toLocal({ x: 0, y: 0 }, top.view)
        flying.addChild(top.view)
        top.view.position.set(x, y)
        losses += 1
        lost.push({
          view: top.view,
          vx: ((losses * 5) % 11) - 5 - hero.facing * 2,
          vy: -9 - (losses % 3) * 2,
          spin: (losses % 2 ? 1 : -1) * 0.14,
          age: 0,
        })
      }
      for (const name of names.slice(worn.length)) {
        const { view } = createPart(hatGlass[name])
        tower.addChild(view)
        worn.push({ name, view, age: 0 })
      }
      for (const { type } of events) {
        if (type === "hatOn") sway.kick(0.06)
        if (type === "land") sway.kick(0.08)
        if (type === "hatsOff") sway.kick(-0.14)
      }
      if (freeze > 0) return
      sway.step(hero.vx * -0.009)
      for (const one of worn) {
        one.age += 1
        if (one.age === LANDS_STEPS - 4) {
          const at = before.toLocal({ x: 0, y: 0 }, one.view)
          burst(at, {
            count: 6,
            colors: splintersOf(one.name),
            speed: 4,
            size: 16,
          })
        }
      }
      for (const one of lost) {
        one.age += 1
        one.vy = Math.min(5, one.vy + 0.5)
        one.view.x += one.vx
        one.view.y += one.vy
        one.view.rotation += one.spin
        one.view.alpha = Math.min(1, (FLIES_STEPS - one.age) / 20)
        if (one.age >= FLIES_STEPS) one.view.destroy()
      }
      lost = lost.filter(({ age }) => age < FLIES_STEPS)
    },
    draw(run, alpha, { crown }) {
      const { rooms, at, hero } = run
      tower.visible = worn.length > 0 && !isDart(run)
      tower.position.set(crown.x, crown.y + 9)
      tower.rotation = crown.turn
      tower.scale.x = hero.facing
      // Under a low ceiling they are pressed together.
      const { grid } = rooms[at]
      const column = Math.floor(crown.x / CELL)
      let row = Math.floor(crown.y / CELL)
      while (row >= 0 && cellAt(grid, column, row) === "empty") row -= 1
      const room = crown.y - (row + 1) * CELL - 30
      const apart = Math.max(
        LEAST_APART,
        Math.min(HAT_HEIGHT, room / Math.max(1, worn.length)),
      )
      const bend = Math.max(-0.05, Math.min(0.05, sway.now()))
      let x = 0
      let y = 0
      worn.forEach(({ view, age }, i) => {
        const falls = Math.max(0, 1 - (age + alpha) / LANDS_STEPS)
        view.position.set(x, y - falls * falls * 150)
        view.rotation =
          bend * i * hero.facing + (i % 2 ? 0.07 : -0.07) + falls * 4
        view.scale.set(1.05)
        x += bend * i * hero.facing * apart * 0.6 + (i % 2 ? 1.5 : -1.5)
        y -= apart
      })
    },
  }
}
