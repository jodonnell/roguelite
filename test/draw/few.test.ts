import { createFew, MOST_LOUD } from "@/src/draw/sparks/few"

describe("what is loud", () => {
  const throwUp = (add: ReturnType<typeof createFew>) => {
    const one = { isOver: false }
    add({ isOver: () => one.isOver, end: () => (one.isOver = true) })
    return one
  }

  it("is never more than a few, and the newest wins", () => {
    const add = createFew()
    const all = Array.from({ length: 9 }, () => throwUp(add))
    const left = all.filter(({ isOver }) => !isOver)
    expect(left).toEqual(all.slice(-MOST_LOUD))
  })

  it("makes no way for what is over already", () => {
    const add = createFew(2)
    const [first, second] = [throwUp(add), throwUp(add)]
    second.isOver = true
    throwUp(add)
    expect(first.isOver).toBe(false)
  })
})
