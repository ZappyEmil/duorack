# DuoRack

A printed desk rack for three Lenovo Tiny PCs, an 8-port switch, a Raspberry Pi and the power bricks. Two frames stack on four pegs, and eight identical screws lock them.

**[Open the interactive 3D view](https://zappyemil.github.io/duorack/)** · [Download the print files](https://github.com/ZappyEmil/duorack/releases/latest) · [Norsk versjon](README.nb.md)

![DuoRack, assembled](docs/img/front.jpg)

> **New design, not printed yet.** Everything below comes from the 3D model, the slicer and hand calculation. Print the test coupon first.

## Print

<!--TABLE-->
| Print file | Colour | Weight | Time |
|---|---|---:|---:|
| [Test coupon](print/0-test-coupon.3mf) | any | 12.9 g | 1 h 1 min |
| [Lower frame](print/1-lower-frame-black.3mf) | black | 139.9 g | 10 h 36 min |
| [Upper frame](print/2-upper-frame-white.3mf) | white | 98.9 g | 7 h 58 min |
| [Lid](print/3-lid-black.3mf) | black | 51.8 g | 3 h 14 min |
| [Door](print/4-door-white.3mf) | white | 22.7 g | 1 h 33 min |
| [Switch insert](print/5-switch-insert-black.3mf) | black | 42.1 g | 2 h 25 min |
| [Pi insert](print/6-pi-insert-black.3mf) | black | 47.4 g | 2 h 42 min |
| **Rack, without the coupon** | black 281 g, white 122 g | **402.8 g** | **28 h 28 min** |
<!--/TABLE-->

Sliced in OrcaSlicer for an Anycubic Kobra 2 Neo: PLA, 0.4 mm nozzle, 0.2 mm layers, 3 walls, 15 % infill, 4 mm brim, no support. Weight includes the brim. Time is the slicer's estimate, so expect some difference on the printer. The settings are stored in each 3MF. Keep the parts turned the way they are in the file.

The largest parts need 211 × 197 mm of bed with the brim, and 170 mm of height.

## Buy

- 8 M4×10 screws, cap or pan head. Do not use 12 mm, they are too long.
- 4 M2.5×6 screws for the Raspberry Pi
- 4 keystone jacks
- 4 small stick-on rubber feet

## Test coupon

It is the real peg, the real pocket and one real keystone opening, cut out of the full parts.

1. Put the pocket on the peg. It should slide on with finger force.
2. Drive in an M4×10 by hand. Stop if the peg cracks.
3. Click in a keystone, and put an M2.5 screw in the small post.

If something is too tight or too loose, change `gap`, `m4tap` or `key` in [`cad/dims.mjs`](cad/dims.mjs) and build again.

## Assemble

![DuoRack, taken apart](docs/img/open.jpg)

1. Lay the power bricks in the lower frame. Lead the cables out at the back.
2. Set the upper frame on the four pegs. Drive in four screws from the sides.
3. Set the lid on its pegs. Four more screws.
4. Lift the front of each PC over the small lip, push it in and lower it.
5. Snap the thin print fins out of the two inserts. Screw the Pi to its posts, click in the keystones, and put both inserts in like the PCs.
6. Hook the door over the two front ledges.

## What fits

| | Space in the rack |
|---|---|
| Lenovo ThinkCentre Tiny | up to 180 mm wide, 183 mm deep, 37 mm tall with feet |
| Switch | made for TP-Link TL-SG108E, 158 × 101 × 25 mm |
| Raspberry Pi 5 | with the Active Cooler |
| Power bricks | three of about 105 × 44 × 29 mm |

Measure your PC before you print the frames. If its rubber feet sit less than about 6 mm from the side edge, take them off. The rack is 204 mm wide, 193 mm deep and 306 mm tall. It uses 1U spacing (44.45 mm) but not the hole pattern of 10-inch racks.

## Checks

| Check | Result |
|---|---|
| Parts moved along their assembly path | 73 positions, no collision |
| Rack assembled, PCs lifted, pulled out, or with tall feet | no collision except the print fins, which snap out |
| Lasting stress in PLA | about 0.7 MPa, design limit 3 MPa |
| 20 N push sideways at the top | about 0.3 mm movement |
| Forward pull that tips the loaded rack | about 17 N (1.7 kg) at the top |

Pull out one PC at a time. With all three out, the rack nearly tips by itself. PLA softens near 55–60 °C, so keep the rack out of closed cabinets and direct sun.

## Change the design

The rack is generated from one script. You need Node 22 or newer and [SolidCraft](https://github.com/tangency-labs/solidcraft) (tested with 0.68.0).

```sh
cd cad
export SOLIDCRAFT=/path/to/solidcraft-cli   # not needed if it is on PATH
bash check.sh        # build and look for overlaps
node motion.mjs      # move every part along its assembly path
node structure.mjs   # strength and tipping estimates
bash export.sh       # STL, STEP, 3MF and the web model
node overhang.mjs    # bridges the printer has to span
```

`dims.mjs` holds the dimensions and `rack.mjs` the geometry. For CAD programs there is `duorack.step`. After slicing, put the G-code in `cad/build/gcode` and run `node numbers.mjs` to update the tables.

## Licence

Code: [MIT](LICENSE). Models and pictures: [CC BY 4.0](LICENSE-MODELS.md). Not affiliated with Lenovo, TP-Link or Raspberry Pi.
