import type { Box } from "./body"

export type PropName = "jar" | "chest" | "trove" | "hoard" | "trunk"

/** Something in a room that breaks when it is struck, and has gold in it. */
export type Prop = {
  kind: PropName
  id: number
  /** The middle of its foot. */
  x: number
  y: number
  /** How many more blows it takes. */
  hits: number
}

export type PropKind = Readonly<{
  /** What stands for it in the pictures of the rooms. */
  mark: string
  width: number
  height: number
  hits: number
  gold: number
  /** One in this many has a honey cake in it as well. */
  cakeOdds: number
  /** One has to dare something to get at it. */
  isDare?: true
}>

export const PROPS: Readonly<Record<PropName, PropKind>> = {
  jar: { mark: "o", width: 48, height: 60, hits: 1, gold: 3, cakeOdds: 30 },
  chest: { mark: "$", width: 90, height: 64, hits: 3, gold: 45, cakeOdds: 10 },
  /** Worth a dare: whoever takes it wakes the traps that guard it. */
  trove: {
    mark: "*",
    width: 104,
    height: 88,
    hits: 5,
    gold: 150,
    cakeOdds: 1,
    isDare: true,
  },
  // It is only there when all waves of a room have fallen: see `siege.ts`.
  hoard: {
    mark: "%",
    width: 120,
    height: 84,
    hits: 4,
    gold: 80,
    cakeOdds: 1,
    isDare: true,
  },
  // Only a visitor has one with it: see `visitor.ts`.
  trunk: {
    mark: "€",
    width: 124,
    height: 112,
    hits: 3,
    gold: 45,
    cakeOdds: 10,
    isDare: true,
  },
}

const names = Object.keys(PROPS) as PropName[]

export const propByMark = (mark: string): PropName | undefined =>
  names.find((name) => PROPS[name].mark === mark)

export const boxOfProp = ({ kind, x, y }: Prop): Box => {
  const { width, height } = PROPS[kind]
  return {
    left: x - width / 2,
    right: x + width / 2,
    top: y - height,
    bottom: y,
  }
}
