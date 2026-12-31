import { foes, type FoeName } from "@/src/sim/foes"
import { UNDER_BED } from "@/src/sim/hidden/nobody"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"

const BOSS_MARKS = (Object.keys(foes) as FoeName[])
  .map((name) => foes[name])
  .filter((foe) => "isBoss" in foe && foe.isBoss)
  .map(({ mark }) => mark)

describe("a room that isn't a boss's", () => {
  // Nobody's hall is shut on purpose, and opens once he is beaten.
  it("has none in it, as that would wall up its doors", () => {
    const others = (Object.keys(rooms) as RoomName[]).filter(
      (name) => rooms[name].kind !== "boss" && name !== UNDER_BED,
    )
    for (const name of others) {
      const marks = readPicture(rooms[name]).marks.map(({ mark }) => mark)
      expect(
        marks.filter((mark) => BOSS_MARKS.includes(mark)),
        name,
      ).toEqual([])
    }
  })
})
