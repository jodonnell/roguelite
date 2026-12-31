import { createQuality } from "@/src/draw/glass/quality"

const createStorage = () => {
  const saved = new Map<string, string>()
  return {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => void saved.set(key, value),
  }
}

type Quality = ReturnType<typeof createQuality>
type Light = ReturnType<Quality["quality"]>

const ON_TIME = 1000 / 60
const CAPPED = 1000 / 30

/**
 * Lets frames go by, which take as long as `frameMs` says for the light there is.
 * Returns how often the light has changed.
 */
const createPlayer = (quality: Quality) => {
  let now = 0
  return (seconds: number, frameMs: (light: Light) => number) => {
    const end = now + seconds * 1000
    let changes = 0
    while (now < end) {
      const light = quality.quality()
      now += frameMs(light)
      quality.frame(now)
      if (quality.quality() !== light) changes += 1
    }
    return changes
  }
}
const run = (quality: Quality, frameMs: number) =>
  createPlayer(quality)(10, () => frameMs)
/** Its card is too slow for all of the light, but not for the simple one. */
const slowCard = (light: Light) => (light === "full" ? 28 : ON_TIME)

test("the light stays full while frames are in time", () => {
  const quality = createQuality(createStorage())
  run(quality, ON_TIME)
  expect(quality.quality()).toBe("full")
})

test("it gets simple by itself when that brings frames back in time", () => {
  const quality = createQuality(createStorage())
  createPlayer(quality)(10, slowCard)
  expect(quality.quality()).toBe("simple")
})

test.each([30, 40])("a screen that shows %i frames keeps it full", (rate) => {
  const quality = createQuality(createStorage())
  const play = createPlayer(quality)
  play(10, () => 1000 / rate)
  expect(quality.quality()).toBe("full")
  // It knows by now, and doesn't try again and again.
  expect(play(600, () => 1000 / rate)).toBe(0)
})

test("a card that is too slow even for a capped screen gets simple light", () => {
  const quality = createQuality(createStorage())
  const play = createPlayer(quality)
  play(10, () => CAPPED)
  play(10, (light) => (light === "full" ? CAPPED * 2 : CAPPED))
  expect(quality.quality()).toBe("simple")
})

test("a card that gets slow after a cap is over gets simple light", () => {
  const quality = createQuality(createStorage())
  const play = createPlayer(quality)
  play(10, () => CAPPED)
  play(10, () => ON_TIME)
  play(10, slowCard)
  expect(quality.quality()).toBe("simple")
})

test("all of the light comes back a good while after a slow stretch", () => {
  const quality = createQuality(createStorage())
  const play = createPlayer(quality)
  play(10, slowCard)
  play(300, () => ON_TIME)
  expect(quality.quality()).toBe("full")
})

test("a card that stays slow isn't tried for ever", () => {
  const quality = createQuality(createStorage())
  const play = createPlayer(quality)
  expect(play(1800, slowCard)).toBeLessThan(10)
  expect(play(1800, slowCard)).toBe(0)
  expect(quality.quality()).toBe("simple")
})

test("a page that was hidden for a while isn't late", () => {
  const quality = createQuality(createStorage())
  run(quality, 1000)
  expect(quality.quality()).toBe("full")
})

test("what is chosen stays, however late frames are", () => {
  const storage = createStorage()
  const quality = createQuality(storage)
  quality.chooseNext()
  expect(quality.choice()).toBe("full")
  run(quality, 1000 / 20)
  expect(quality.quality()).toBe("full")
  expect(createQuality(storage).choice()).toBe("full")
})
