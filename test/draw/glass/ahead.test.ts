import { createAhead } from "@/src/draw/glass/ahead"

test("what isn't needed yet is painted one thing at a time", () => {
  const ahead = createAhead()
  expect(ahead.mayBegin("page")).toBe(true)
  const end = ahead.begin("page")
  expect(ahead.mayBegin("page")).toBe(false)
  end()
  expect(ahead.mayBegin("page")).toBe(true)
})

test("who ends twice frees only its own place", () => {
  const ahead = createAhead()
  const end = ahead.begin("page")
  ahead.begin("page")
  end()
  end()
  expect(ahead.mayBegin("page")).toBe(false)
})

test("a page doesn't wait for pictures, which are small", () => {
  const ahead = createAhead()
  ahead.begin("picture")
  expect(ahead.mayBegin("page")).toBe(true)
  expect(ahead.mayBegin("picture")).toBe(false)
})

test("pictures wait for rooms, and rooms for pages", () => {
  const ahead = createAhead()
  ahead.wait("room", true)
  expect(ahead.mayBegin("picture")).toBe(false)
  expect(ahead.mayBegin("room")).toBe(true)
  ahead.wait("page", true)
  expect(ahead.mayBegin("room")).toBe(false)
  ahead.wait("page", false)
  ahead.wait("room", false)
  expect(ahead.mayBegin("picture")).toBe(true)
})
