// Zapper beams (512 x 128) and the hot weld trail (512 x 64). They repeat from left to right, so the game can slide them along the beam. White: the game tints them.
// KIND = beam_mine, beam_weld or bead (make_beams.ps1). Drawn at 4 times the size on a canvas with 512 extra pixels at each end, cropped in the PNG, so blurs match at the seam.
run(function () {
  var W = 2048, PAD = 512, BEAD = KIND == "bead", H = BEAD ? 256 : 512, MY = H / 2, WW = W + 2 * PAD, TAU = Math.PI * 2;
  doc = app.documents.add(WW, H, 72, "fx_" + KIND, NewDocumentMode.RGB, DocumentFill.TRANSPARENT); bw(); seed({ beam_mine: 5171, beam_weld: 8123, bead: 2917 }[KIND]);
  // smooth uneven value that repeats after W: whole numbers of waves only
  function wave(lo, hi, ks) { var h = [], i; for (i = 0; i < ks.length; i++) h.push(rr(0, TAU)); return function (x) { var s = 0, n = 0, i; for (i = 0; i < ks.length; i++) { s += Math.sin(TAU * ks[i] * x / W + h[i]) / (i + 1); n += 1 / (i + 1); } return lo + (hi - lo) * (0.5 + 0.5 * s / n); }; }
  // ribbon round the line y(x), half width w(x), brightness v(x)
  function ribbon(l, y, w, v, step) {
    var x, a, b, up = [], dn = [];
    if (typeof v == "number") { for (x = 0; x <= WW; x += step) { up.push([x, y(x - PAD) - w(x - PAD)]); dn.unshift([x, y(x - PAD) + w(x - PAD)]); } poly(l, up.concat(dn), v); return; } // even brightness: one shape
    for (x = 0; x < WW; x += step) { a = x - PAD; b = a + step + 1; doc.activeLayer = l; doc.selection.select([[x, y(a) - w(a)], [x + step + 1, y(b) - w(b)], [x + step + 1, y(b) + w(b)], [x, y(a) + w(a)]], SelectionType.REPLACE, 0, true); doc.selection.fill(grey(Math.round(Math.max(0, Math.min(255, v(a)))))); }
    doc.selection.deselect();
  }
  // a shape that wraps round the seam. A copy off the canvas must not be drawn: an empty selection would fill the whole layer
  function wrapped(l, pts, v) { var k, i, q, a, b; for (k = -1; k <= 1; k++) { q = []; for (i = 0; i < pts.length; i++) q.push([pts[i][0] + PAD + k * W, pts[i][1]]); a = 1e9; b = -1e9; for (i = 0; i < q.length; i++) { a = Math.min(a, q[i][0]); b = Math.max(b, q[i][0]); } if (b > 6 && a < WW - 6) poly(l, q, v); } }
  var g = mapBegin("map core"), l = add(g, 0), i, j, x, y, r, a, p, mid;
  if (KIND == "beam_mine") { // thick unsteady core with thinner threads winding round it and bright flecks torn along with the stream
    for (i = 0; i < 6; i++) { a = rr(34, 78); ribbon(l, (function (a, w1) { return function (x) { return MY + a * (w1(x) - 0.5) * 2; }; })(a, wave(0, 1, [2 + i % 3, 5, 9 + i])), wave(1.2, 6.5, [3 + i, 7, 12]), wave(60, 235, [2 + i % 2, 5, 11]), 32); }
    mid = wave(-5, 5, [3, 7, 13]); ribbon(l, function (x) { return MY + mid(x); }, wave(15, 26, [4, 9, 17]), 255, 16);
    for (i = 0; i < 46; i++) { x = rr(0, W); y = MY + (rnd() < 0.5 ? -1 : 1) * rr(20, 104); r = rr(18, 90); a = rr(1.5, 4); wrapped(l, [[x - r, y], [x, y - a], [x + r, y], [x, y + a]], Math.round(rr(110, 240))); }
    l.applyGaussianBlur(2);
  }
  if (KIND == "beam_weld") { // steady thin laser with faint pulses
    ribbon(l, function () { return MY; }, wave(12, 17, [5, 11]), 255, 16);
    for (i = 0; i < 20; i++) { x = rr(0, W); r = rr(60, 170); y = MY + rr(-26, 26); wrapped(l, [[x - r, y], [x, y - 2], [x + r, y], [x, y + 2]], Math.round(rr(90, 190))); }
    l.applyGaussianBlur(3);
  }
  if (BEAD) { // molten seam: overlapping scales like a real weld, bright rims, dark crust specks
    ribbon(l, function () { return MY; }, wave(46, 60, [5, 13, 21]), 150, 16);
    for (i = 0; i < 16; i++) { x = i * W / 16; p = []; r = rr(56, 68); for (j = 0; j <= 14; j++) { a = -Math.PI / 2 + Math.PI * j / 14; p.push([x + Math.cos(a) * 92, MY + Math.sin(a) * r]); } for (j = 14; j >= 0; j--) { a = -Math.PI / 2 + Math.PI * j / 14; p.push([x + Math.cos(a) * 60 - 6, MY + Math.sin(a) * r * 0.94]); } wrapped(l, p, Math.round(rr(215, 255))); }
    l.applyGaussianBlur(5);
    for (i = 0; i < 40; i++) { x = rr(0, W); y = MY + rr(-46, 46); r = rr(5, 15); p = []; for (j = 0; j < 9; j++) { a = j / 9 * TAU; p.push([x + Math.cos(a) * r * rr(0.6, 1.3), y + Math.sin(a) * r * rr(0.5, 1)]); } wrapped(l, p, Math.round(rr(40, 95))); }
    l.applyGaussianBlur(2.5);
  }
  var core = mapEnd(g);
  function spread(name, grow, blur, white, top) { var m = core.duplicate(); m.name = name; m.move(doc.layers[0], ElementPlacement.PLACEBEFORE); m.visible = true; doc.activeLayer = m; if (grow) m.applyMaximum(grow); m.applyGaussianBlur(blur); m.adjustLevels(0, white, 1, 0, top); return m; }
  function guard(m) { var k = m.name, s2 = doc.layerSets.add(), e = BEAD ? 18 : 44; s2.name = k; m.move(s2, ElementPlacement.INSIDE); var b = add(s2, 0, BlendMode.MULTIPLY); poly(b, [[0, e], [WW, e], [WW, H - e], [0, H - e]], 255); b.applyGaussianBlur(BEAD ? 6 : 15); return mapEnd(s2); }
  var wide = guard(spread("map wide glow", BEAD ? 3 : 6, BEAD ? 18 : 44, 170, BEAD ? 80 : 105)), tight = guard(spread("map tight glow", BEAD ? 1 : 3, BEAD ? 8 : 13, 200, BEAD ? 120 : 165)); core = guard(core);
  colourLayer("wide glow", col(170, 170, 170), wide); colourLayer("tight glow", col(215, 215, 215), tight); colourLayer("core", col(255, 255, 255), core);
  var o2 = new PhotoshopSaveOptions(); o2.layers = true; doc.saveAs(new File(DIR + "fx_" + KIND + ".psd"), o2, false, Extension.LOWERCASE);
  var d2 = doc.duplicate("flat", true); d2.resizeImage(WW / 4, H / 4, 72, ResampleMethod.BICUBIC); d2.crop([PAD / 4, 0, (PAD + W) / 4, H / 4]); d2.saveAs(new File(DIR + "fx_" + KIND + ".png"), new PNGSaveOptions(), true, Extension.LOWERCASE); d2.close(SaveOptions.DONOTSAVECHANGES); doc.close(SaveOptions.DONOTSAVECHANGES);
});
