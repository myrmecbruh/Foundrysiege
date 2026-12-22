// What a dead machine leaves once its metal has soaked away: a dark tarnished patch with tide lines and runs. Neutral grey, tinted in the game.
DIR = "Z:/Claude_playground/foundry-siege-models/enemy_fx/"; OUT = 512;
run(function () {
  newDoc("fx_stain"); seed(7781);
  var g = mapBegin("map alpha"), l = add(g, 0), i, a, d, n;
  poly(l, blob(C, C, 250, 0.26, 90), 235);
  for (i = 0; i < 15; i++) { a = i / 15 * 6.283 + rr(-0.2, 0.2); d = rr(230, 400); poly(l, ray(a, 120, d, rr(14, 38), 0.35), 225); poly(l, blob(C + Math.cos(a) * d, C + Math.sin(a) * d, rr(8, 34), 0.25, 30), 230); }
  l.applyGaussianBlur(11); l.adjustLevels(96, 150, 1, 0, 255); l.applyGaussianBlur(5);
  n = add(g, 0, BlendMode.MULTIPLY, 60); bw(); n.applyClouds(); n.applyDifferenceClouds(); n.autoContrast(); n.adjustLevels(0, 150, 1.5, 70, 255);
  edgeGuard(g, 430, 30);
  var alpha = mapEnd(g);
  colourLayer("tarnish", col(20, 18, 24), alpha);
  // tide lines: the outline again, shrunk step by step
  g = mapBegin("map tide"); var e = alpha.duplicate(); e.move(g, ElementPlacement.INSIDE); e.visible = true; doc.activeLayer = e; e.applyGaussianBlur(7);
  e.posterize(5); e.applyGaussianBlur(1.2);
  var id = charIDToTypeID("FndE"); executeAction(id, undefined, DialogModes.NO); e.invert(); e.adjustLevels(10, 150, 1, 0, 200);
  var tide = mapEnd(g); colourLayer("tide lines", col(86, 78, 96), tide);
  finish("fx_stain");
});
