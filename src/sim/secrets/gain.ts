import { spillGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import type { SecretName } from "./names"
import { isWhole, PANES_EACH } from "./window"

/** What a pane pays that the family has already. */
const GOLD_INSTEAD = 36

/** Puts a pane into the great window, or gives gold for one that is there already. */
export const gainPane = (
  run: Run,
  secret: SecretName,
  { x, y }: Readonly<{ x: number; y: number }>,
) => {
  const pane = run.panes[secret] ?? 0
  if (pane >= PANES_EACH) {
    spillGold(run, GOLD_INSTEAD, x, y)
    run.events.push({ type: "secret", what: "again", secret, pane: 0, x, y })
    return
  }
  run.panes = { ...run.panes, [secret]: pane + 1 }
  run.events.push({ type: "secret", what: "pane", secret, pane, x, y })
  if (isWhole(run.panes)) {
    run.events.push({ type: "secret", what: "whole", secret, pane, x, y })
  }
}
