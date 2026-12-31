import type { Page } from "@playwright/test"
import { createOldFamily } from "../test/sim/family"

/** Begins with a family that has sent others before, if there is no save. */
export const bringOldFamily = (page: Page, seed: number) =>
  page.addInitScript(
    (saved) => {
      if (!localStorage.getItem("legacy")) localStorage.setItem("legacy", saved)
    },
    JSON.stringify(createOldFamily(seed)),
  )
