import { createNear } from "@/src/draw/glass/near"

const BYTES = 10

/** Pictures that are painted already, but for those that are still `unpainted`. */
const createCard = (most: number, unpainted = new Set<string>()) => {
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
          },
    most,
  )
  return { near, kept, sent }
}

describe("what is near", () => {
  it("is sent a little in each frame, and kept", () => {
    const { near, kept, sent } = createCard(Infinity)
    for (const key of ["crab", "goose", "bell"]) near.want(key)
    near.send(BYTES)
    expect(sent).toEqual(["crab"])
    near.send(BYTES * 5)
    expect(sent).toEqual(["crab", "goose", "bell"])
    expect([...kept]).toEqual(sent)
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

  it("is sent again when it is wanted again, as it may be gone by then", () => {
    const { near, sent } = createCard(BYTES)
    for (const key of ["crab", "goose", "crab"]) {
      near.want(key)
      near.send(Infinity)
    }
    expect(sent).toEqual(["crab", "goose", "crab"])
  })
})
