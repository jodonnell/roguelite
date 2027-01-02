import { createAhead } from "@/src/draw/glass/ahead"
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
    preloader.work({ ms: PIECES - 1 })
    expect(now()).toBe(PIECES - 1)
    expect(onDone).not.toHaveBeenCalled()
    preloader.work({ ms: PIECES - 1 })
    expect(now()).toBe(PIECES)
    expect(onDone).toHaveBeenCalledExactlyOnceWith("helm is made")
  })

  it("makes a thing once, however often it is wanted", () => {
    const { preloader, begun } = createWork()
    const [first, second, late] = [vi.fn(), vi.fn(), vi.fn()]
    preloader.want("helm", first)
    preloader.want("helm", second)
    preloader.work({ ms: PIECES * 5 })
    preloader.want("helm", late)
    expect(begun).toEqual(["helm"])
    for (const onDone of [first, second, late]) {
      expect(onDone).toHaveBeenCalledExactlyOnceWith("helm is made")
    }
  })

  it("makes what can wait one by one, while nothing else is done", () => {
    const begun: string[] = []
    const ahead = createAhead()
    const preloader = createPreloader(
      function* (key: string): Pieces<string> {
        begun.push(key)
        yield new Promise(() => {})
        return key
      },
      () => 0,
      ahead,
    )
    const end = ahead.begin("room")
    preloader.want("helm")
    preloader.want("sword")
    preloader.work({ ms: 1 })
    expect(begun).toEqual([])
    end()
    preloader.work({ ms: 1 })
    expect(begun).toEqual(["helm"])
    // What is seen doesn't ask whether anything else is done.
    preloader.want("shield", () => {})
    preloader.work({ ms: 1 })
    expect(begun).toEqual(["helm", "shield"])
  })

  it("doesn't make what isn't needed after all", () => {
    const { preloader, begun } = createWork()
    const onDone = vi.fn()
    preloader.want("helm")
    preloader.want("sword", onDone)
    expect(preloader.drop(["helm", "sword"])).toEqual(["sword"])
    preloader.work({ ms: PIECES * 5 })
    expect(begun).toEqual(["sword"])
    expect(onDone).toHaveBeenCalled()
  })

  it("makes a thing again that was forgotten", () => {
    const { preloader, begun } = createWork()
    preloader.want("helm")
    preloader.work({ ms: PIECES * 2 })
    preloader.forget("helm")
    expect(preloader.get("helm")).toBeUndefined()
    preloader.want("helm")
    preloader.work({ ms: PIECES * 2 })
    expect(begun).toEqual(["helm", "helm"])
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
    preloader.work({ ms: 1000 })
    expect(begun.length).toBeGreaterThan(1)
    expect(begun.length).toBeLessThan(keys.length)
    expect(onDone).not.toHaveBeenCalled()

    const [first] = comeBack
    first()
    await Promise.resolve()
    const before = begun.length
    preloader.work({ ms: 1000 })
    expect(onDone).toHaveBeenCalledExactlyOnceWith(begun[0])
    expect(begun.length).toBe(before + 1)
  })

  it("sends only so much to the graphics card at once, but always something", () => {
    const sent: string[] = []
    const preloader = createPreloader(function* (key: string): Pieces<string> {
      sent.push(key)
      yield key === "crab" ? 1000 : 10
      return key
    })
    for (const key of ["cape", "leg", "crab", "arm"]) preloader.want(key)
    preloader.work({ ms: 1000, mostSent: 20 })
    expect(sent).toEqual(["cape", "leg"])
    preloader.work({ ms: 1000, mostSent: 20 })
    expect(sent).toEqual(["cape", "leg", "crab"])
    preloader.work({ ms: 1000 })
    expect(sent).toEqual(["cape", "leg", "crab", "arm"])
  })

  it("makes what is to be seen now before what is only for later", () => {
    const { preloader, begun } = createWork()
    for (const key of ["cape", "leg", "arm"]) preloader.want(key)
    preloader.want("helm", () => {})
    preloader.want("arm", () => {})
    preloader.work({ ms: PIECES * 5 })
    expect(begun.slice(0, 2).sort()).toEqual(["arm", "helm"])
    expect(begun.slice(2)).toEqual(["cape", "leg"])
  })

  it("makes what came to be seen last first, as the rest may be gone", () => {
    const { preloader, begun } = createWork()
    for (const key of ["title", "heir", "hero"]) preloader.want(key, () => {})
    preloader.want("title", () => {})
    preloader.work({ ms: PIECES * 5 })
    expect(begun).toEqual(["title", "hero", "heir"])
  })

  it("makes what is behind the next door after what is seen, and before the rest", () => {
    const { preloader, begun } = createWork()
    for (const key of ["title", "cape"]) preloader.want(key)
    preloader.want("helm", () => {})
    for (const key of ["foe", "cape", "helm"]) preloader.want(key, "next")
    preloader.work({ ms: PIECES * 5 })
    expect(begun).toEqual(["helm", "cape", "foe", "title"])
  })

  it("leaves what is on a page that isn't shown until all that may be seen next is made", () => {
    const { preloader, begun } = createWork()
    let isShown = false
    preloader.want("cape")
    preloader.want("title", () => {})
    preloader.want(
      "ending",
      () => {},
      () => isShown,
    )
    preloader.want("foe", "next")
    preloader.work({ ms: PIECES * 2 })
    expect(begun).toEqual(["title", "foe"])
    preloader.want("trap", "next")
    isShown = true
    preloader.work({ ms: PIECES * 3 })
    expect(begun.slice(2)).toEqual(["ending", "trap", "cape"])
  })

  it("takes less of a frame for what is not seen yet", () => {
    const { preloader, now } = createWork()
    const most = { ms: PIECES * 2, unseenMs: 1 }
    preloader.want("cape", "next")
    preloader.work(most)
    expect(now()).toBe(1)
    preloader.want("helm", () => {})
    preloader.work(most)
    expect(now()).toBe(1 + PIECES)
  })
})
