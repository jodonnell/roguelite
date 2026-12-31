import { wonLevelOf } from "@/src/draw/glass/reward"

const roomThatLetsIn = (light: number) => ({
  shine: new Float32Array(300).fill(light),
})

describe("the light of a room that is won", () => {
  test("a great window is light enough", () => {
    expect(wonLevelOf(roomThatLetsIn(0.2))).toBe(1)
  })

  test("the less the windows let in, the more the walls give", () => {
    const [none, little, more] = [0, 0.01, 0.03].map((light) =>
      wonLevelOf(roomThatLetsIn(light)),
    )
    expect(none).toBeGreaterThan(little)
    expect(little).toBeGreaterThan(more)
    expect(more).toBeGreaterThan(1)
  })
})
