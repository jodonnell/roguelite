import type { TrapName } from "@/src/sim/traps"
import type { TrapPlan } from "@/src/sim/traps/trap"
import { FLOOR } from "./stage"

/** One of each trap, as it may be in a hall. */
export const PLANS: Readonly<Record<TrapName, TrapPlan>> = {
  snapfolio: {
    kind: "snapfolio",
    column: 12,
    row: FLOOR - 2,
    columns: 4,
    rows: 2,
  },
  toaster: { kind: "toaster", column: 12, row: FLOOR - 5, columns: 3, rows: 5 },
  overboil: {
    kind: "overboil",
    column: 8,
    row: FLOOR - 5,
    columns: 12,
    rows: 5,
    far: [25, 9],
  },
  quarterhand: {
    kind: "quarterhand",
    column: 10,
    row: FLOOR - 12,
    columns: 12,
    rows: 12,
  },
  tomes: { kind: "tomes", column: 6, row: FLOOR - 3, columns: 20, rows: 3 },
  proofreader: {
    kind: "proofreader",
    column: 4,
    row: FLOOR - 13,
    columns: 24,
    rows: 13,
  },
  choir: { kind: "choir", column: 4, row: FLOOR - 9, columns: 24, rows: 9 },
  rug: {
    kind: "rug",
    column: 5,
    row: FLOOR - 2,
    columns: 22,
    rows: 2,
    far: [25, 15],
  },
  lens: { kind: "lens", column: 6, row: FLOOR - 9, columns: 20, rows: 9 },
  tolledfloor: {
    kind: "tolledfloor",
    column: 7,
    row: FLOOR - 4,
    columns: 18,
    rows: 4,
    far: [16, 7],
  },
  usher: {
    kind: "usher",
    column: 13,
    row: FLOOR - 9,
    columns: 4,
    rows: 9,
    far: [10, 14],
  },
  cuckoo: {
    kind: "cuckoo",
    column: 4,
    row: FLOOR - 12,
    columns: 24,
    rows: 12,
    far: [6, 6],
  },
  yawn: {
    kind: "yawn",
    column: 6,
    row: FLOOR - 2,
    columns: 21,
    rows: 2,
    far: [29, 14],
  },
  mirror: { kind: "mirror", column: 5, row: FLOOR - 9, columns: 22, rows: 9 },
  needle: {
    kind: "needle",
    column: 3,
    row: FLOOR - 13,
    columns: 26,
    rows: 13,
    far: [4, 14],
  },
}
