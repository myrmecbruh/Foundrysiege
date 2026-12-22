// What a dead machine leaves once its metal has soaked away: a dark tarnished patch with tide lines and runs. Neutral grey, tinted in the game.
// Photoshop's clouds are random, so every run gives a slightly different stain.
DIR = "Z:/Claude_playground/foundry-siege-models/enemy_fx/"; OUT = 512;
run(function () {
  newDoc("fx_stain"); seed(5519);
  function clouds(l, lo, hi, out0, out1) { doc.activeLayer = l; bw(); l.applyClouds(); l.applyDifferenceClouds(); l.applyDifferenceClouds(); l.autoContrast(); l.adjustLevels(lo, hi, 1, out0, out1); }
  function copyInto(g, src, mode) { var l = src.duplicate(); l.move(g.artLayers[0], ElementPlacement.PLACEBEFORE); l.visible = true; l.blendMode = mode || BlendMode.NORMAL; doc.activeLayer = l; return l; }
  function runShape(a, r1, w) { // winding run that narrows and ends in a small bead
    var L = [], R = [], i, t, r, b, k, h = rr(0, 6.28), bend = rr(-0.3, 0.3);
    for (i = 0; i <= 24; i++) { t = i / 24; r = 120 + (r1 - 120) * t; b = a + bend * t * t + 0.05 * Math.sin(t * 7 + h); k = w * (1 - 0.72 * t + 0.5 * Math.exp(-Math.pow((t - 0.93) / 0.07, 2))); L.push([C + Math.cos(b) * r - Math.sin(b) * k, C + Math.sin(b) * r + Math.cos(b) * k]); R.unshift([C + Math.cos(b) * r + Math.sin(b) * k, C + Math.sin(b) * r - Math.cos(b) * k]); }
    return L.concat(R);
  }
  // outline: pool + lobes + runs, frayed by clouds
  var g = mapBegin("map outline"), l = add(g, 0), i, a, d, n;
  poly(l, blob(C, C, 215, 0.3, 90), 255);
  for (i = 0; i < 9; i++) { a = i / 9 * 6.283 + rr(-0.3, 0.3); d = rr(120, 225); poly(l, blob(C + Math.cos(a) * d, C + Math.sin(a) * d, rr(55, 115), 0.3, 50), 255); }
  for (i = 0; i < 9; i++) { a = (i + rr(0, 0.9)) / 9 * 6.283; poly(l, runShape(a, rr(230, 400), rr(22, 52)), 255); }
  l.applyGaussianBlur(17);
  n = add(g, 0, BlendMode.LINEARLIGHT, 30); clouds(n, 0, 255, 0, 255);
  edgeGuard(g, 440, 24);
  var line = mapEnd(g); line.adjustLevels(98, 158, 1, 0, 255); line.applyGaussianBlur(4);
  // density: mottled middle, heavier where the liquid dried last, along the rim
  g = mapBegin("map alpha");
  n = add(g, 0); clouds(n, 0, 200, 125, 215); n.applyGaussianBlur(2);
  l = copyInto(g, line, BlendMode.SCREEN); l.applyGaussianBlur(24); l.invert(); l.adjustLevels(12, 150, 1, 0, 170);
  copyInto(g, line, BlendMode.MULTIPLY);
  var alpha = mapEnd(g);
  colourLayer("tarnish", col(20, 18, 24), alpha);
  // tide lines: steps in the soft inner slope of the outline only, wandering and partly washed out
  g = mapBegin("map tide"); line.visible = false; alpha.visible = false;
  l = copyInto(g, line); l.applyGaussianBlur(26);
  n = add(g, 0, BlendMode.LINEARLIGHT, 13); clouds(n, 0, 255, 0, 255);
  var e = mapEnd(g); e.adjustLevels(130, 255, 1, 0, 255); e.posterize(3); e.applyGaussianBlur(1.6);
  executeAction(charIDToTypeID("FndE"), undefined, DialogModes.NO); e.invert(); e.adjustLevels(8, 90, 1, 0, 255); e.applyGaussianBlur(1.4);
  g = mapBegin("map tide lines"); e.move(g.artLayers[0], ElementPlacement.PLACEBEFORE);
  n = add(g, 0, BlendMode.MULTIPLY); clouds(n, 50, 150, 0, 255); n.applyGaussianBlur(8);
  copyInto(g, line, BlendMode.MULTIPLY);
  l = copyInto(g, line, BlendMode.MULTIPLY); l.applyGaussianBlur(48); l.invert(); l.adjustLevels(12, 80, 1, 0, 255); // near the rim only
  var tide = mapEnd(g); tide.adjustLevels(0, 255, 1, 0, 140);
  colourLayer("tide lines", col(86, 80, 94), tide);
  finish("fx_stain");
});