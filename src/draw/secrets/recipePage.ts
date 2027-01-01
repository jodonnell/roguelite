import { Container } from "pixi.js"
import { ODDMENT_NAMES, type OddmentName } from "@/src/sim/secrets/names"
import { ALL_LINES, LINES, type Recipe } from "@/src/sim/secrets/recipe"
import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { line, ring, wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { STAGE_WIDTH } from "../stage"
import { words } from "../words"
import { OPAL, opalTint } from "./opal"
import { CHINA, GILT, MILK, TIMBER } from "./paint"
import { turns } from "@/src/draw/turns"

/*
 * What a small secret tells: a line of the soup, in a row of small round panes. It is
 * shorter than the page of the great window, as such a secret is quick itself.
 */

const LEAF = { deep: "#1c5a5c", high: "#e0ffb0", round: 6 }
const piece = (
  points: readonly number[],
  colors: readonly string[],
  more: Partial<Shape> = {},
): Shape => ({ points, colors, light: 1.12, outer: 3.2, inner: 1.8, ...more })

/** What stands for each line, about 40 wide. */
const pictures: Readonly<Record<OddmentName, Glass>> = {
  shadowJar: [
    piece(
      [-19, -8, 19, -8, 17, 12, 9, 20, -9, 20, -17, 12],
      ["#7a6ac8", "#6a5ab8"],
      {
        cut: (x) => (x < 0 ? 0 : 1),
        painted: { deep: "#241058", high: "#d0c0ff", round: 8 },
      },
    ),
    piece(box(-21, -14, 42, 7), ["#8a7ad8"], { isSharp: true }),
    piece(ellipse(0, -18, 5, 4, 10), ["#ffd564"], { painted: GILT }),
  ],
  fullCup: [
    piece([-18, -8, 18, -8, 14, 10, 6, 18, -6, 18, -14, 10], ["#eef2ff"], {
      painted: CHINA,
    }),
    piece([-16, -7, -8, -14, 8, -14, 16, -7, 0, -3], [OPAL[3], "#ffb868"], {
      light: 1.35,
      cut: (x) => (x < 0 ? 0 : 1),
    }),
  ],
  dizzyAunt: [
    piece(box(-16, -20, 32, 40), ["#ffd564", "#f0b040"], {
      isSharp: true,
      cut: (x) => (x < 0 ? 0 : 1),
      painted: GILT,
    }),
    piece(ellipse(0, 0, 11, 14, 18), ["#f0bfae"], {
      painted: {
        deep: "#a4587a",
        high: "#fff0d8",
        round: 7,
        strokes: [
          line([-7, -3, -4, -4, -1, -3], 2, { width: [1.4, 2, 1.4] }),
          line([1, -3, 4, -4, 7, -3], 2, { width: [1.4, 2, 1.4] }),
          line([-5, 7, 0, 7, 5, 7], 2.2, { width: [1.4, 2.2, 1.4] }),
        ],
      },
    }),
  ],
  porthole: [
    piece(box(-21, -13, 42, 27), ["#fff4d8", "#ffeabc"], {
      isSharp: true,
      cut: (x, y) => (y < 13 - Math.abs(x) ? 0 : 1),
      painted: { deep: "#a87aa0", high: "#ffffff", round: 7 },
    }),
    piece(ellipse(0, 1, 6, 6, 12), [OPAL[0]], { light: 1.4, painted: MILK }),
  ],
  shyPot: [
    piece(
      [-15, -6, 0, -11, 15, -6, 15, 8, 0, 22, -15, 8],
      ["#f4e4ff", "#d890d0"],
      {
        cut: (_, y) => (y < 2 ? 1 : 0),
        painted: { deep: "#7a3a88", high: "#ffffff", round: 8 },
      },
    ),
    ...[-1, 0, 1].map((way) =>
      piece(limb([way * 3, -9, way * 11, -22], [2.6, 4]), ["#7ac88a"], {
        painted: LEAF,
      }),
    ),
  ],
  heightMarks: [
    piece(
      [0, -21, 6, -10, 17, 2, 13, 17, 0, 21, -13, 17, -17, 2, -6, -10],
      ["#ffd98a", "#f5c070", "#ffe8b0"],
      {
        cut: (x) => (x < -6 ? 0 : x < 6 ? 1 : 2),
        painted: {
          deep: "#a85a50",
          high: "#fffbe0",
          round: 9,
          strokes: [line(ring(0, 6, 6, 10), 1.8, { strength: 0.6 })],
        },
      },
    ),
  ],
  hatTree: [
    piece(limb([0, 22, 1, 0, 0, -20], [2, 2, 1.4]), ["#7ac88a"], {
      painted: LEAF,
    }),
    ...[-14, -4, 6].flatMap((y, i) =>
      [-1, 1].map((way) =>
        piece(
          [0, y + 6, way * 8, y - 5, way * 18, y - 5, way * 12, y + 4],
          [i % 2 ? "#8ad89a" : "#6ac088"],
          { painted: LEAF },
        ),
      ),
    ),
  ],
  tableForTwo: [
    piece(
      [-20, -4, 20, -4, 14, 10, 6, 15, -6, 15, -14, 10],
      [OPAL[4], "#f4f8ff"],
      {
        cut: (x) => (x < 3 ? 1 : 0),
        painted: CHINA,
      },
    ),
    piece(ellipse(0, -5, 18, 5, 18), ["#ffb060"], { light: 1.35 }),
    piece(limb([8, -8, 16, -22], [2.4, 2.4]), ["#c48664"], { painted: TIMBER }),
  ],
  frontRow: [
    piece(limb([0, 3, 2, 13, -1, 22], [2, 2, 1.6]), ["#6ac088"], {
      painted: LEAF,
    }),
    piece(ellipse(0, -6, 15, 15, 14), [OPAL[1], "#ffc0ea", OPAL[3]], {
      cut: fan(0, -6, 5, [6]),
      painted: MILK,
    }),
  ],
  guestClock: [
    piece(ellipse(0, 0, 20, 20, 26), ["#fff4d8", "#ffeabc"], {
      cut: fan(0, 0, 3),
      painted: {
        deep: "#c08a78",
        high: "#ffffff",
        round: 8,
        strokes: [
          line([0, 1, 0, -14], 3.4, { width: [3, 3] }),
          line([0, 0, 9, 5], 3.4, { width: [3, 3] }),
        ],
      },
    }),
  ],
}

const R = 30
/** What each of them lies on. */
const plate: Glass = [
  piece(ellipse(0, 0, R, R, 30), ["#3a2470", "#442c80", "#321e64"], {
    light: 0.8,
    outer: 4.5,
    cut: fan(0, 0, 5),
    painted: { deep: "#180a3c", high: "#8a70d0", round: 10 },
  }),
]
const found: Glass = [
  piece(ellipse(0, 0, R, R, 30), ["#5a7ac8", "#6a5ab8", "#4e8ab8"], {
    light: 1,
    outer: 4.5,
    cut: fan(0, 0, 5),
    painted: {
      deep: "#1c2470",
      high: "#e0f0ff",
      round: 10,
      strokes: [wash([-14, 14, 0, 20, 14, 14], 10, 0.4)],
    },
  }),
]
export const recipeGlasses: readonly Glass[] = [
  plate,
  found,
  ...Object.values(pictures),
]

const APART = 78
const AT = { y: 170, words: 258 }
/** It is lower by this while the hero is in the upper half, so as not to hide it. */
const LOWER = { by: 590, over: 560 }

const createRow = () => {
  const slots = ODDMENT_NAMES.map((name, i) => {
    const halo = createHalo(plate, 22)
    halo.blendMode = "add"
    const lit = new Container({
      children: [halo, createPart(found).view, createPart(pictures[name]).view],
    })
    const one = new Container({ children: [createPart(plate).view, lit] })
    one.x = (i - (ODDMENT_NAMES.length - 1) / 2) * APART
    return { name, one, lit, halo }
  })
  return {
    view: new Container({ children: slots.map(({ one }) => one) }),
    show(recipe: Recipe, fresh: OddmentName | null, time: number, by: number) {
      for (const [i, { name, one, lit, halo }] of slots.entries()) {
        const isFresh = fresh === null || name === fresh
        lit.visible = recipe.includes(name) && !(isFresh && by <= 0)
        const lands = isFresh ? Math.min(1, by) : 1
        lit.scale.set(1 + (1 - lands) * 1.4)
        lit.alpha = lands
        halo.tint = opalTint(time + i * 40)
        halo.alpha = isFresh ? 0.7 : 0.12
        one.y = isFresh ? -8 * Math.sin(lands * Math.PI * 0.5) : 0
      }
    },
  }
}

type Told = Extract<GameEvent, { type: "oddment" }>
const LANDS = 26
const STAYS = 215
const LONGER = 300
const GOES = 26
const READS = 120

/** Says the line that was found. It waits while something else is told. */
export const createRecipePage = () => {
  let row: ReturnType<typeof createRow> | null = null
  const text = (y: number, size: number, color: string) =>
    words("", STAGE_WIDTH / 2, y, { size, color, hasEdge: true, wrap: 1200 })
  const title = text(AT.words, 40, "#ffe6a0")
  const said = text(AT.words + 48, 34, "#ffffff")
  const count = text(AT.words + 92, 24, "#e6dcff")
  const view = new Container<Container>({
    children: [title, said, count],
    visible: false,
  })
  const waiting: Told[] = []
  let told: Told | null = null
  let steps = 0
  let shown: Run | null = null
  let down = 0

  const tell = (event: Told, run: Run, heroY: number) => {
    told = event
    steps = 0
    down = heroY < LOWER.over ? LOWER.by : 0
    if (!row) {
      row = createRow()
      row.view.position.set(STAGE_WIDTH / 2, AT.y)
      view.addChild(row.view)
    }
    if (event.what === "whole") {
      title.text = "The soup is whole again"
      said.text = "From now on, each small secret comes with a spoonful."
      count.text = ""
      return
    }
    const line = LINES[event.secret]
    title.text = line.title
    said.text = line.line
    count.text = `${run.recipe.length} of ${ALL_LINES} lines of the ringers' soup`
  }
  const lasts = () => (told?.what === "whole" ? LONGER : STAYS)

  return {
    view,
    step(run: Run, heroY: number, isBusy: boolean) {
      if (run !== shown) {
        shown = run
        told = null
        waiting.length = 0
      }
      for (const event of run.events) {
        if (event.type === "oddment" && event.what !== "opens")
          if (event.what !== "spoon") waiting.push(event)
      }
      steps += 1
      if (told && steps > lasts() + GOES) told = null
      const mayTell =
        !isBusy &&
        (!!told || waiting.length > 0) &&
        turns.ask("recipe", "find", `${title.text} ${said.text}`)
      if (told && !mayTell) {
        if (steps < READS) waiting.unshift(told)
        told = null
      }
      if (!told && mayTell) {
        const next = waiting.shift()
        if (next) tell(next, run, heroY)
      }
      if (run.ending) told = null
    },
    draw(run: Run, alpha: number) {
      view.visible = !!told
      if (!told || !row) return
      const time = steps + alpha
      const comes = Math.min(1, time / 14)
      const goes = Math.min(1, Math.max(0, (lasts() + GOES - time) / GOES))
      view.alpha = Math.min(comes, goes)
      view.y = down - (1 - comes) * 16 - (1 - goes) * 12
      const fresh = told.what === "whole" ? null : told.secret
      row.show(run.recipe, fresh, run.step + alpha, (time - 10) / LANDS)
    },
  }
}
