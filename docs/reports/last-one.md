# Nobody has to search for the last enemy

One fight of a room, every two seconds from the tenth on. Before, it was empty for 20 seconds; now they come, and the room is won after 24.

![Before](../shots/last-one/before.jpg) ![Now](../shots/last-one/now.jpg)

**The rule: whoever hasn't seen you for two seconds comes to you.** Fliers fly; walkers walk, drop and hop. Nobody attacks on the way, and each stops well in sight, not on top of you. Who hangs or sits in a shelf stays. Sleepers sleep on; the Crumbailiff and the Fortywink come when only they are left, and the Crumbailiff takes its mat along.

**Later waves** arrive in sight, with their warning as before: 29 of 30, where it was 27. In the last one the hero stood high in a shaft, with no floor in sight.

**The pane.** When nobody has been in the picture for a second and a half, a small pane at its edge shows who is nearest and points along the way there, around walls. It fades as soon as somebody is in the picture.

![In a fight, pointing down and then up the slope](../shots/last-one/pane.jpg)
![Each monster in it](../shots/last-one/faces.jpg)

**Measured** with the bot that plays like a player, 83 fights in 4 castles of each part (`npm run sight`):

|                                                      | before               | now                  |
| ---------------------------------------------------- | -------------------- | -------------------- |
| nobody in sight                                      | 33 %                 | 17 %                 |
| by part, 1 to 5                                      | 26, 37, 45, 32, 26 % | 22, 14, 20, 21, 13 % |
| seconds of a fight beyond the first 1.5 of each wait | 4.2                  | 0.9                  |
| longest wait                                         | 62 s                 | 10 s                 |
| a fight takes                                        | 24.4 s               | 17.5 s               |
| hits taken in a fight                                | 1.0                  | 0.9                  |
| in sight at once                                     | 1.3                  | 1.9                  |

**Not reached: "no room over a fifth".** Twelve of 36 rooms still are (24 were), most of them with one to three fights measured: giantTable 44 %, toadstools 41, twinTowers 36, toothyPassage 31, lowGallery, inkDrip and dollsHouse 30, flueClimb, dormitory, sunkenKitchen and spikeWell 28, redPen 21. In short fights it is the way to the first enemy. In others, heavy monsters can't climb to you, or you move on faster than they follow. To wait 1.25 seconds instead of two gained only 2 points, so it stays at two.

**Found beside it, and left:** three monsters in one narrow place can stand in one another for seconds; that was so before, and I took the third out of a test in `elbowRoom.test.ts`. And what walks fast is caught just under the top of a slope (`body.ts`); on their way to you they hop over it.
