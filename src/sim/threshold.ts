import type { Box } from "./body"
import { CELL, type Grid } from "./grid"
import type { Door } from "./rooms/template"
import type { Room } from "./state"

/*
 * Where the great door of a lord can stand: against a side wall, on even ground, with
 * nothing before it. What is right in front of that is its threshold.
 */

/** A great door is so many cells wide, and at least so many high. */
const DOOR_COLUMNS = 5
const LEAST_DOOR_ROWS = 6
/** It doesn't get any higher than this. */
const MOST_DOOR_ROWS = 9
/** So far from it there is nobody and nothing but signs of others. */
const CALM_COLUMNS = 8

const wayFrom = ({ side }: Door) => (side === "left" ? 1 : -1)
/** The edge of the wall that the door is in. */
export const sillOf = ({ side, box }: Pick<Door, "side" | "box">): number =>
  side === "left" ? box.right : box.left

/** How many rows are free for a great door at this way out: 0 if it can't be there. */
export const rowsFor = (grid: Grid, door: Door): number => {
  const { side, box } = door
  if (side !== "left" && side !== "right") return 0
  const way = wayFrom(door)
  const first = side === "left" ? box.right / CELL : box.left / CELL - 1
  const floor = box.bottom / CELL
  let rows = MOST_DOOR_ROWS
  for (let aside = 0; aside < DOOR_COLUMNS; aside += 1) {
    const column = first + way * aside
    if (grid[floor]?.[column] !== "solid") return 0
    let free = 0
    while (free < rows && grid[floor - 1 - free]?.[column] === "empty") {
      free += 1
    }
    rows = free
  }
  return rows >= LEAST_DOOR_ROWS ? rows : 0
}

/** All that is right before a great door, from its floor up. */
export const calmBefore = (door: Door): Box => {
  const sill = sillOf(door)
  const end = sill + wayFrom(door) * CALM_COLUMNS * CELL
  return {
    left: Math.min(sill, end),
    right: Math.max(sill, end),
    top: door.box.bottom - LEAST_DOOR_ROWS * CELL,
    bottom: door.box.bottom + 1,
  }
}

const isWithin = (
  { left, right, top, bottom }: Box,
  { x, y }: Readonly<{ x: number; y: number }>,
): boolean => x > left && x < right && y > top && y < bottom

/** Whether something is right before a great door, where nothing else belongs. */
export const isOnThreshold = (
  { threshold }: Pick<Room, "threshold">,
  place: Readonly<{ x: number; y: number }>,
): boolean => threshold !== null && isWithin(threshold, place)
