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

  it("goes on with others while one is away, but has few away at once", async () => {
    const begun: string[] = []
    const comeBack: (() => void)[] = []
    const preloader = createPreloader(function* (key: string): Pieces<string> {
      begun.push(key)
      yield new Promise<void>((resolve) => comeBack.push(resolve))
      return key
    })
    const onDone = vi.fn()
    const keys = Array.from({ length: 20 }, (_, i) => `leg ${i}`)
    for (const key of keys) preloader.want(key, onDone)
    preloader.work(1000)
    expect(begun.length).toBeGreaterThan(1)
    expect(begun.length).toBeLessThan(keys.length)
    expect(onDone).not.toHaveBeenCalled()

    const [first] = comeBack
    first()
    await Promise.resolve()
    const before = begun.length
    preloader.work(1000)
    expect(onDone).toHaveBeenCalledExactlyOnceWith("leg 0")
    expect(begun.length).toBe(before + 1)
  })

  it("makes what is to be seen now before what is only for later", () => {
    const { preloader, begun } = createWork()
    for (const key of ["cape", "leg", "arm"]) preloader.want(key)
    preloader.want("helm", () => {})
    preloader.want("arm", () => {})
    preloader.work(PIECES * 5)
    expect(begun).toEqual(["helm", "arm", "cape", "leg"])
  })

  it("makes what is needed soon after what is seen now, and before the rest", () => {
    const { preloader, begun } = createWork()
    preloader.want("cape")
    preloader.want("leg", undefined, "soon")
    preloader.want("helm", () => {})
    preloader.want("cape", undefined, "soon")
    preloader.want("leg")
    preloader.want("arm")
    preloader.work(PIECES * 5)
    expect(begun).toEqual(["helm", "leg", "cape", "arm"])
  })

  it("makes what is seen now and will be needed soon before all else", () => {
    const { preloader, begun } = createWork()
    preloader.want("feather", () => {})
    preloader.want("cape", undefined, "soon")
    preloader.want("helm", () => {})
    preloader.want("helm", undefined, "soon")
    preloader.work(PIECES * 5)
    expect(begun).toEqual(["helm", "feather", "cape"])
  })

  it("makes what all waits for before what is seen now", () => {
    const { preloader, begun } = createWork()
    preloader.want("feather", () => {})
    preloader.want("helm")
    preloader.want("helm", undefined, "first")
    preloader.want("helm", undefined, "soon")
    preloader.work(PIECES * 5)
    expect(begun).toEqual(["helm", "feather"])
  })
})
