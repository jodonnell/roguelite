import { createNear } from "@/src/draw/glass/near"

const BYTES = 10

/** Pictures that are painted already, but for those that are still `unpainted`. */
const createCard = (
  card: number,
  unpainted = new Set<string>(),
  memory = Infinity,
) => {
  const forgotten: string[] = []
  const kept = new Set<string>()
  const sent: string[] = []
  const near = createNear<string>(
    (key) =>
      unpainted.has(key)
        ? undefined
        : {
            bytes: BYTES,
            send: () => sent.push(key),
            keep: (isKept) => (isKept ? kept.add(key) : kept.delete(key)),
            forget: () => forgotten.push(key),
          },
    { card, memory },
  )
  return { near, kept, sent, forgotten }
}

describe("what is near", () => {
  it("is sent a little in each frame, and kept", () => {
    const { near, kept, sent } = createCard(Infinity)
    for (const key of ["crab", "goose", "bell"]) near.want(key)
    near.send(BYTES)
    expect(sent).toEqual(["crab"])
    near.send(BYTES * 5)
    expect(sent).toEqual(["crab", "goose", "bell"])
    expect(kept).toEqual(new Set(sent))
  })

  it("is sent once it is painted", () => {
    const unpainted = new Set(["crab"])
    const { near, sent } = createCard(Infinity, unpainted)
    near.want("crab")
    near.want("goose")
    near.send(BYTES)
    expect(sent).toEqual(["goose"])
    unpainted.clear()
    near.send(BYTES)
    expect(sent).toEqual(["goose", "crab"])
  })

  it("lets go of what was wanted longest ago when there is too much", () => {
    const { near, kept } = createCard(BYTES * 2)
    for (const key of ["crab", "goose"]) near.want(key)
    near.send(Infinity)
    for (const key of ["crab", "bell"]) near.want(key)
    near.send(Infinity)
    expect([...kept].sort()).toEqual(["bell", "crab"])
  })

  it("is forgotten later than the graphics card lets go of it", () => {
    const { near, kept, forgotten } = createCard(BYTES, new Set(), BYTES * 2)
    for (const key of ["crab", "goose", "bell", "goose"]) {
      near.want(key)
      near.send(Infinity)
    }
    expect([...kept]).toEqual(["goose"])
    expect(forgotten).toEqual(["crab"])
  })

  it("is forgotten one by one, as each takes a moment", () => {
    const { near, forgotten } = createCard(BYTES, new Set(), BYTES)
    for (const key of ["crab", "goose", "bell"]) near.want(key)
    near.send(Infinity)
    expect(forgotten).toHaveLength(1)
    near.send(Infinity)
    expect(new Set(forgotten)).toEqual(new Set(["crab", "goose"]))
    near.send(Infinity)
    expect(forgotten).toHaveLength(2)
  })

  it("is sent again when it is wanted again, as it may be gone by then", () => {
    const { near, sent } = createCard(BYTES)
    for (const key of ["crab", "goose", "crab"]) {
      near.want(key)
      near.send(Infinity)
    }
    expect(sent).toEqual(["crab", "goose", "crab"])
  })
})
