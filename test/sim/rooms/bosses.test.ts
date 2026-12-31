import { foes, type FoeName } from "@/src/sim/foes"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"

const BOSS_MARKS = (Object.keys(foes) as FoeName[])
  .map((name) => foes[name])
  .filter((foe) => "isBoss" in foe && foe.isBoss)
  .map(({ mark }) => mark)

describe("a room that isn't a boss's", () => {
  it("has none in it, as that would wall up its doors", () => {
    const others = (Object.keys(rooms) as RoomName[]).filter(
      (name) => rooms[name].kind !== "boss",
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
