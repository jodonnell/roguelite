import type { Page } from "@playwright/test"
import { createOldGuild } from "../test/sim/guild"

/** Begins with a guild that has sent others before, if there is no save. */
export const bringOldGuild = (page: Page, seed: number) => {
  const guild = createOldGuild(seed)
  // Its members are drawn in the guild's window.
  for (const one of guild.ringers) Object.assign(one, { hero: "bellguard" })
  return page.addInitScript((saved) => {
    if (!localStorage.getItem("guild")) localStorage.setItem("guild", saved)
  }, JSON.stringify(guild))
}
