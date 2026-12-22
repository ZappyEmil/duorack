// Every dimension you may want to tune, in mm.
export const M = {
  U: 44.45, D: 190, X: 102,          // rack unit, depth, half width
  skin: 1.66, wall: 2.46,            // honeycomb sides = 4 printed lines, posts = 6 lines (no gap fill)
  post: [11.5, 12], block: 18,       // U-shaped post (x, y) and depth of the solid joint blocks
  room: 66.7,                        // cable room at the bottom (1.5 U)
  floor: 2.8, ring: 2.4, tray: 1.8, front: 2.46, // plates: floor under the bricks, bottom of an upper frame, insert tray and lid, front
  shelf: 3, ledge: 6, lip: 1.5,      // shelf height in each U, ledge width, front lip
  rib: [1.26, 8, 5],                 // ribs that stiffen a 1U tray: thickness, height at the sides, height at the back
  peg: [7, 12, 14], gap: 0.25,       // joint peg (x, y, z) and clearance per side   <- tune with the test coupon
  m4free: 4.4, m4tap: 3.6,           // screw clearance hole / hole the M4 cuts its own thread in
  panelGap: 2.1,                     // gap between two 1U fronts: the lip (1.5) plus room to lift
  key: [14.9, 19.3], keyPanel: 1.6,  // keystone cut-out and panel thickness
  pc: [179, 182.9, 34.5], sw: [158, 101, 25],
};
