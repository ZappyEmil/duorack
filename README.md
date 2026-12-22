# DuoRack

A printed desk rack for three Lenovo Tiny PCs, an 8-port switch, a Raspberry Pi and the power bricks. Two frames stack on four pegs, and eight identical screws lock them.

**[Watch it build itself](https://zappyemil.github.io/duorack/)** · [Picture manual (PDF)](docs/manual/duorack-manual.pdf) · [Download the print files](https://github.com/ZappyEmil/duorack/releases/latest) · [Norsk versjon](README.nb.md)

![DuoRack, assembled](docs/img/front.jpg)

> **New design, not printed yet.** Everything below comes from the 3D model, the slicer and calculation. Print the test coupon first.

## Print

**[duorack-all-plates.3mf](print/duorack-all-plates.3mf)** has everything in one project, one plate per print. Open it in OrcaSlicer and print the plates in order. The coupon and the switch insert come first, so a bad fit shows up before the long prints. Change from black to white before plate 7.

The parts are nearly as big as the bed, so they cannot share plates. The same parts as single files, with the same numbers:

<!--TABLE-->
| Plate | Part | Colour | Weight | Time |
|---:|---|---|---:|---:|
| 1 | [Test coupon](print/1-test-coupon.3mf) | any | 14.4 g | 1 h 5 min |
| 2 | [Switch insert](print/2-switch-insert-black.3mf) | black | 50.8 g | 2 h 59 min |
| 3 | [Pi insert](print/3-pi-insert-black.3mf) | black | 55.2 g | 3 h 17 min |
| 4 | [Lower frame](print/4-lower-frame-black.3mf) | black | 150.7 g | 11 h 6 min |
| 5 | [Lid](print/5-lid-black.3mf) | black | 56.0 g | 3 h 27 min |
| 6 | [Door](print/6-door-black.3mf) | black | 22.8 g | 1 h 33 min |
| 7 | [Upper frame](print/7-upper-frame-white.3mf) | white | 107.3 g | 8 h 47 min |
| | **Rack, without the coupon** | black 335 g, white 107 g | **442.7 g** | **31 h 8 min** |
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

1. Stick the four rubber feet under the lower frame, as far out in the corners as they go. That makes it harder to tip.
2. Lower the switch into its panel, ports to the front.
3. Click the five keystones into the Pi panel from behind.
4. Set the Pi down just behind the panel, slide it forward and fasten it with four M2.5 screws.
5. Lay the power bricks in the lower frame. Lead the cables out through the three openings at the back. A mains plug of 28 × 20 mm passes.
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

Version 2 will add rings that make the rack taller. Try the [planner](https://zappyemil.github.io/duorack/v2/). It is a prototype, and the new parts have no print files yet.

## Checks

| Check | Result |
|---|---|
| Parts moved along their assembly path | 101 positions, no collision |
| Rack assembled, with every cable plugged in, PCs or panels lifted, a PC pulled out, or PCs with tall feet | no collision |
| Blank insert in all five slots | no collision |
| Lasting stress in PLA, all equipment in place | about 3 MPa in the floor under the bricks, 1.4 MPa under the switch. Design limit 3 MPa |
| 20 N (2 kg) push sideways at the top | about 2 mm movement |
| 20 N plug pushed into the middle keystone | the panel gives 1.1 mm |
| Forward pull that tips the loaded rack | about 16 N (1.6 kg) at the top |
| Things on the lid | up to 0.5 kg |

The openings for the switch and the Pi are placed from drawings and photos, not from a test fit. Print the switch panel before the frames and hold your switch up to it.

The strength numbers come from a finite element calculation on the print files. It treats the screwed joints as solid, so a real rack gives a little more. Sideways sway was 1.7 mm on the normal grid and 2.1 mm on a finer one.

Pull out one PC at a time. With all three out, the rack can tip by itself. Hold the rack with one hand when you push in a plug. PLA softens near 55–60 °C, so keep the rack out of closed cabinets and direct sun.

## Change the design

The rack is generated from one script. You need Node 22 or newer and [SolidCraft](https://github.com/tangency-labs/solidcraft) (tested with 0.68.0).

```sh
cd cad
export SOLIDCRAFT=/path/to/solidcraft-cli   # not needed if it is on PATH
bash check.sh        # build and look for overlaps
node motion.mjs      # move every part along its assembly path
bash export.sh       # STL, STEP, 3MF and the web model
node structure.mjs   # strength, sway and tipping, about a minute
node manual/build.mjs    # picture manual, needs Chrome and puppeteer-core
node manual/pictures.mjs # loading drawing, share picture and animation, also needs gifenc
node overhang.mjs    # bridges the printer has to span
```

`dims.mjs` holds the dimensions and `rack.mjs` the geometry. For CAD programs there is `duorack.step`. After slicing, put the G-code in `cad/build/gcode` and run `node numbers.mjs` to update the tables.

## Licence

Code: [MIT](LICENSE). Models, manual and pictures: [CC BY 4.0](LICENSE-MODELS.md). Not affiliated with Lenovo, TP-Link or Raspberry Pi.
