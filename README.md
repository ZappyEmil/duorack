# DuoRack

A printed desk rack for three Lenovo Tiny PCs, an 8-port switch, a Raspberry Pi and the power bricks. Two frames stack on four pegs, and eight identical screws lock them.

**[Watch it build itself](https://zappyemil.github.io/duorack/)** · [Picture manual (PDF)](docs/manual/duorack-manual.pdf) · [Download the print files](https://github.com/ZappyEmil/duorack/releases/latest) · [Norsk versjon](README.nb.md)

![DuoRack, assembled](docs/img/front.jpg)

> **New design, not printed yet.** Everything below comes from the 3D model, the slicer and hand calculation. Print the test coupon first.

## Print

**[duorack-all-plates.3mf](print/duorack-all-plates.3mf)** has everything in one project, one plate per print. Open it in OrcaSlicer and print the plates in order. The coupon and the switch insert come first, so a bad fit shows up before the long prints. Change from black to white before plate 7.

The parts are nearly as big as the bed, so they cannot share plates. The same parts as single files, with the same numbers:

<!--TABLE-->
| Plate | Part | Colour | Weight | Time |
|---:|---|---|---:|---:|
| 1 | [Test coupon](print/1-test-coupon.3mf) | any | 13.0 g | 1 h 2 min |
| 2 | [Switch insert](print/2-switch-insert-black.3mf) | black | 45.8 g | 2 h 35 min |
| 3 | [Pi insert](print/3-pi-insert-black.3mf) | black | 46.8 g | 2 h 45 min |
| 4 | [Lower frame](print/4-lower-frame-black.3mf) | black | 139.9 g | 10 h 36 min |
| 5 | [Lid](print/5-lid-black.3mf) | black | 51.8 g | 3 h 14 min |
| 6 | [Door](print/6-door-black.3mf) | black | 22.8 g | 1 h 33 min |
| 7 | [Upper frame](print/7-upper-frame-white.3mf) | white | 98.9 g | 7 h 58 min |
| | **Rack, without the coupon** | black 307 g, white 99 g | **406.0 g** | **28 h 41 min** |
<!--/TABLE-->

Sliced in OrcaSlicer for an Anycubic Kobra 2 Neo: PLA, 0.4 mm nozzle, 0.2 mm layers, 3 walls, 15 % infill, 4 mm brim, no support. Weight includes the brim. Time is the slicer's estimate, so expect some difference on the printer. The settings are stored in each 3MF. On another printer, choose your own printer and settings, or use the STL files in [`print/`](print). Keep the parts turned the way they are in the file.

The largest parts need 211 × 197 mm of bed with the brim, and 170 mm of height.

## Buy

- 8 M4×10 screws, cap or pan head. Do not use 12 mm, they are too long.
- 4 M2.5×6 screws for the Raspberry Pi
- 5 keystone jacks with RJ45 on both sides
- 4 stick-on rubber feet, about 12 mm wide

## Test coupon

It is the real peg, the real pocket and one real keystone opening, cut out of the full parts.

1. Put the pocket on the peg. It should slide on with finger force.
2. Drive in an M4×10 by hand. Stop if the peg cracks.
3. Click in a keystone, and put an M2.5 screw in the small post.

If something is too tight or too loose, change `gap`, `m4tap` or `key` in [`cad/dims.mjs`](cad/dims.mjs) and build again.

## Assemble

![The ten assembly steps, drawn one after the other](docs/img/assembly.gif)

The [picture manual](docs/manual/duorack-manual.pdf) shows the same steps without words.

1. Stick the four rubber feet under the lower frame.
2. Lower the switch into its panel, ports to the front.
3. Click the five keystones into the Pi panel from behind.
4. Set the Pi down just behind the panel, slide it forward and fasten it with four M2.5 screws.
5. Lay the power bricks in the lower frame. Lead the cables out at the back.
6. Set the upper frame on the four pegs. Drive in four M4 screws from the sides.
7. Set the lid on its pegs. Four more screws.
8. Lift the front of each PC over the small lip, push it in and lower it.
9. Put the switch and Pi panels in the same way.
10. Hook the door over the two front ledges.

Cables: each PC goes from its back into the back of a keystone, and a short patch cable joins that keystone to the switch in front. The fourth keystone takes the cable from your router, and the fifth is spare. The Pi goes straight to the switch.

## What fits

| | Space in the rack |
|---|---|
| Lenovo ThinkCentre Tiny | up to 180 mm wide, 183 mm deep, 37 mm tall with feet. Drawn here: one M900 and two M910q |
| Switch | made for TP-Link TL-SG108E, 158 × 101 × 25 mm |
| Raspberry Pi 5 | with the Active Cooler |
| Power bricks | three of about 105 × 44 × 29 mm |

Measure your PC before you print the frames. If its rubber feet sit less than about 6 mm from the side edge, take them off. The rack is 204 mm wide, 193 mm deep and 306 mm tall. Every device gets one unit of height (1U, 44.45 mm). The width is the rack’s own, so panels made for 10-inch racks do not fit. To make your own panel, start with the [blank insert](print/extra-blank-insert.stl) and the measurements in [MODULES.md](MODULES.md).

## Checks

| Check | Result |
|---|---|
| Parts moved along their assembly path | 101 positions, no collision |
| Rack assembled, with every cable plugged in, PCs or panels lifted, a PC pulled out, or PCs with tall feet | no collision |
| Blank insert in all five slots | no collision |
| Lasting stress in PLA | about 0.7 MPa, design limit 3 MPa |
| 20 N push sideways at the top | about 0.3 mm movement |
| Forward pull that tips the loaded rack | about 17 N (1.7 kg) at the top |

The openings for the switch and the Pi are placed from drawings and photos, not from a test fit. Print the switch panel before the frames and hold your switch up to it.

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
node manual/build.mjs    # picture manual, needs Chrome and puppeteer-core
node manual/pictures.mjs # loading drawing, share picture and animation, also needs gifenc
node overhang.mjs    # bridges the printer has to span
```

`dims.mjs` holds the dimensions and `rack.mjs` the geometry. For CAD programs there is `duorack.step`. After slicing, put the G-code in `cad/build/gcode` and run `node numbers.mjs` to update the tables.

## Licence

Code: [MIT](LICENSE). Models, manual and pictures: [CC BY 4.0](LICENSE-MODELS.md). Not affiliated with Lenovo, TP-Link or Raspberry Pi.
