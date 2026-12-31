import { boxOf, overlaps } from "@/src/sim/body"
import { CELL, cellAt } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Room, Run } from "@/src/sim/state"
import { burst, canCut } from "@/src/sim/stepShots"
import {
  awayFrom,
  become,
  conjure,
  type Conjured,
  foesHere,
  groundBelow,
  isMet,
  isSteady,
  type Spell,
  stun,
  tell,
} from "./spell"

export const GROWING_STEPS = 16
export const LASTS = 660
/** For so long it is seen to go, before one falls off it. */
export const FADING_STEPS = 70
/** How high its branches are over its foot, in cells, each on the other side. */
const BRANCHES = [3, 6, 9]
/** How far a branch goes, with the trunk, and how much air is over it at least. */
const LONG = 4
const HEADROOM = 2
/** How thick its trunk is, where that stops something. */
const TRUNK = 46
/** Who is so near to where it grows is thrown aside. */
const ASIDE = 1.6 * CELL
const DAMAGE = 1.5
const THROWN_UP = 13
const THROWN_STEPS = 30
/** Gravity on the way up, and how much higher than its branch it lifts the hero. */
const GRAVITY = 1
const OVER = 46
/** Once it burns, it is soon gone. A leaf falls every so many steps. */
export const BURNING_STEPS = 170
const LEAF_EVERY = 7
const LEAF_DAMAGE = 0.8
const LEAF_SPEED = 7
const LEAF_LASTS = 200
const LEAF_SIZE = 34

/** The cells of a branch: those that are free, from the trunk on. */
const cellsFor = (room: Room, column: number, row: number, side: number) => {
  const cells: number[] = []
  for (let i = 0; i < LONG; i += 1) {
    const at = column + side * i
    const isInside = at > 1 && at < room.grid[0].length - 2
    const isFree = Array.from({ length: HEADROOM + 1 }, (_, up) => row - up)
    if (!isInside) break
    if (row <= HEADROOM) break
    if (!isFree.every((one) => cellAt(room.grid, at, one) === "empty")) break
    cells.push(at)
  }
  return cells
}

const branchOut = (run: Run, tree: Conjured) => {
  const room = run.rooms[run.at]
  const column = Math.floor(tree.x / CELL)
  const foot = Math.floor(tree.y / CELL)
  BRANCHES.forEach((high, i) => {
    const side = (i % 2 ? -1 : 1) * tree.facing
    const row = foot - high
    // It goes on up only where the one before it was free.
    const cells = cellsFor(room, column, row, side)
    if (cells.length < 2) return
    for (const at of cells) room.grid[row][at] = "platform"
    const left = Math.min(...cells) * CELL
    conjure(run, {
      spell: "suddenTree",
      look: "branch",
      facing: side < 0 ? -1 : 1,
      x: left + (cells.length * CELL) / 2,
      y: row * CELL,
      width: cells.length * CELL,
      height: 1,
    })
  })
}

const isBranch = ({ spell, look }: Conjured) =>
  spell === "suddenTree" && look === "branch"

/** Takes its branches out of the room again. */
const fellTree = (run: Run) => {
  const { grid } = run.rooms[run.at]
  for (const { x, y, width } of run.conjured.filter(isBranch)) {
    const row = grid[y / CELL]
    for (
      let at = (x - width / 2) / CELL;
      at < (x + width / 2) / CELL;
      at += 1
    ) {
      if (row[at] === "platform") row[at] = "empty"
    }
  }
  run.conjured = run.conjured.filter((thing) => !isBranch(thing))
}

const throwAside = (run: Run, tree: Conjured) => {
  const { x, y } = tree
  const box = {
    left: x - ASIDE,
    right: x + ASIDE,
    top: y - 2 * CELL,
    bottom: y,
  }
  for (const foe of foesHere(run)) {
    if (foe.safeSteps > 0 || !isMet(foe, box)) continue
    hurtFoe(run, foe, tree.might * DAMAGE, awayFrom(x, foe.x))
    if (isSteady(foe)) continue
    foe.vy = -THROWN_UP
    stun(foe, THROWN_STEPS)
  }
}

/** Lifts the hero as high as the lowest branch, whatever is there. */
const liftHero = ({ hero, rooms, at }: Run, tree: Conjured) => {
  const { grid } = rooms[at]
  const column = Math.floor(tree.x / CELL)
  let up = 0
  const isAir = (row: number) => cellAt(grid, column, row) !== "solid"
  while (up < BRANCHES[0] && isAir(Math.floor(tree.y / CELL) - up - 2)) up += 1
  const goal = tree.y - up * CELL - OVER
  if (hero.y <= goal) return
  hero.vy = -Math.sqrt(2 * GRAVITY * (hero.y - goal))
  hero.isGrounded = false
  hero.isJumping = false
}

