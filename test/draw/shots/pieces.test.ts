import { expect, it } from "vitest"
import { DANGER } from "@/src/draw/danger/hot"
import { shotPictures } from "@/src/draw/shots/index"
import { glassIn } from "@/src/draw/shots/shotView"

/** One is never seen, and the other gets its glass once one knows whose it is. */
const LATER = ["tread", "heirloom"]

it("is known of all that flies into what it breaks", () => {
  const whole = Object.entries(shotPictures)
    .filter(([, { create }]) => glassIn(create(DANGER).view).length === 0)
    .map(([look]) => look)
  expect(whole).toEqual(LATER)
})
