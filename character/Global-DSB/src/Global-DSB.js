(() => {
  "use strict";

  const BL = window.BL;
  const { geometry, pushVert, face, merge, box, bevelBox } = BL.models;
  const { hexToRgb } = BL.math;

  const RED = "#e53935";
  const ORANGE = "#ff7900";
  const WHITE = "#ffffff";
  const BLACK = "#111111";
  const DARK = "#8b1717";
  const GOLD = "#e6b422";
  const GOLD_HI = "#ffe08a";
  const GOLD_DK = "#9a6a12";
  const COIN = "#f7931a";
  const COIN_DK = "#b85e00";
  const INK = "#6a3200";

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

  const rayGun = (h) => {
    const H = BL.heroBody;
    const alongZ = (sections, colors, y) => place(H.loft(geometry(), sections.map(([z, r]) => [z * h, r * h, r * h, r * 0.35 * h]), colors), Math.PI / 2, 0, 0, 0, y * h, 0);
    const bits = [
      bevelBox({ w: 0.08 * h, h: 0.12 * h, d: 0.26 * h, bevel: 0.01 * h, color: GOLD_DK, offset: { y: -0.025 * h, z: -0.37 * h } }),
      box({ w: 0.086 * h, h: 0.13 * h, d: 0.022 * h, color: GOLD, offset: { y: -0.035 * h, z: -0.51 * h } }),
      bevelBox({ w: 0.1 * h, h: 0.12 * h, d: 0.38 * h, bevel: 0.012 * h, color: GOLD_HI, offset: { y: 0.01 * h, z: -0.03 * h } }),
      bevelBox({ w: 0.07 * h, h: 0.028 * h, d: 0.24 * h, bevel: 0.006 * h, color: GOLD, offset: { y: 0.078 * h, z: 0.01 * h } }),
      bevelBox({ w: 0.052 * h, h: 0.17 * h, d: 0.058 * h, bevel: 0.008 * h, color: GOLD_DK, offset: { y: -0.135 * h, z: -0.184 * h } }),
      box({ w: 0.04 * h, h: 0.012 * h, d: 0.09 * h, color: GOLD, offset: { y: -0.128 * h, z: -0.1 * h } }),
      box({ w: 0.014 * h, h: 0.042 * h, d: 0.012 * h, color: GOLD_HI, offset: { y: -0.082 * h, z: -0.112 * h } }),
      bevelBox({ w: 0.088 * h, h: 0.09 * h, d: 0.2 * h, bevel: 0.01 * h, color: GOLD, offset: { y: -0.004 * h, z: 0.25 * h } }),
      box({ w: 0.034 * h, h: 0.034 * h, d: 0.28 * h, color: GOLD_HI, offset: { y: -0.008 * h, z: 0.48 * h } }),
      box({ w: 0.012 * h, h: 0.036 * h, d: 0.014 * h, color: GOLD, offset: { y: 0.09 * h, z: -0.16 * h } }),
      box({ w: 0.01 * h, h: 0.04 * h, d: 0.012 * h, color: GOLD, offset: { y: 0.078 * h, z: 0.58 * h } }),
      alongZ([[0.36, 0.022], [0.4, 0.03]], [GOLD, GOLD_HI], -0.008)
    ];
    for (const z of [0.42, 0.48, 0.54]) {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        bits.push(box({
          w: 0.016 * h, h: 0.016 * h, d: 0.018 * h, color: "#ffb020", emissive: 1.15,
          offset: { x: Math.cos(a) * 0.04 * h, y: -0.008 * h + Math.sin(a) * 0.04 * h, z: z * h }
        }));
      }
    }
    bits.push(alongZ([[0.58, 0.03], [0.64, 0.042], [0.68, 0.024]], [GOLD_HI, GOLD, "#ffe08a"], -0.008));
    bits.push(box({ w: 0.028 * h, h: 0.028 * h, d: 0.02 * h, color: "#ffd27a", emissive: 1.35, offset: { y: -0.008 * h, z: 0.69 * h } }));
    const badge = geometry();
    const facePts = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      facePts.push([0.056 * h, 0.012 * h + Math.sin(a) * 0.03 * h, -0.02 * h + Math.cos(a) * 0.03 * h]);
    }
    H.slab(badge, facePts, [1, 0, 0], 0.008 * h, 0.92, COIN, COIN_DK);
    bits.push(badge);
    const mark = (w, hh, d, y, z) => bits.push(box({ w: 0.006 * h, h: hh * h, d: d * h, color: "#ffc233", emissive: 1.25, offset: { x: 0.066 * h, y: y * h, z: z * h } }));
    mark(0.006, 0.026, 0.006, 0.012, -0.028);
    mark(0.006, 0.026, 0.006, 0.012, -0.012);
    mark(0.006, 0.007, 0.018, 0.022, -0.016);
    mark(0.006, 0.007, 0.018, 0.012, -0.014);
    mark(0.006, 0.007, 0.018, 0.002, -0.016);
    return merge(...bits);
  };

  const COAT = "#f7f4ef";
  const COAT_SHADE = "#e6dfd6";
  const MASK = "#6d757c";
  const MASK_DK = "#4e565c";
  const PATCH = "#555e66";
  const MUZZLE = "#f4efe8";
  const CHIN = "#fffdfb";
  const EAR = "#5c646a";
  const EAR_IN = "#d4b4ae";
  const IRIS = "#2c221c";
  const NOSE = "#1c1816";
  const FOLD = "#4a5156";

  const along = (H, sections, colors, y, z) => place(H.loft(geometry(), sections, colors), Math.PI / 2, 0, 0, 0, y, z);

  const plate = (H, pts, half, shrink, color, side) => {
    const g = geometry();
    const foot = pts.map(([x, y]) => [x, y, 0]);
    H.slab(g, foot, [0, 0, 1], half, shrink, color, side || color);
    H.slab(g, foot, [0, 0, -1], half, shrink, color, side || color);
    return g;
  };

  const oval = (cx, cy, rx, ry, z, n = 8) => {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, z]);
    }
    return pts;
  };

  const bonnieEar = (H, side) => {
    const outline = [[-1.85, 0], [1.9, 0.05], [2.25, 0.9], [2.05, 2.05], [1.15, 3.05], [0.05, 3.35], [-1.15, 2.85], [-1.95, 1.7], [-2.05, 0.55]];
    const g = plate(H, outline.map(([x, y]) => [x * side, y]), 0.16, 0.9, MASK, EAR);
    H.slab(g, [[-1.0 * side, 0.45, 0.17], [1.05 * side, 0.5, 0.17], [1.15 * side, 1.85, 0.17], [0.25 * side, 2.55, 0.17], [-0.85 * side, 1.7, 0.17]], [0, 0, 1], 0.03, 0.9, EAR_IN);
    return place(g, -0.06, 0.22 * side, 0.12 * side, 2.35 * side, 8.55, 5.7);
  };

  const bonnieEye = (H, head, side) => {
    const z = 7.06, x = 1.55 * side, y = 7.42;
    H.slab(head, oval(x, y, 0.62, 0.56, z), [0, 0, 1], 0.08, 1, "#161210");
    H.slab(head, oval(x, y - 0.02, 0.38, 0.34, z + 0.06), [0, 0, 1], 0.045, 1, IRIS);
    H.slab(head, oval(x + 0.05 * side, y - 0.02, 0.18, 0.17, z + 0.1), [0, 0, 1], 0.025, 1, "#0e0c0a");
    H.slab(head, oval(x - 0.12 * side, y + 0.14, 0.08, 0.08, z + 0.12, 6), [0, 0, 1], 0.014, 1, WHITE);
  };

  const bonnieBody = (H) => {
    const body = along(H, [
      [-5.5, 2.2, 1.75, 0.58],
      [-4.3, 2.85, 2.25, 0.75],
      [-2.5, 3.15, 2.45, 0.85],
      [-0.5, 3.2, 2.35, 0.88],
      [1.5, 3.45, 2.7, 0.95],
      [3.2, 3.3, 2.5, 0.9],
      [4.4, 2.45, 1.9, 0.62]
    ], COAT, 3.7, 0);
    const shoulder = place(plate(H, [[-1.55, -1.35], [1.6, -1.15], [1.8, 0.4], [0.6, 1.5], [-1.4, 1.15]], 0.12, 0.94, PATCH, MASK_DK), Math.PI / 4, 0.1, 1.52, 3.25, 4.45, 0.9);
    const backPatch = place(plate(H, [[-1.6, -1.05], [1.4, -1.15], [1.7, 0.3], [0.1, 1.1], [-1.55, 0.55]], 0.05, 0.94, PATCH, MASK_DK), 1.45, 0.05, 0.02, 0.05, 6.2, -1.2);
    const hipPatch = place(plate(H, [[-1.05, -0.85], [1.15, -0.7], [1.05, 0.75], [-0.95, 0.9]], 0.12, 0.94, PATCH, MASK_DK), Math.PI / 4, -0.05, -1.45, -3.2, 4.4, -2.7);
    const chest = along(H, [
      [2.5, 2.35, 1.4, 0.42],
      [3.6, 2.65, 1.55, 0.46],
      [4.55, 2.15, 1.25, 0.36]
    ], CHIN, 2.45, 0);
    const neck = along(H, [
      [3.2, 2.15, 1.75, 0.55],
      [4.5, 2.35, 1.9, 0.58],
      [5.6, 2.15, 1.7, 0.52]
    ], MASK, 5.45, 0);
    const throat = along(H, [
      [3.6, 1.5, 0.82, 0.24],
      [4.8, 1.7, 0.92, 0.28],
      [5.7, 1.4, 0.75, 0.22]
    ], CHIN, 4.45, 0);
    const head = along(H, [
      [4.7, 2.55, 1.9, 0.62],
      [5.45, 3.4, 2.3, 0.88],
      [6.3, 3.55, 2.4, 0.92],
      [7.0, 3.25, 2.15, 0.8]
    ], MASK, 6.95, 0);
    const muzzle = along(H, [
      [6.65, 2.2, 0.95, 0.3],
      [7.15, 2.35, 1.02, 0.32],
      [7.55, 1.9, 0.8, 0.25],
      [7.8, 1.2, 0.52, 0.16]
    ], MUZZLE, 6.15, 0);
    const jowlL = along(H, [[6.9, 0.68, 0.48, 0.15], [7.7, 0.52, 0.36, 0.11]], MUZZLE, 5.8, 0);
    const jowlR = along(H, [[6.9, 0.68, 0.48, 0.15], [7.7, 0.52, 0.36, 0.11]], MUZZLE, 5.8, 0);
    place(jowlL, 0, 0, 0, -1.8, 0, 0);
    place(jowlR, 0, 0, 0, 1.8, 0, 0);
    const chin = along(H, [
      [6.85, 1.5, 0.38, 0.12],
      [7.7, 1.2, 0.3, 0.1]
    ], CHIN, 5.5, 0);
    const nose = along(H, [
      [7.6, 0.88, 0.42, 0.14],
      [7.98, 0.62, 0.3, 0.1]
    ], NOSE, 6.35, 0);
    const wrinkle = (y, z, w) => {
      const g = geometry();
      H.slab(g, [[-w, y, z], [w, y, z], [w * 0.88, y - 0.13, z], [-w * 0.88, y - 0.13, z]], [0, 0, 1], 0.04, 1, FOLD);
      return g;
    };
    for (const side of [-1, 1]) bonnieEye(H, head, side);
    H.slab(muzzle, [[-1.6, 6.0, 7.5], [1.6, 6.0, 7.5], [1.35, 5.84, 7.64], [-1.35, 5.84, 7.64]], [0, -0.15, 1], 0.03, 1, "#3a3030");
    return merge(
      body, shoulder, backPatch, hipPatch, chest, neck, throat, head, muzzle, jowlL, jowlR, chin, nose,
      wrinkle(8.2, 7.08, 1.85), wrinkle(7.92, 7.06, 2.05), wrinkle(7.64, 7.04, 1.7),
      bonnieEar(H, -1), bonnieEar(H, 1)
    );
  };

  const bonnieLeg = (H) => {
    const leg = H.loft(geometry(), [
      [-2.42, 1.05, 1.15, 0.3, 0, 0.2],
      [-1.8, 0.98, 1.05, 0.28, 0, 0.08],
      [-0.25, 1.15, 1.15, 0.32],
      [0.55, 1.45, 1.42, 0.4]
    ], [CHIN, COAT, COAT_SHADE]);
    const pad = H.loft(geometry(), [
      [-2.55, 0.52, 0.44, 0.13, 0, 0.26],
      [-2.25, 0.44, 0.36, 0.11, 0, 0.26]
    ], "#c4aaa4");
    return merge(leg, pad);
  };

  const bonnieTail = (H) => place(H.loft(geometry(), [
    [0, 0.42, 0.38, 0.12],
    [0.4, 0.5, 0.42, 0.14],
    [0.85, 0.32, 0.28, 0.1],
    [1.15, 0.14, 0.12, 0.05]
  ], [PATCH, PATCH, COAT]), -(Math.PI / 2 + 0.7), 0, 0, 0, 0, 0);

  const bonnie = (k) => {
    const H = BL.heroBody, { createNode, addChild } = BL.scene, u = k.u, h = k.h;
    const node = createNode({
      position: { x: 0.78 * h, y: -k.legH, z: -0.12 * h },
      geometry: H.scaled(bonnieBody(H), u)
    });
    const leg = H.scaled(bonnieLeg(H), u);
    node.legs = [[-1.9, 2.45], [1.9, 2.45], [-1.95, -2.7], [1.95, -2.7]].map(([x, z]) => {
      const n = createNode({ position: { x: x * u, y: 2.42 * u, z: z * u }, geometry: leg });
      addChild(node, n);
      return n;
    });
    node.tail = createNode({
      position: { x: 0, y: 4.85 * u, z: -5.35 * u },
      geometry: H.scaled(bonnieTail(H), u)
    });
    addChild(node, node.tail);
    node.packAt = { y: 6.4 * u, z: -0.45 * u, scale: 0.42 };
    return node;
  };

  const rgbOf = (color) => typeof color === "string" ? hexToRgb(color) : color;
  const near = (color, hex) => {
    const a = rgbOf(color), b = hexToRgb(hex);
    return Math.abs(a[0] - b[0]) < 3 && Math.abs(a[1] - b[1]) < 3 && Math.abs(a[2] - b[2]) < 3;
  };
  const leopard = (k) => {
    const body = BL.bodyFrameV2.build(k);
    const geo = body.torso;
    const tan = hexToRgb("#dba847");
    const cloth = ["#16535a", "#103d49", "#67331f", "#48221a", "#ce8746", "#96562f"];
    for (const f of geo.faces) if (cloth.some((hex) => near(f.color, hex))) f.color = tan;
    const bits = [];
    let n = 0;
    for (const f of geo.faces) {
      if (!near(f.color, "#dba847")) continue;
      let x = 0, y = 0, z = 0;
      for (const i of f.i) {
        x += geo.verts[i * 3];
        y += geo.verts[i * 3 + 1];
        z += geo.verts[i * 3 + 2];
      }
      const c = f.i.length;
      n += 1;
      if (n % 2) continue;
      bits.push(box({
        w: 0.026, h: 0.018, d: 0.01,
        color: n % 4 ? "#2a180c" : "#3d2412",
        offset: { x: x / c, y: y / c, z: z / c + (z >= 0 ? 0.008 : -0.008) }
      }));
    }
    if (bits.length) {
      const spots = merge(...bits);
      const base = geo.verts.length / 3;
      for (let i = 0; i < spots.verts.length; i++) geo.verts.push(spots.verts[i]);
      const added = spots.faces.map((f) => ({ i: f.i.map((v) => v + base), color: f.color, emissive: f.emissive || 0 }));
      geo.faces.splice(geo.buckle, 0, ...added);
      geo.buckle += added.length;
    }
    return body;
  };

  BL.characters.add({
    handle: "Global-DSB",
    github: "Global-DSB",
    display: "Global-DSB",
    joined: 1761945600,
    lastCommit: 1798244115,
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
      model(k) {
        return leopard(k);
      },
      extras(k) {
        const { removeChild } = BL.scene;
        k.parts.gunBody.geometry = rayGun(k.h);
        k.parts.gunBody.visible = true;
        for (const round of k.parts.gunBananas) if (round.parent === k.parts.gun) removeChild(k.parts.gun, round);
        k.parts.gunBananas.length = 0;
        k.parts.dog = bonnie(k);
        BL.scene.addChild(k.root, k.parts.dog);
      }
    }
  });
})();
