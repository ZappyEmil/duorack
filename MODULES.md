# Making your own panel

DuoRack follows the height of real racks and has a width of its own. This page lists the measurements a new panel or frame must keep. They describe version 1 and will stay the same in version 2.

The easiest way in is [`extra-blank-insert.stl`](print/extra-blank-insert.stl) (or the [3MF](print/extra-blank-insert.3mf)): a plain panel with a tray. Cut your openings in it. In `cad/rack.mjs` the same part comes from one call, `insert(...)`, which takes a list of openings.

All numbers are in mm. x is width from the middle, y is depth from the front, z is up.

## One slot

| | |
|---|---:|
| Height of one unit (1U) | 44.45 |
| Slots | 5, two in the lower frame and three in the upper |
| Free width between the posts | 181 |
| Free depth, front to back | 190 |
| Device on a tray | up to about 179 wide, 185 deep and 37 tall |

## Panel and tray

| | |
|---|---:|
| Panel, width × height | 204 × 42.35 |
| Panel thickness | 2.46 |
| Gap between two panels | 2.1 |
| Tray, width × thickness | 179 × 1.8 |
| Tray depth | as needed, 107 on the switch |
| Two runners to the rear ledges, width | 10 |
| Runners end at depth | 187.2 |
| Side ribs, x from the middle, height above the tray | 82.4 to 83.66, 8 |
| Highest point behind the panel, above the slot | 42.3 |

The bottom of the panel is level with the underside of the tray. The tray rests on four ledges, 6 mm wide. The front ledges have a lip, 1.5 high and 2 deep. The tray needs a notch over each lip: everything outside x = ±83.7, from the panel and 2.6 back.

Keep the ribs along the runners and behind the tray, and the gussets in the corners. Without them a 1.8 mm tray sags under half a kilo and the panel bends when you push in a plug. With them a tray carries 1 kg.

The gap of 2.1 is what lets you lift a panel over the lip without hitting the one above. Do not fill it.

## Stacking joint

| | |
|---|---:|
| Pegs | 4, on top of every frame |
| Peg, x × y × height | 7 × 12 × 14, top edge chamfered 1.2 |
| Peg centres | x = ±96.2, y = 9 and 181 |
| Pocket | 0.25 larger on each side, 14.6 deep |
| M4×10 screw from the side | 7 above the joint |
| Hole in the pocket / in the peg | 4.4 / 3.6 |

Any frame with these pegs on top and these pockets below fits between the two frames or under the lid. A frame with an open back does not stop sideways sway, so keep the frame with the arch on top. A taller rack tips more easily, so check that before you build higher.

## Printing

Front openings print without support if the top closes at 45 degrees to a bridge of about 4 mm, like the port openings on the switch panel. Print one panel and test it in the rack before you make more.
