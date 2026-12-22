// muzzle flash seen from the front: a ragged burst of flame petals round a hot core. White: the game tints it.
run(function () {
  newDoc("fx_mz_star"); seed(8821);
  var R = [], i, n = 11;
  for (i = 0; i < n; i++) R.push([i / n * 360 + rr(-13, 13), rr(210, 420), rr(22, 46)]);
  function petals(name, scale, wide, zoom, blur, cloud) {
    var g = mapBegin(name), l = add(g, 0), i, c;
    for (i = 0; i < n; i++) poly(l, ray(R[i][0] * Math.PI / 180, 0, R[i][1] * scale, R[i][2] * wide, 0.34), 250);
    poly(l, blob(C, C, 105 * scale, 0.22, 60), 255);
    l.applyRadialBlur(zoom, RadialBlurMethod.ZOOM, RadialBlurQuality.BEST); l.applyGaussianBlur(blur);
    c = add(g, 0, BlendMode.MULTIPLY, cloud); bw(); c.applyClouds(); c.applyDifferenceClouds(); c.autoContrast(); c.applyRadialBlur(40, RadialBlurMethod.ZOOM, RadialBlurQuality.BEST); c.invert();
    edgeGuard(g, 420, 36);
    var m = mapEnd(g); m.adjustLevels(5, 200, 1, 0, 255); return m;
  }
  var g = mapBegin("map halo"), l = add(g, 0); poly(l, blob(C, C, 210, 0.1, 60), 235); l.applyGaussianBlur(88); edgeGuard(g, 420, 40);
  var halo = mapEnd(g), wide = petals("map petals", 1, 1.35, 34, 12, 45), thin = petals("map inner", 0.62, 0.8, 26, 5, 20);
  g = mapBegin("map core"); l = add(g, 0); poly(l, blob(C, C, 92, 0.2, 60), 255); l.applyGaussianBlur(24); var core = mapEnd(g); core.adjustLevels(4, 225, 1, 0, 255);
  colourLayer("halo", col(170, 170, 170), halo).opacity = 45;
  colourLayer("petals", col(222, 222, 222), wide).opacity = 80;
  colourLayer("inner petals", col(248, 248, 248), thin);
  colourLayer("white-hot core", col(255, 255, 255), core);
  finish("fx_mz_star");
});
