// Weight and time from OrcaSlicer, sway from cad/sway.mjs (20 N at the top, raised 25 % after a run on a finer grid). Nothing is measured on a print.
export const PARTS = { // grams, minutes, new in version 2
  'Lower frame': [150.65, 666], Base: [102.4, 421, 1], 'Frame 1U': [50.68, 227, 1], 'Frame 2U': [74.7, 353, 1], 'Upper frame': [107.33, 527], Lid: [55.97, 206.6], Door: [22.78, 93],
  'Switch insert': [50.75, 178.6], 'Pi insert': [55.24, 197], 'Patch insert': [52.27, 184, 1], 'SSD insert': [60.25, 210, 1], 'Box insert': [96.44, 271, 1], 'Blank insert': [63.61, 195],
};
export const NAMES = { Base: 'Base, bricks only', 'Frame 1U': 'Ring, 1 slot', 'Frame 2U': 'Ring, 2 slots', 'Patch insert': 'Patch panel', 'SSD insert': 'Drive panel', 'Box insert': 'Parts box', 'Blank insert': 'Blank panel', 'Switch insert': 'Switch panel', 'Pi insert': 'Pi panel' };
// Frames from the bottom up, and sway in mm
export const STACKS = {
  3: { frames: ['Base', 'Upper frame'], sway: .7, text: 'A small one: a base for the bricks and the upper frame.' },
  4: { frames: ['Base', 'Frame 1U', 'Upper frame'], sway: 1.1, text: 'The base, a ring with one slot and the upper frame.' },
  5: { frames: ['Lower frame', 'Upper frame'], sway: 2, text: 'This is version 1.' },
  6: { frames: ['Lower frame', 'Frame 1U', 'Upper frame'], sway: 3.2, text: 'Version 1 with one ring added. Four more screws, and you keep every part you have.' },
  7: { frames: ['Lower frame', 'Frame 2U', 'Upper frame'], sway: 5, text: 'Version 1 with a ring for two slots. This is as tall as it should get.' },
};
// What a slot can hold: label, printed part, weight in kg and where that weight sits, mm from the front
export const FILL = {
  pc: ['Lenovo Tiny', null, 1.32, 95], switch: ['Switch', 'Switch insert', .45, 52], pi: ['Raspberry Pi and 5 keystones', 'Pi insert', .12, 45], patch: ['8 keystones', 'Patch insert', .1, 15],
  ssd: ['Two 2.5-inch drives', 'SSD insert', .12, 60], box: ['Box for small parts', 'Box insert', .3, 50], blank: ['Blank panel', 'Blank insert', 0, 50],
};
