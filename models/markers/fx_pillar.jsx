// Invasion light pillar, 512 x 256, repeats from left to right (left to right = up the pillar), white: the game tints it. Needs fx_lib.jsx in front (make_markers.ps1).
run(function () {
  var W = 1024, PAD = 256, H = 512, WW = W + 2 * PAD, i, j, k, x, y, r; doc = app.documents.add(WW, H, 72, "fx_pillar", NewDocumentMode.RGB, DocumentFill.TRANSPARENT); bw(); seed(7741);
  function bar(l, x0, y0, x1, y1, v) { doc.activeLayer = l; if (x1 <= 0 || x0 >= WW) return; doc.selection.select([[Math.max(0, x0), y0], [Math.min(WW, x1), y0], [Math.min(WW, x1), y1], [Math.max(0, x0), y1]], SelectionType.REPLACE, 0, true); doc.selection.fill(grey(v)); doc.selection.deselect(); }
  var g = mapBegin("map pillar"), body = add(g, 0); body.name = "body"; bar(body, 0, 96, WW, 416, 105); body.applyGaussianBlur(38);
  // two hard rims and thin threads that run the whole height, like light held in a tube
  var rim = add(g, 0, BlendMode.SCREEN); rim.name = "rims"; bar(rim, 0, 112, WW, 119, 235); bar(rim, 0, 393, WW, 400, 235); for (i = 0; i < 9; i++) { y = Math.round(rr(140, 372)); bar(rim, 0, y, WW, y + 2, Math.round(rr(60, 150))); } rim.applyGaussianBlur(2);
  // short dashes travelling up, repeated past both ends so the seam does not show
  var da = add(g, 0, BlendMode.SCREEN); da.name = "dashes"; for (i = 0; i < 34; i++) { x = rr(0, W); y = rr(126, 380); r = rr(20, 120); j = Math.round(rr(110, 245)); for (k = -1; k <= 1; k++) bar(da, x + PAD + k * W, y, x + PAD + k * W + r, y + 3, j); } da.applyMotionBlur(0, 40); da.applyGaussianBlur(1.2);
  // broad pulses across it
  var pu = add(g, 0, BlendMode.SCREEN); pu.name = "pulses"; for (i = 0; i < 2; i++) for (k = -1; k <= 1; k++) bar(pu, PAD + k * W + i * 512 + 120, 118, PAD + k * W + i * 512 + 220, 394, 90); pu.applyGaussianBlur(26);
  var gd = add(g, 0, BlendMode.MULTIPLY); gd.name = "border"; bar(gd, 0, 40, WW, 472, 255); gd.applyGaussianBlur(14);
  var core = mapEnd(g); colourLayer("light", col(255, 255, 255), core);
  var o2 = new PhotoshopSaveOptions(); o2.layers = true; doc.saveAs(new File(DIR + "fx_pillar.psd"), o2, false, Extension.LOWERCASE);
  var d2 = doc.duplicate("flat", true); d2.resizeImage(WW / 2, H / 2, 72, ResampleMethod.BICUBIC); d2.crop([PAD / 2, 0, (PAD + W) / 2, H / 2]); d2.saveAs(new File(DIR + "fx_pillar.png"), new PNGSaveOptions(), true, Extension.LOWERCASE); d2.close(SaveOptions.DONOTSAVECHANGES);
});
