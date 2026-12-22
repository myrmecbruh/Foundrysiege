run(function () {
  newDoc("fx_scorch"); seed(1337);
  function clouds(g, mode, op, blur) {
    var n = add(g, 0, mode, op); bw(); n.applyClouds(); n.applyDifferenceClouds(); n.applyDifferenceClouds(); n.autoContrast();
    if (blur) n.applyGaussianBlur(blur); return n;
  }
  // burned blotch
  function blotch(name, r, rough, blur, cl, lo, hi) {
    var g = mapBegin(name), l = add(g, 0);
    poly(l, blob(C + rr(-14, 14), C + rr(-14, 14), r, rough, 90, 0.92), 255);
    l.applyGaussianBlur(blur);
    clouds(g, BlendMode.LINEARLIGHT, cl, 2);
    edgeGuard(g, 400, 36);
    var m = mapEnd(g); m.adjustLevels(lo, hi, 1, 0, 255); return m;
  }
  // splash streaks thrown outward
  function splash(name, count, r0a, r0b, r1a, r1b, w, zoom, lo, hi) {
    var g = mapBegin(name), l = add(g, 0), i, a;
    for (i = 0; i < count; i++) { a = i / count * 6.283 + rr(-0.34, 0.34); poly(l, ray(a, rr(r0a, r0b), rr(r1a, r1b), rr(w * 0.4, w), rr(0.15, 0.45)), rr(120, 255)); }
    l.applyRadialBlur(zoom, RadialBlurMethod.ZOOM, RadialBlurQuality.BEST);
    l.applyRipple(110, RippleSize.MEDIUM);
    l.applyGaussianBlur(w > 20 ? 7 : 3);
    clouds(g, BlendMode.MULTIPLY, 65, 0);
    edgeGuard(g, 425, 28);
    var m = mapEnd(g); m.adjustLevels(lo, hi, 1, 0, 255); return m;
  }
  // fine radial grain from noise
  function grain(name) {
    var g = mapBegin(name), l = add(g, 128);
    l.applyAddNoise(160, NoiseDistribution.GAUSSIAN, true); l.applyGaussianBlur(3); l.autoContrast();
    l.applyRadialBlur(45, RadialBlurMethod.ZOOM, RadialBlurQuality.BEST); l.autoContrast(); l.adjustLevels(95, 190, 1, 0, 255);
    var f = add(g, 0, BlendMode.MULTIPLY); poly(f, blob(C, C, 285, 0.16, 80), 255); f.applyGaussianBlur(50);
    edgeGuard(g, 410, 34);
    var m = mapEnd(g); m.adjustLevels(8, 230, 1, 0, 255); return m;
  }
  // speckle: noise blurred then clipped hard, plus thrown crumbs
  function speckle(name) {
    var g = mapBegin(name), l = add(g, 128), i, a, d, r;
    l.applyAddNoise(200, NoiseDistribution.GAUSSIAN, true); l.applyGaussianBlur(4.5); l.autoContrast(); l.adjustLevels(172, 200, 1, 0, 255);
    var f = add(g, 0, BlendMode.MULTIPLY); poly(f, blob(C, C, 330, 0.14, 80), 255); f.applyGaussianBlur(45);
    l = add(g, 0, BlendMode.SCREEN);
    for (i = 0; i < 60; i++) { a = rr(0, 6.283); d = rr(235, 415); r = rr(3, 10) * (1.25 - d / 520); poly(l, blob(C + Math.cos(a) * d, C + Math.sin(a) * d, r, 0.25, 14), rr(130, 240)); }
    l.applyGaussianBlur(1.5);
    edgeGuard(g, 440, 22);
    var m = mapEnd(g); m.adjustLevels(6, 240, 1, 0, 255); return m;
  }
  var haze = blotch("map haze", 285, 0.14, 60, 30, 40, 240);
  var streakW = splash("map wide streaks", 21, 90, 180, 270, 425, 30, 14, 8, 150);
  var streakT = splash("map thin streaks", 31, 140, 250, 270, 435, 9, 10, 8, 140);
  var gr = grain("map radial grain");
  var sp = speckle("map speckle");
  var ring = blotch("map char ring", 238, 0.22, 34, 40, 60, 220);
  var soot = blotch("map soot centre", 172, 0.2, 62, 24, 40, 215);
  colourLayer("scorched haze", col(44, 32, 23), haze).opacity = 60;
  colourLayer("radial grain", col(34, 23, 16), gr).opacity = 70;
  colourLayer("wide streaks", col(38, 25, 17), streakW).opacity = 85;
  colourLayer("thin streaks", col(24, 16, 12), streakT).opacity = 90;
  colourLayer("char ring", col(50, 32, 20), ring).opacity = 85;
  colourLayer("speckle", col(20, 14, 11), sp).opacity = 90;
  colourLayer("soot centre", col(11, 9, 9), soot).opacity = 96;
  finish("fx_scorch");
});
