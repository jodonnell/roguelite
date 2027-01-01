import type { Run } from "@/src/sim/state"

/** Whether the lord of this part has fallen in this run. */
export const isWonBy = (run: Run, part: number): boolean =>
  run.part === part && (run.way !== null || run.ending === "won")
