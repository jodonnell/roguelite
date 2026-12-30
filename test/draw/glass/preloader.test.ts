import type { Pieces } from "@/src/draw/glass/paintPart"
import { createPreloader } from "@/src/draw/glass/preloader"

const PIECES = 10

/** Each piece of work takes one millisecond. */
const createWork = () => {
  let time = 0
  const begun: string[] = []
  function* make(key: string): Pieces<string> {
    begun.push(key)
    for (let i = 1; i < PIECES; i += 1) {
      time += 1
      yield
    }
    time += 1
    return `${key} is made`
  }
  return {
    preloader: createPreloader(make, () => time),
    begun,
    now: () => time,
  }
}

describe("the preloader", () => {
  it("never works for longer than it may, and goes on where it stopped", () => {
    const { preloader, now } = createWork()
    const onDone = vi.fn()
    preloader.want("helm", onDone)
    preloader.work(PIECES - 1)
    expect(now()).toBe(PIECES - 1)
    expect(onDone).not.toHaveBeenCalled()
    preloader.work(PIECES - 1)
    expect(now()).toBe(PIECES)
    expect(onDone).toHaveBeenCalledExactlyOnceWith("helm is made")
  })

  it("makes a thing once, however often it is wanted", () => {
    const { preloader, begun } = createWork()
    const [first, second, late] = [vi.fn(), vi.fn(), vi.fn()]
    preloader.want("helm", first)
    preloader.want("helm", second)
    preloader.work(PIECES * 5)
    preloader.want("helm", late)
    expect(begun).toEqual(["helm"])
    for (const onDone of [first, second, late]) {
      expect(onDone).toHaveBeenCalledExactlyOnceWith("helm is made")
    }
  })

  it("makes what is to be seen now before what is only for later", () => {
    const { preloader, begun } = createWork()
    for (const key of ["cape", "leg", "arm"]) preloader.want(key)
    preloader.want("helm", () => {})
    preloader.want("arm", () => {})
    preloader.work(PIECES * 5)
    expect(begun).toEqual(["helm", "arm", "cape", "leg"])
  })
})
