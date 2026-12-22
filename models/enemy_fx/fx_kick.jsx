// Low fan of dust kicked up by a foot: flat underneath, torn and rolling on top, grit flying at the edge.
DIR = "Z:/Claude_playground/foundry-siege-models/enemy_fx/"; OUT = 256;
run(function () {
  newDoc("fx_kick"); seed(4417);
  var g = mapBegin("map alpha"), l = add(g, 0), i, a, n, x, y, r;
  for (i = 0; i < 26; i++) { a = rr(-1, 1); x = C + a * 330; y = 700 - (1 - a * a) * rr(40, 330); r = rr(45, 120) * (1 - 0.45 * Math.abs(a)); poly(l, blob(x, y, r, 0.16, 44, 0.8), Math.round(rr(120, 225))); }
  poly(l, blob(C, 690, 330, 0.06, 70, 0.22), 235);
  l.applyGaussianBlur(26);
  n = add(g, 0, BlendMode.LINEARLIGHT, 48); bw(); n.applyClouds(); n.applyDifferenceClouds(); n.applyDifferenceClouds(); n.autoContrast(); n.applyMotionBlur(78, 24); n.applyGaussianBlur(3);
  l = add(g, 255, BlendMode.MULTIPLY); poly(l, [[0, 770], [S, 770], [S, S], [0, S]], 0, 0); l.applyGaussianBlur(26);
  edgeGuard(g, 420, 50);
  var alpha = mapEnd(g); alpha.adjustLevels(44, 236, 0.9, 0, 235);
  g = mapBegin("map shade"); l = add(g, 70);
  for (i = 0; i < 22; i++) { a = rr(-1, 1); poly(l, blob(C + a * 300, 640 - (1 - a * a) * rr(60, 330), rr(35, 85), 0.16, 40, 0.8), Math.round(rr(150, 240))); }
  l.applyGaussianBlur(20); n = add(g, 0, BlendMode.OVERLAY, 75); bw(); n.applyClouds(); n.applyDifferenceClouds(); n.autoContrast();
  var shade = mapEnd(g);
  colourLayer("dust body", col(188, 188, 188), alpha);
  g = mapBegin("map highlight"); shade.visible = true; alpha.visible = true;
  var s2 = shade.duplicate(); s2.move(g, ElementPlacement.INSIDE); var a2 = alpha.duplicate(); a2.move(s2, ElementPlacement.PLACEBEFORE); a2.blendMode = BlendMode.MULTIPLY; shade.visible = false; alpha.visible = false;
  colourLayer("lit lumps", col(255, 255, 255), mapEnd(g));
  g = mapBegin("map grit"); l = add(g, 0);
  for (i = 0; i < 90; i++) { a = rr(-1, 1); x = C + a * 390; y = 730 - (1 - a * a) * rr(30, 520); r = rr(1.5, 6); poly(l, blob(x, y, r, 0.3, 9), Math.round(rr(120, 255))); }
  l.applyGaussianBlur(0.7); colourLayer("grit", col(150, 146, 140), mapEnd(g));
  finish("fx_kick");
});
