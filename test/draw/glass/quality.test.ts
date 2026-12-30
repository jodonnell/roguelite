import { createQuality } from "@/src/draw/glass/quality"

const createStorage = () => {
  const saved = new Map<string, string>()
  return {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => void saved.set(key, value),
  }
}

/** Lets ten seconds of frames go by. */
const run = (quality: ReturnType<typeof createQuality>, frameMs: number) => {
  for (let now = 0; now < 10_000; now += frameMs) quality.frame(now)
}

test("the light stays full while frames are in time", () => {
  const quality = createQuality(createStorage())
  run(quality, 1000 / 60)
  expect(quality.quality()).toBe("full")
})

test("it gets simple by itself when frames are late", () => {
  const quality = createQuality(createStorage())
  run(quality, 1000 / 40)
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
