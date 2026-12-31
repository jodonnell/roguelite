import { TRAP_ROOMS, testUnhurt } from "./unhurt"

testUnhurt(TRAP_ROOMS.filter((_, i) => i % 3 === 2))
