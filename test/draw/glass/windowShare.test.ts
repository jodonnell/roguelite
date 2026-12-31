import { isInShare, shareOf } from "@/src/draw/glass/windowShare"
import type { Run } from "@/src/sim/state"

const roomWith = (fallen: number, foes: number, waves: string[][] = []) =>
  ({
    at: 0,
    rooms: [
      {
        color: 0,
        fallen: Array.from({ length: fallen }),
        foes: Array.from({ length: foes }, () => ({ kind: "biter" })),
        siege: { waves, coming: [] },
      },
    ],
  }) as unknown as Run

test("whoever falls gives an equal part of the window back", () => {
  expect(shareOf(roomWith(0, 4))).toBe(0)
  expect(shareOf(roomWith(1, 3))).toBe(0.25)
  expect(shareOf(roomWith(4, 0))).toBe(1)
})

test("those who are still to come count as well", () => {
  expect(shareOf(roomWith(2, 0, [["a", "b"]]))).toBe(0.5)
})

test("the light goes on around the window from its foot", () => {
  const places = [
    [-1, 1],
    [-1, -1],
    [1, -1],
    [1, 1],
  ] as const
  const litAt = (share: number) =>
    places.filter(([x, y]) => isInShare(x, y, share)).length
  expect([0, 0.25, 0.5, 0.75, 1].map(litAt)).toEqual([0, 1, 2, 3, 4])
})
