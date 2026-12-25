(() => {
  "use strict";

  const BL = window.BL;
  const { geometry, pushVert, face, merge } = BL.models;
  const { hexToRgb } = BL.math;

  const RED = "#e53935";
  const ORANGE = "#ff7900";
  const WHITE = "#ffffff";
  const BLACK = "#111111";
  const DARK = "#8b1717";
  const COAT = "#f3f0ea";
  const MASK = "#6e6964";
  const PATCH = "#8d8780";
  const MUZZLE = "#e7e0d8";
  const CHIN = "#f7f4ef";
  const EAR = "#5c5752";
  const EAR_IN = "#8a6e6a";
  const EYE = "#3a281e";
  const NOSE = "#2a2422";

  const boulderGeometry = (h) => {
    const geo = geometry();
    const u = h / 16;
    const rings = [
      { y: 1, r: 1.7 },
      { y: 2, r: 2.5 },
      { y: 4, r: 3.1 },
      { y: 6, r: 2.8 },
      { y: 7, r: 1.9 }
    ];
    const segments = 8;
    const colors = ["#777777", "#686868", "#929292", "#555555"];
    const vertices = [];
    for (let r = 0; r < rings.length; r++) {
      const ring = [];
      for (let i = 0; i < segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        const wobble = 1 + 0.08 * Math.sin(i * 4 + r * 2);
        ring.push(pushVert(
          geo,
          Math.cos(angle) * rings[r].r * wobble * u,
          rings[r].y * u,
          Math.sin(angle) * rings[r].r * wobble * u
        ));
      }
      vertices.push(ring);
    }
    const bottom = pushVert(geo, 0, 0.5 * u, 0);
    const top = pushVert(geo, 0, 7.5 * u, 0);
    for (let i = 0; i < segments; i++) {
      const next = (i + 1) % segments;
      face(geo, [bottom, vertices[0][i], vertices[0][next]], hexToRgb(colors[i % 4]));
      for (let r = 0; r < rings.length - 1; r++) {
        face(geo, [
          vertices[r][i],
          vertices[r + 1][i],
          vertices[r + 1][next],
          vertices[r][next]
        ], hexToRgb(colors[(i + r) % 4]));
      }
      face(geo, [
        vertices[rings.length - 1][i],
        top,
        vertices[rings.length - 1][next]
      ], hexToRgb(colors[(i + 2) % 4]));
    }
    return geo;
  };

  const place = (g, rx, ry, rz, tx, ty, tz) => {
    const v = g.verts, cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
    for (let i = 0; i < v.length; i += 3) {
      let x = v[i], y = v[i + 1], z = v[i + 2], t;
      t = y * cx - z * sx; z = y * sx + z * cx; y = t;
      t = x * cy + z * sy; z = -x * sy + z * cy; x = t;
      t = x * cz - y * sz; y = x * sz + y * cz; x = t;
      v[i] = x + tx; v[i + 1] = y + ty; v[i + 2] = z + tz;
    }
    return g;
  };

  const along = (H, sections, colors, y, z) => place(H.loft(geometry(), sections, colors), Math.PI / 2, 0, 0, 0, y, z);

  const ear = (H, side) => {
    const g = geometry();
    const pts = [[-1.35, 0], [1.4, 0.08], [1.15, 1.7], [0.2, 3.35], [-1.05, 1.7]].map(([x, y]) => [x * side, y, 0]);
    H.slab(g, pts, [0, 0, 1], 0.3, 0.82, MASK, EAR);
    H.slab(g, pts, [0, 0, -1], 0.2, 0.88, MASK, EAR);
    H.slab(g, [[-0.55 * side, 0.4, 0.32], [0.62 * side, 0.45, 0.32], [0.1 * side, 2.45, 0.32]], [0, 0, 1], 0.05, 0.88, EAR_IN);
    return place(g, 0.02, 0.18 * side, 0.38 * side, 1.7 * side, 8.95, 4.7);
  };

  const patch = (H, pts, n) => {
    const g = geometry();
    H.slab(g, pts, n, 0.05, 0.94, PATCH, PATCH);
    return g;
  };

  const bonnieBody = (H) => {
    const body = along(H, [
      [0, 2.05, 1.85, 1.15],
      [0.7, 2.65, 2.3, 1.35],
      [2.0, 2.9, 2.25, 1.45],
      [3.6, 3.05, 2.4, 1.5],
      [5.2, 3.35, 2.65, 1.55],
      [6.5, 3.05, 2.45, 1.45],
      [7.3, 2.3, 2.0, 1.2]
    ], COAT, 4.05, -4.05);
    const neck = along(H, [
      [0, 1.85, 1.55, 0.5],
      [1.35, 2.05, 1.7, 0.55]
    ], COAT, 6.25, 2.65);
    const head = along(H, [
      [0, 2.35, 1.85, 0.55],
      [0.8, 2.85, 2.15, 0.7],
      [1.9, 2.7, 1.95, 0.6],
      [2.45, 1.7, 1.2, 0.4]
    ], MASK, 7.55, 3.55);
    const muzzle = along(H, [
      [0, 1.55, 0.78, 0.28],
      [0.7, 1.35, 0.68, 0.24],
      [1.15, 0.85, 0.46, 0.16]
    ], MUZZLE, 6.85, 5.7);
    const chin = along(H, [
      [0, 1.15, 0.42, 0.16],
      [0.85, 0.85, 0.32, 0.12]
    ], CHIN, 6.35, 5.55);
    const nose = along(H, [
      [0, 0.55, 0.3, 0.12],
      [0.28, 0.42, 0.22, 0.08]
    ], NOSE, 7.0, 6.85);
    const chest = along(H, [
      [0, 1.85, 0.95, 0.34],
      [1.7, 2.05, 1.1, 0.38]
    ], CHIN, 3.05, 2.45);
    const throat = along(H, [
      [0, 1.35, 0.55, 0.22],
      [1.15, 1.45, 0.62, 0.24]
    ], CHIN, 5.55, 3.55);
    for (const side of [-1, 1]) {
      H.slab(head, [[0.38 * side, 8.02, 6.35], [1.38 * side, 7.92, 6.35], [1.46 * side, 8.78, 6.35], [0.46 * side, 8.88, 6.35]], [0, 0, 1], 0.06, 1, EYE);
      H.slab(head, [[0.62 * side, 8.18, 6.42], [1.16 * side, 8.14, 6.42], [1.18 * side, 8.68, 6.42], [0.66 * side, 8.72, 6.42]], [0, 0, 1], 0.04, 1, "#241812");
      H.slab(head, [[0.92 * side, 8.48, 6.48], [1.08 * side, 8.48, 6.48], [1.08 * side, 8.64, 6.48], [0.92 * side, 8.64, 6.48]], [0, 0, 1], 0.02, 1, WHITE);
    }
    return merge(
      body, neck, head, muzzle, chin, nose, chest, throat,
      ear(H, -1), ear(H, 1),
      patch(H, [[3.38, 6.45, 1.35], [3.38, 6.7, 2.45], [3.38, 5.85, 3.05], [3.38, 4.85, 2.55], [3.38, 5.05, 1.45]], [1, 0, 0]),
      patch(H, [[-3.38, 6.4, 1.15], [-3.38, 6.65, 2.35], [-3.38, 5.7, 2.95], [-3.38, 4.75, 2.35], [-3.38, 5.0, 1.25]], [-1, 0, 0]),
      patch(H, [[-1.85, 6.62, 0.15], [-0.55, 6.78, 0.7], [0.75, 6.68, 0.25], [1.45, 6.4, -0.7], [0.35, 6.48, -1.45], [-1.05, 6.52, -1.25], [-1.95, 6.35, -0.35]], [0, 1, 0]),
      patch(H, [[-1.05, 6.5, -2.55], [0.35, 6.62, -2.15], [1.25, 6.4, -2.75], [0.55, 6.22, -3.35], [-0.75, 6.28, -3.4], [-1.35, 6.2, -2.95]], [0, 1, 0])
    );
  };

  const bonnieLeg = (H) => H.loft(geometry(), [
    [-3.15, 0.82, 0.9, 0.26, 0, 0.14],
    [-2.7, 0.76, 0.82, 0.24, 0, 0.1],
    [-0.4, 0.84, 0.88, 0.26],
    [0.4, 1.05, 1.05, 0.3]
  ], [COAT, COAT, COAT]);

  const bonnieTail = (H) => place(H.loft(geometry(), [
    [0, 0.32, 0.32, 0.12],
    [0.7, 0.4, 0.36, 0.14],
    [1.15, 0.2, 0.18, 0.07]
  ], PATCH), -(Math.PI / 2 + 1.05), 0, 0, 0, 0, 0);

  const bonnie = (k) => {
    const H = BL.heroBody, { createNode, addChild } = BL.scene, u = k.u, h = k.h;
    const node = createNode({
      position: { x: 0.78 * h, y: -k.legH, z: -0.12 * h },
      geometry: H.scaled(bonnieBody(H), u)
    });
    const leg = H.scaled(bonnieLeg(H), u);
    node.legs = [[-1.45, 2.55], [1.45, 2.55], [-1.5, -2.85], [1.5, -2.85]].map(([x, z]) => {
      const n = createNode({ position: { x: x * u, y: 3.15 * u, z: z * u }, geometry: leg });
      addChild(node, n);
      return n;
    });
    node.tail = createNode({
      position: { x: 0, y: 4.85 * u, z: -3.85 * u },
      geometry: H.scaled(bonnieTail(H), u)
    });
    addChild(node, node.tail);
    node.packAt = { y: 6.6 * u, z: -0.5 * u, scale: 0.42 };
    return node;
  };

  BL.characters.add({
    handle: "Global-DSB",
    github: "Global-DSB",
    display: "Global-DSB",
    joined: 1761945600,
    lastCommit: 1761945600,
    look: {
      frame: 2,
      skin: RED,
      bald: true,
      hairless: true,
      cleanShaven: true,
      noBrow: true,
      noPupils: true,
      face: "none",
      height: 1
    },
    voice: {
      poke: "OOGA BOOGA! That's my ROCCO!",
      idle: [
        "Me Stone Age Global!",
        "OOGA BOOGA!",
        "Me love shiny Bitcoin!",
        "Who take my boulder?",
        "Rock is best weapon!",
        "Rocco's not an NFT",
        "DSB4LIFE",
        "LVBV",
        "Bonnie, stay close.",
        "Bonnie's the gray and white one.",
        "Good girl, Bonnie."
      ]
    },
    dress: {
      eyes(k, v) {
        k.eyeCells.push(
          [1, 4, 5],
          [1, 5, 5],
          [2, 4, 5],
          [2, 5, 5],
          [4, 4, 5],
          [4, 5, 5],
          [5, 4, 5],
          [5, 5, 5]
        );
        return true;
      },
      skull(k, v) {
        const red = k.color(RED);
        const orange = k.color(ORANGE);
        const white = k.color(WHITE);
        const black = k.color(BLACK);
        const dark = k.color(DARK);
        v.fill(0, 6, 0, 6, 0, 5, red);
        for (const x of [0, 6]) {
          v.del(x, 0, 0);
          v.del(x, 6, 0);
          v.del(x, 0, 5);
          v.del(x, 6, 5);
        }
        v.fill(1, 2, 4, 5, 5, 5, white);
        v.fill(4, 5, 4, 5, 5, 5, white);
        v.set(2, 4, 5, black);
        v.set(4, 4, 5, black);
        v.fill(2, 4, 2, 3, 6, 7, orange);
        v.set(1, 1, 6, dark);
        v.fill(2, 4, 0, 0, 6, 6, dark);
        v.set(5, 1, 6, dark);
        return true;
      },
      club(k) {
        return {
          default: boulderGeometry(k.h),
          rest: { x: 0, y: Math.PI / 2, z: 0.24 },
          carry: { x: 0, y: Math.PI / 2, z: 0.95 }
        };
      },
      extras(k) {
        k.parts.dog = bonnie(k);
        BL.scene.addChild(k.root, k.parts.dog);
      }
    }
  });
})();
