import { Container } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import type { Run } from "@/src/sim/state"
import { preloadGlass } from "./glass/part"
import { createGhost } from "./lessons/ghost"
import { lessons } from "./lessons/index"
import { BROAD, createWindow, glassOfWindow, NARROW } from "./lessons/window"
import { trialsIn } from "./shows/trial"

type Shown = Readonly<{
  /** Which it is, for when one comes back. */
  name: string
  isDone: (run: Run) => boolean
  window: ReturnType<typeof createWindow>
}>

/**
 * The windows in the first rooms of the first castle, in which one sees how
 * everything is done, and those in the first room of a hero that is sent for the
 * first time. They hang on the far wall, behind all that moves.
 */
export const createLessonsView = (device: () => Device) => {
  const view = new Container()
  let seen: Readonly<{ run: Run; at: number }> | null = null
  let shown: Shown[] = []
  let done = new Set<string>()

  const lessonsIn = (run: Run): Shown[] => {
    const { template } = run.castle.rooms[run.at]
    return lessons.flatMap((lesson, i) => {
      if (run.gone > 0 || lesson.room !== template) return []
      const name = `lesson ${i}`
      const hung = { ...lesson, wide: NARROW } as const
      const window = createWindow(hung, createGhost(lesson), done.has(name))
      return [{ name, isDone: lesson.isDone, window }]
    })
  }
  const showsIn = (run: Run): Shown[] =>
    trialsIn(run).map((trial, i) => {
      const name = `trial ${i}`
      const hung = { ...trial, wide: BROAD } as const
      const window = createWindow(hung, trial.create(), done.has(name))
      return { name, isDone: trial.isDone, window }
    })

  const enter = (run: Run) => {
    if (seen?.run !== run) done = new Set()
    seen = { run, at: run.at }
    for (const { window } of shown) window.view.destroy({ children: true })
    const taught = lessonsIn(run)
    const tried = showsIn(run)
    if (taught.length > 0) preloadGlass(glassOfWindow(NARROW))
    if (tried.length > 0) preloadGlass(glassOfWindow(BROAD))
    shown = [...taught, ...tried]
    for (const { window } of shown) view.addChild(window.view)
  }

  return {
    view,
    step(run: Run) {
      if (seen?.run !== run || seen.at !== run.at) enter(run)
      if (run.freeze > 0) return
      for (const { name, isDone, window } of shown) {
        window.step(isDone(run))
        if (window.isDone) done.add(name)
      }
    },
    draw(_run: Run, alpha: number) {
      for (const { window } of shown) window.draw(alpha, device())
    },
  }
}
