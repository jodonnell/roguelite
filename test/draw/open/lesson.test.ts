import { describe, expect, it } from "vitest"
import { createLesson } from "@/src/draw/open/lesson"
import { openStorage } from "@/src/session/storage"

const noPage = () =>
  openStorage(() => {
    throw new Error("There is no page")
  })

describe("the word at a lord that lies open", () => {
  it("is there the first time in a fight, and not the second", () => {
    const lesson = createLesson(noPage())
    lesson.step(false, false)
    expect(lesson.isShown()).toBe(false)
    lesson.step(true, false)
    expect(lesson.isShown()).toBe(true)
    lesson.step(false, false)
    lesson.step(true, false)
    expect(lesson.isShown()).toBe(false)
    lesson.begin()
    lesson.step(true, false)
    expect(lesson.isShown()).toBe(true)
  })

  it("is never there again once the lord was struck then", () => {
    const storage = noPage()
    const lesson = createLesson(storage)
    lesson.step(false, true)
    lesson.step(true, false)
    expect(lesson.isShown()).toBe(true)
    lesson.step(true, true)
    expect(lesson.isShown()).toBe(false)
    const later = createLesson(storage)
    later.step(true, false)
    expect(later.isShown()).toBe(false)
  })
})
