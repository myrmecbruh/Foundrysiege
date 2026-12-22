run(function () {
  newDoc("fx_dust"); seed(90210);
  var lumps = [], i, a, d;
  for (i = 0; i < 17; i++) { a = i / 17 * 6.283 + rr(-0.2, 0.2); d = rr(130, 235); lumps.push([C + Math.cos(a) * d, C + Math.sin(a) * d * 0.9, rr(62, 118)]); }
  // alpha: overlapping lumps broken up by clouds
  var g = mapBegin("map alpha"), l = add(g, 0), n;
  poly(l, blob(C, C, 215, 0.12, 60), 235);
  for (i = 0; i < lumps.length; i++) poly(l, blob(lumps[i][0], lumps[i][1], lumps[i][2], 0.08, 40), 190);
  l.applyGaussianBlur(34);
  n = add(g, 0, BlendMode.LINEARLIGHT, 42); bw(); n.applyClouds(); n.applyDifferenceClouds(); n.applyDifferenceClouds(); n.autoContrast(); n.applyGaussianBlur(5);
  l = add(g, 0, BlendMode.SCREEN, 45); poly(l, blob(C, C, 150, 0.2, 50), 255); l.applyGaussianBlur(70);
  edgeGuard(g, 385, 45);
  var alpha = mapEnd(g); alpha.adjustLevels(38, 235, 0.95, 0, 240);
  // soft top-lit lumps for the light grey shading
  g = mapBegin("map shade"); l = add(g, 60);
  for (i = 0; i < lumps.length; i++) poly(l, blob(lumps[i][0] - 12, lumps[i][1] - 26, lumps[i][2] * 0.72, 0.1, 40), 200);
  poly(l, blob(C - 20, C - 50, 130, 0.15, 40), 230);
  l.applyGaussianBlur(26);
  n = add(g, 0, BlendMode.OVERLAY, 70); bw(); n.applyClouds(); n.applyDifferenceClouds(); n.autoContrast();
  var shade = mapEnd(g);
  colourLayer("dust body", col(206, 206, 206), alpha);
  // white highlight confined to the dust: shade x alpha
  g = mapBegin("map highlight");
  shade.visible = true; alpha.visible = true;
  var s2 = shade.duplicate(); s2.move(g, ElementPlacement.INSIDE);
  var a2 = alpha.duplicate(); a2.move(s2, ElementPlacement.PLACEBEFORE); a2.blendMode = BlendMode.MULTIPLY;
  shade.visible = false; alpha.visible = false;
  var hi = mapEnd(g);
  colourLayer("lit lumps", col(255, 255, 255), hi);
  finish("fx_dust");
});
