// Electricity for dying enemies: four arcs that run left to right (512 x 128) and one burst (256 x 256).
// Added to the scene as rgb * alpha, so transparency = brightness. KIND (arc0..arc3, flare) is set by make_arcs.ps1.
// Method: jagged midpoint-displacement lines are filled as white tapering strokes on a map at 4x size; the halo and glows are
// spread and blurred copies of that map, each used as the mask of a coloured layer. Seeded, so every run gives the same picture.
// models/beams/make_beams.ps1 reuses this for the arc tower and the Zapper's bolt: it sets OUT_NAME, OUT_DIR, SEED and TONE (four colours, wide glow to core) first.
var OWN = typeof OUT_NAME == "undefined", NAME = OWN ? "fx_" + KIND : OUT_NAME, TN = OWN ? [[255, 58, 228], [255, 84, 238], [255, 186, 248], [255, 252, 255]] : TONE;
DIR = OWN ? "Z:/Claude_playground/foundry-siege-models/enemy_fx/" : OUT_DIR;
run(function () {
  var Z = 4, FLARE = KIND == "flare", W = FLARE ? 1024 : 2048, H = FLARE ? 1024 : 512, MY = H / 2;
  doc = app.documents.add(W, H, 72, NAME, NewDocumentMode.RGB, DocumentFill.TRANSPARENT); bw();
  seed(OWN ? { arc0: 7103, arc1: 2851, arc2: 9377, arc3: 6151, flare: 4729 }[KIND] : SEED);

  // jagged line from a to b: every halving pushes the middle sideways, less each time
  function jag(a, b, amp, rough, step) {
    var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy);
    if (len < step) return [a, b];
    var t = rr(0.36, 0.64), k = amp * (rnd() < 0.5 ? -1 : 1) * rr(0.25, 1);
    var m = [a[0] + dx * t - dy / len * k, a[1] + dy * t + dx / len * k];
    var L = jag(a, m, amp * rough, rough, step), R = jag(m, b, amp * rough, rough, step);
    return L.concat(R.slice(1));
  }
  function via(pts, amp, rough, step) { // jagged line through given points
    var p = [pts[0]], i;
    for (i = 1; i < pts.length; i++) p = p.concat(jag(pts[i - 1], pts[i], amp, rough, step).slice(1));
    return p;
  }
  // stroke: width(t) in finished pixels, light(t) 0..255; a few segments share one fill
  function stroke(l, p, width, light) {
    var n = p.length - 1, i, j, t, a, b, d, ux, uy, w0, w1, any, v;
    doc.activeLayer = l;
    for (i = 0; i < n; i += 4) {
      v = light((i + 2) / n); if (v < 6) continue; any = false;
      for (j = i; j < Math.min(n, i + 4); j++) {
        a = p[j]; b = p[j + 1]; d = Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2)); if (d < 0.5) continue;
        ux = (b[0] - a[0]) / d; uy = (b[1] - a[1]) / d; w0 = Math.max(0.9, width(j / n) * Z / 2); w1 = Math.max(0.9, width((j + 1) / n) * Z / 2);
        doc.selection.select([[a[0] - ux * w0 * 0.6 - uy * w0, a[1] - uy * w0 * 0.6 + ux * w0], [b[0] + ux * w1 * 0.6 - uy * w1, b[1] + uy * w1 * 0.6 + ux * w1],
          [b[0] + ux * w1 * 0.6 + uy * w1, b[1] + uy * w1 * 0.6 - ux * w1], [a[0] - ux * w0 * 0.6 + uy * w0, a[1] - uy * w0 * 0.6 - ux * w0]], any ? SelectionType.EXTEND : SelectionType.REPLACE, 0, true);
        any = true;
      }
      if (any) { doc.selection.fill(grey(Math.round(Math.min(255, v)))); doc.selection.deselect(); }
    }
  }
  function wave(lo, hi, f) { // slow uneven change along a line
    var h = [rr(0, 6.28), rr(0, 6.28), rr(0, 6.28)];
    return function (t) { var s = 0.5 + 0.24 * Math.sin(t * f + h[0]) + 0.16 * Math.sin(t * f * 2.3 + h[1]) + 0.1 * Math.sin(t * f * 5.1 + h[2]); return lo + (hi - lo) * s; };
  }
  var todo = []; // drawn last to first, so the main line lies over its branches
  function line(p, width, light) { todo.push([p, width, light]); }
  // branch that forks off path p at fraction f, leaves at angle da from the line's direction and tapers out
  function fork(p, f, da, len, w, v, depth) {
    var i = Math.round(f * (p.length - 1)), i0 = Math.max(0, i - 5), i1 = Math.min(p.length - 1, i + 5), a = Math.atan2(p[i1][1] - p[i0][1], p[i1][0] - p[i0][0]) + da;
    var m = [p[i][0] + Math.cos(a) * len * 0.45, p[i][1] + Math.sin(a) * len * 0.45], a2 = a - da * rr(0.2, 0.7), e = [m[0] + Math.cos(a2) * len * 0.55, m[1] + Math.sin(a2) * len * 0.55];
    if (!FLARE) { m[1] = Math.max(56, Math.min(H - 56, m[1])); e[1] = Math.max(46, Math.min(H - 46, e[1])); }
    var q = via([p[i], m, e], len * 0.075, 0.6, 15);
    line(q, function (t) { return w * (1 - 0.8 * t); }, function (t) { return v * (1 - 0.8 * Math.pow(t, 1.4)); });
    if (depth) fork(q, rr(0.35, 0.6), (da > 0 ? -1 : 1) * rr(0.5, 0.9), len * rr(0.4, 0.55), w * 0.65, v * 0.75, depth - 1);
    return q;
  }

  var g = mapBegin("map core"), base = add(g, 0), p, q, i, a, r, lw, li;
  if (KIND == "arc0") { // calm: one bow, small kinks
    p = via([[0, MY], [430, MY - 62], [1010, MY - 108], [1590, MY - 70], [W, MY]], 30, 0.56, 15);
    line(p, wave(1.9, 3.9, 13), wave(215, 262, 9));
    fork(p, 0.30, -0.55, 250, 1.6, 175, 0); fork(p, 0.62, 0.6, 330, 1.7, 185, 1);
  }
  if (KIND == "arc1") { // wild: big swings, many forks
    p = via([[0, MY], [230, MY + 74], [520, MY - 96], [860, MY + 34], [1130, MY + 108], [1420, MY - 78], [1760, MY - 28], [W, MY]], 52, 0.58, 14);
    line(p, wave(1.8, 4.4, 17), wave(205, 268, 15));
    fork(p, 0.13, 0.7, 300, 1.8, 190, 1); fork(p, 0.27, -0.5, 330, 1.9, 200, 1); fork(p, 0.45, -0.95, 260, 1.5, 170, 0); fork(p, 0.58, 0.5, 340, 1.9, 200, 1); fork(p, 0.75, -0.6, 280, 1.7, 185, 0);
  }
  if (KIND == "arc2") { // two strands that part and meet again
    var s = [470, MY + 26], e = [1560, MY - 30];
    p = via([[0, MY], s], 24, 0.58, 15); q = via([e, [W, MY]], 24, 0.58, 15);
    var up = via([s, [760, MY - 98], [1190, MY - 128], e], 34, 0.58, 15), lo = via([s, [820, MY + 100], [1270, MY + 82], e], 38, 0.6, 15);
    line(p, wave(2.6, 4.2, 6), wave(225, 265, 6)); line(q, wave(2.6, 4.2, 6), wave(225, 265, 6));
    line(up, wave(1.7, 3.3, 9), wave(205, 258, 8)); line(lo, wave(1.1, 2.4, 9), wave(150, 225, 8));
    fork(up, 0.5, 0.75, 210, 1.2, 150, 0); fork(lo, 0.45, 0.45, 250, 1.4, 160, 0); fork(q, 0.35, 0.6, 230, 1.5, 175, 0);
  }
  if (KIND == "arc3") { // thin and failing: gaps, stray bits
    p = via([[0, MY], [350, MY + 40], [760, MY - 44], [1220, MY + 52], [1700, MY - 34], [W, MY]], 46, 0.66, 12);
    var gaps = [[0.16, 0.035], [0.34, 0.05], [0.53, 0.03], [0.68, 0.055], [0.86, 0.03]], dim = wave(150, 262, 26);
    lw = wave(0.8, 2.7, 31);
    line(p, function (t) { var k = 1, z; for (z = 0; z < 5; z++) k = Math.min(k, Math.abs(t - gaps[z][0]) / gaps[z][1]); return lw(t) * (0.35 + 0.65 * k); },
      function (t) { var z, k = 1; for (z = 0; z < 5; z++) k = Math.min(k, Math.abs(t - gaps[z][0]) / gaps[z][1]); return k < 0.5 ? 0 : dim(t) * (0.45 + 0.55 * k); });
    fork(p, 0.24, -0.7, 170, 1.1, 165, 0); fork(p, 0.47, 0.75, 200, 1.1, 170, 1); fork(p, 0.77, -0.6, 170, 1.1, 160, 0);
    for (i = 0; i < 9; i++) { // loose crackles near the line
      q = p[Math.round(rr(0.08, 0.92) * (p.length - 1))]; a = rr(-0.9, 0.9); r = rr(26, 74); var oy = (rnd() < 0.5 ? -1 : 1) * rr(26, 62);
      (function (v) { line(jag([q[0], q[1] + oy], [q[0] + Math.cos(a) * r, q[1] + oy + Math.sin(a) * r], r * 0.2, 0.6, 12), function () { return 0.9; }, function (t) { return v * (1 - 0.5 * t); }); })(rr(100, 190));
    }
  }
  if (FLARE) { // burst: long and short tendrils bunched unevenly round a ragged core
    var dirs = [[0.2, 330], [0.62, 190], [1.05, 270], [1.9, 380], [2.2, 170], [2.95, 240], [3.35, 350], [3.62, 150], [4.3, 290], [4.95, 200], [5.2, 390], [5.75, 230]];
    for (i = 0; i < dirs.length; i++) {
      a = dirs[i][0] + rr(-0.12, 0.12); r = dirs[i][1]; var b = a + rr(-0.45, 0.45), o = [C + Math.cos(a) * 14, C + Math.sin(a) * 14], m = [C + Math.cos(a) * r * 0.5, C + Math.sin(a) * r * 0.5];
      q = via([o, m, [m[0] + Math.cos(b) * r * 0.5, m[1] + Math.sin(b) * r * 0.5]], r * 0.1, 0.62, 14);
      (function (w, v) { line(q, function (t) { return w * (1 - 0.82 * t) + 0.3; }, function (t) { return v * (1 - 0.72 * Math.pow(t, 1.5)); }); })(1.6 + r / 170, 205 + r / 7);
      if (r > 220) fork(q, rr(0.35, 0.55), (rnd() < 0.5 ? -1 : 1) * rr(0.5, 0.95), r * rr(0.35, 0.5), 1.4, 180, r > 320 ? 1 : 0);
    }
  }
  for (i = todo.length - 1; i >= 0; i--) stroke(base, todo[i][0], todo[i][1], todo[i][2]);
  if (FLARE) { poly(base, blob(C, C, 27, 0.35, 40), 255); for (i = 0; i < 7; i++) { a = rr(0, 6.28); poly(base, ray(a, 0, rr(45, 80), rr(7, 12), 0.3), 255); } }
  base.applyGaussianBlur(1.3);
  var core = mapEnd(g);

  // a spread, softened copy of the core; light = how far the result is lifted
  function spread(name, grow, blur, white, top) {
    var m = core.duplicate(); m.name = name; m.move(doc.layers[0], ElementPlacement.PLACEBEFORE); m.visible = true; doc.activeLayer = m;
    if (grow) m.applyMaximum(grow); m.applyGaussianBlur(blur); m.adjustLevels(0, white, 1, 0, top); return m;
  }
  function guard(m) { // black before the edges: top and bottom of an arc, all round for the burst
    var k = m.name, s2 = doc.layerSets.add(); s2.name = k; m.move(s2, ElementPlacement.INSIDE);
    if (FLARE) edgeGuard(s2, 425, 26);
    else { var l = add(s2, 0, BlendMode.MULTIPLY); poly(l, [[0, 46], [W, 46], [W, H - 46], [0, H - 46]], 255); l.applyGaussianBlur(14); }
    return mapEnd(s2);
  }
  var wide = guard(spread("map wide glow", 7, FLARE ? 46 : 34, FLARE ? 120 : 105, 120));
  var tight = guard(spread("map tight glow", 4, 11, 150, 185));
  var halo = guard(spread("map halo", 2, 3.6, 190, 225));
  core = guard(core);
  colourLayer("wide glow", col(TN[0][0], TN[0][1], TN[0][2]), wide);
  colourLayer("tight glow", col(TN[1][0], TN[1][1], TN[1][2]), tight);
  colourLayer("pale halo", col(TN[2][0], TN[2][1], TN[2][2]), halo);
  colourLayer("white core", col(TN[3][0], TN[3][1], TN[3][2]), core);

  var o2 = new PhotoshopSaveOptions(); o2.layers = true; o2.embedColorProfile = true;
  doc.saveAs(new File(DIR + NAME + ".psd"), o2, false, Extension.LOWERCASE);
  var d2 = doc.duplicate(NAME + "_flat", true);
  d2.resizeImage(W / Z, H / Z, 72, ResampleMethod.BICUBIC);
  d2.saveAs(new File(DIR + NAME + ".png"), new PNGSaveOptions(), true, Extension.LOWERCASE);
  d2.close(SaveOptions.DONOTSAVECHANGES); doc.close(SaveOptions.DONOTSAVECHANGES);
});
