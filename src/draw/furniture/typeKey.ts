import { Container } from "pixi.js"
import {
  ARM,
  armOf,
  KEY_HIGH as H,
  KEY_WIDTH as W,
  LETTER,
  wayOf,
} from "@/src/sim/furniture/typeKey"
import { allFurniture } from "@/src/sim/furniture"
import type { FurnitureKind } from "@/src/sim/furniture/piece"
import { strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import { dimmed } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lightOf } from "./ready"

const BRASS = ["#d8a440", "#c89434", "#e6b858"]
const STEEL = ["#7e8cb4", "#7280a8", "#8c9ac0"]
const CREAM = ["#fff0cc", "#f6e4bc"]
const INK = ["#33245a"]

/** Letters as strokes, each from -1 to 1 both ways. */
const LETTERS = {
  D: [
    [-0.6, -1, -0.6, 1],
    [-0.6, -1, 0.2, -0.9, 0.7, -0.3, 0.7, 0.3, 0.2, 0.9, -0.6, 1],
  ],
  E: [
    [-0.5, -1, -0.5, 1],
    [-0.5, -1, 0.6, -1],
    [-0.5, 0, 0.4, 0],
    [-0.5, 1, 0.6, 1],
  ],
  A: [
    [-0.75, 1, 0, -1, 0.75, 1],
    [-0.4, 0.3, 0.4, 0.3],
  ],
  R: [
    [-0.6, 1, -0.6, -1, 0.3, -1, 0.6, -0.5, 0.3, 0, -0.6, 0],
    [-0.1, 0, 0.7, 1],
  ],
  M: [[-0.8, 1, -0.7, -1, 0, 0.3, 0.7, -1, 0.8, 1]],
} as const
/** What it has been trying to write, from left to right. */
const WORDS = ["D", "E", "A", "R", "M", "E"] as const
type Letter = keyof typeof LETTERS
type Cut = Parameters<Parameters<typeof cutGlass>[0]>[0]

const write = (cut: Cut, letter: Letter, y: number, big: number) => {
  for (const stroke of LETTERS[letter]) {
    cut(
      limb(
        stroke.map((one, i) => one * big + (i % 2 ? y : 0)),
        [big * 0.17],
      ),
      { colors: INK, light: 0.45, lead: 1.5 },
    )
  }
}

/** 0, 0 is the middle of its foot. Its cap is flat, as it is stood on. */
const capOf = (letter: Letter) =>
  cutGlass((cut) => {
    cut(box(-15, -H * 0.5, 30, H * 0.5 + 16), { colors: STEEL, light: 0.5 })
    cut(
      [
        -W / 2,
        -H,
        W / 2,
        -H,
        W / 2,
        -H + 22,
        W / 2 - 14,
        -4,
        -W / 2 + 14,
        -4,
        -W / 2,
        -H + 22,
      ],
      { colors: BRASS, light: 0.9, cut: strips(0, 44), lead: 6 },
    )
    cut(ellipse(0, -H / 2 - 2, 25, 21, 24), {
      colors: CREAM,
      light: 1,
      lead: 4,
    })
    write(cut, letter, -H / 2 - 2, 12)
  })
/** Its letter at 0, 0, on an arm that comes from the right. */
const typeOf = (letter: Letter) =>
  cutGlass((cut) => {
    cut(limb([LETTER * 0.6, 0, ARM, 0], [9, 7]), {
      colors: STEEL,
      light: 0.72,
      cut: strips(0, 50),
      lead: 5,
    })
    cut(ellipse(ARM, 0, 15, 15, 16), { colors: BRASS, light: 0.8, lead: 4 })
    cut(box(-LETTER, -LETTER, LETTER * 2, LETTER * 2), {
      colors: STEEL,
      light: 0.82,
      cut: strips(Math.PI / 4, 38),
      lead: 6,
    })
    cut(box(-LETTER + 11, -LETTER + 11, LETTER * 2 - 22, LETTER * 2 - 22), {
      colors: CREAM,
      light: 0.98,
      lead: 4,
    })
    write(cut, letter, 0, LETTER * 0.5)
  })
const all = Object.keys(LETTERS) as Letter[]
const caps = Object.fromEntries(
  all.map((letter) => [letter, capOf(letter)]),
) as Record<Letter, ReturnType<typeof cutGlass>>
const types = Object.fromEntries(
  all.map((letter) => [letter, typeOf(letter)]),
) as Record<Letter, ReturnType<typeof cutGlass>>

export const typeKey: FurnitureLook = dimmed({
  glasses: [...Object.values(caps), ...Object.values(types)],
  create(piece, run) {
    const { homeX, homeY } = piece
    const keys = run.rooms[run.at].pieces
      .filter(({ kind }) => kind === piece.kind)
      .map((one) => one.homeX)
      .sort((a, b) => a - b)
    const letter = WORDS[keys.indexOf(homeX) % WORDS.length] ?? "E"
    const way = wayOf(piece, run)
    const cap = createPart(caps[letter]).view
    const type = createPart(types[letter]).view
    const { ledges }: FurnitureKind = allFurniture()[piece.kind]
    let was = piece.turn
    let now = piece.turn
    return {
      view: new Container({ children: [type, cap] }),
      trembling: [cap],
      step() {
        was = now
        now = piece.turn
      },
      draw(_, alpha) {
        const up = was + (now - was) * alpha
        const at = armOf(piece, way, up).letter
        type.position.set(at.x, at.y)
        // The arm comes from the hinge, and the letter stays upright at its end.
        type.scale.x = way
        type.rotation = (way * up * Math.PI) / 2
        const [{ y }] = ledges?.(piece, run) ?? [{ y: homeY - H }]
        cap.position.set(homeX, y + H)
      },
      lights: () =>
        piece.state === "" ? lightOf(piece, homeX, homeY - H, false) : [],
    }
  },
})
