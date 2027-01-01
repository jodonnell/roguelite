import { barsFor } from "@/src/draw/hud/lords"

const hunter = { kind: "vespergilt" } as const
const crab = { kind: "tollcrab" } as const
const pair = [{ kind: "huffkin" }, { kind: "treble" }] as const

describe("the bars of lords", () => {
  it("go over to a lord that one meets while fleeing from the hunter", () => {
    expect(barsFor(["vespergilt"], [crab])).toEqual(["tollcrab"])
    expect(barsFor(["vespergilt"], pair)).toEqual(["huffkin", "treble"])
  })

  it("go over from two lords to the hunter", () => {
    expect(barsFor(["huffkin", "treble"], [hunter])).toEqual(["vespergilt"])
  })

  it("stay for one of two that has fallen, and while the last fades", () => {
    expect(barsFor(["huffkin", "treble"], [pair[1]])).toEqual([
      "huffkin",
      "treble",
    ])
    expect(barsFor(["tollcrab"], [])).toEqual(["tollcrab"])
  })
})
