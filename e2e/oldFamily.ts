import type { Page } from "@playwright/test"
import { createOldFamily } from "../test/sim/family"

/** Begins with a family that has sent others before, if there is no save. */
export const bringOldFamily = (page: Page, seed: number) => {
  const legacy = createOldFamily(seed)
  // Its members are drawn in the family's window.
  for (const one of legacy.family) Object.assign(one, { hero: "bellguard" })
  return page.addInitScript((saved) => {
    if (!localStorage.getItem("legacy")) localStorage.setItem("legacy", saved)
  }, JSON.stringify(legacy))
}
