# The light of a fight

Branch `claude/fight-light`. A player said that all areas feel the same, and that monsters get lost. In a fight the room went nearly
black, so nobody saw where they were. All numbers are from bots and pictures: no player has tried it yet.

- **A room now sinks into a haze of its own color, not into the dark.** It is the mean color of its far wall, or of its sky: orange,
  deep blue, rose, slate blue, parchment. It quiets panes and lead, which hid monsters, and leaves the color. One rule for all.
- **The dark goes with whoever fights:** soft, in the deepest color of that room. Area 5's hard blots are gone.
- **Stone stays darker than the haze,** and what one stands on is a little brighter. "See danger more clearly" still darkens it all.

![Before, now, won](../shots/fight-light/fights.jpg)
![Small and out of focus: before, now](../shots/fight-light/small.jpg)

## Four ways, on the same moments of the same fights

![Before, dark around figures alone, lighter, color kept, haze](../shots/fight-light/ways.jpg)

1. **Dark around figures alone:** in full fights the blots run together, and the room is gone again.
2. **The old dusk, only lighter:** the areas are plain, but so is each pane behind the monsters.
3. **Color kept, contrast quieted:** better, though windows and furniture still call as loudly as what is small.
4. **The haze:** the strongest in a small picture, and the calmest. I chose it by eye, and measured only this one.

## Numbers, before → now, on the same steps (`npm run clear`)

| Area | Lost, %     | While striking, % | Winding up, %   | Clear       | Brightness: before, now, won |
| ---- | ----------- | ----------------- | --------------- | ----------- | ---------------------------- |
| 1    | 8.9 → 9.2   | 8.3 → 8.3         | 7.0 → 7.0       | 3.47 → 3.65 | 23, 35, 68                   |
| 2    | 12.2 → 12.7 | 3.8 → 3.8         | 17.1 → 17.1     | 3.18 → 3.71 | 26, 36, 67                   |
| 3    | 17.1 → 15.8 | 11.5 → 7.7        | **9.0 → 6.0**   | 3.15 → 3.46 | 25, 36, 130                  |
| 4    | 16.8 → 13.8 | 23.5 → 23.5       | 16.2 → 16.2     | 3.06 → 3.49 | 22, 30, 56                   |
| 5    | 13.6 → 12.1 | 23.5 → 23.5       | **26.8 → 17.1** | 2.96 → 2.99 | 65, 67, 187                  |

- Areas 1 and 2 lose 2 looks of 687 and 4 of 764 more, in area 2 by hairs: fewer are far below the limit (60 → 57).
- 1, 3 and 5 were measured just before the dark got a little wider, for area 2. 4 is four fights: another crashed.
- That crash is mended. No player could meet it: a bot only thought of breaking a walled-up door, and the real castle got a way
  without a door, which the map then looked for. All ten fights of area 4 can be measured now.
- `npm run solid`, 18 rooms: false floors 519 → 354, dim floors 12292 → 7842, **unclear sides of walls 766 → 1589**, most in area 4.
- A frame takes as long as before: 108 ms → 111 ms in the slow browser of this VM, within its noise, and 86 draws in both.
- **Still weak:** those sides, and the wall of the twin towers in area 4, which is no brighter when won than in the fight.
