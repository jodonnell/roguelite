import { beatenIn } from "./ideas"
import { startRun } from "./run"
import type { Run } from "./state"
import { isThrough } from "./way"

/**
 * The next part of the castle, with the hero at its start. It is a run of its own, as
 * nothing in it is where it was: only what `carry.ts` says goes along.
 */
export const goDeeper = (before: Run): Run => {
  const { ringer, levels, stats, gone, part, last, from, candles, deeds } =
    before
  const { random, gear, folk, panes, rooms, castle, met } = before
  return startRun({
    random,
    ringer,
    levels,
    stats,
    color: rooms[castle.boss].startColor,
    candles: candles.lit,
    deeds: deeds.known,
    boons: deeds.boons,
    panes,
    known: folk.isThere ? folk.known : undefined,
    gear: { worn: gear.worn, known: gear.known },
    gone,
    part: part + 1,
    last,
    from,
    left: before.left,
    met,
    beaten: beatenIn(before),
    before,
    fun: before.fun?.name,
  })
}

/** The run that goes on: this one, or the next part once the hero has got there. */
export const onward = (run: Run): Run => (isThrough(run) ? goDeeper(run) : run)
