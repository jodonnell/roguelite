import { testRooms } from "./testRooms"

testRooms((kind) => kind !== "hall" && kind !== "trap")