const burnsIn = (run: Run, tree: Conjured) =>
  run.conjured.some(({ look, x, y, reach, age }) => {
    if (look !== "flare" || age > 1) return false
    const top = tree.y - tree.height
    const down = Math.max(top - y, 0, y - tree.y)
    return Math.hypot(tree.x - x, down) < reach
  })

/** A burning leaf comes down from one place of the crown after another. */
const dropLeaf = (run: Run, tree: Conjured) => {
  const { x, y, height, age } = tree
  const branches = run.conjured.filter(isBranch)
  const branch = branches[Math.floor(age / LEAF_EVERY) % (branches.length || 1)]
  const aside = Math.sin(age * 2.4)
  conjure(run, {
    spell: "suddenTree",
    look: "leaf",
    x: branch ? branch.x + (aside * branch.width) / 2 : x + aside * CELL,
    y: branch ? branch.y + LEAF_SIZE : y - height / 2,
    width: LEAF_SIZE,
    height: LEAF_SIZE,
    way: aside * 3,
  })
}

const stepLeaf = (run: Run, leaf: Conjured): boolean => {
  leaf.x += Math.sin(leaf.age * 0.12 + leaf.way) * 1.6
  leaf.y += LEAF_SPEED
  const box = boxOf(leaf)
  const foe = foesHere(run).find((one) => !one.safeSteps && isMet(one, box))
  if (foe) {
    const { freeze } = run
    tell(run, leaf, "struck")
    const damage = leaf.might * LEAF_DAMAGE
    hurtFoe(run, foe, damage, awayFrom(leaf.x, foe.x), { isLight: true })
    run.freeze = freeze
    return false
  }
  const { grid } = run.rooms[run.at]
  const isDown = cellAt(
    grid,
    Math.floor(leaf.x / CELL),
    Math.floor(leaf.y / CELL),
  )
  return isDown !== "solid" && leaf.age < LEAF_LASTS
}

const stepTree = (run: Run, tree: Conjured): boolean => {
  const { x, y, height } = tree
  const trunk = {
    left: x - TRUNK / 2,
    right: x + TRUNK / 2,
    top: y - height,
    bottom: y,
  }
  for (const shot of run.shots) {
    if (canCut(shot) && overlaps(boxOf(shot), trunk)) burst(run, shot)
  }
  if (tree.count === 0 && burnsIn(run, tree)) {
    // For so long it still burns.
    tree.count = 1
    tree.age = Math.max(tree.age, LASTS - BURNING_STEPS)
    tell(run, tree, "worked")
  }
  if (tree.count > 0 && tree.age % LEAF_EVERY === 0) dropLeaf(run, tree)
  if (tree.age < LASTS) return true
  fellTree(run)
  tell(run, tree, "ended")
  return false
}

export const suddenTree: Spell = {
  name: "A Tree, Suddenly",
  blurb: "It grows under your feet, with branches to stand on.",
  cost: 130,
  cast(run) {
    const { hero } = run
    const { grid } = run.rooms[run.at]
    const ground = groundBelow(grid, hero.x, hero.y - 1)
    if (ground === null) return false
    fellTree(run)
    run.conjured = run.conjured.filter(({ spell }) => spell !== "suddenTree")
    let high = 1
    const [column, foot] = [hero.x, ground].map((at) => Math.floor(at / CELL))
    while (
      high < BRANCHES[2] + 1 &&
      foot - high > 1 &&
      cellAt(grid, column, foot - high - 1) === "empty"
    ) {
      high += 1
    }
    const tree = conjure(run, {
      spell: "suddenTree",
      look: "sapling",
      x: hero.x,
      y: ground,
      width: TRUNK,
      height: high * CELL,
    })
    throwAside(run, tree)
    liftHero(run, tree)
    return true
  },
  step(run, thing) {
    switch (thing.look) {
      case "sapling":
        if (thing.age < GROWING_STEPS) return true
        become(thing, "tree")
        branchOut(run, thing)
        tell(run, thing, "came")
        return true
      case "tree":
        return stepTree(run, thing)
      case "leaf":
        return stepLeaf(run, thing)
      default:
        // It goes with its tree.
        return true
    }
  },
  leave: fellTree,
}
