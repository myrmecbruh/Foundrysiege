run(function () {
  newDoc("fx_flash"); seed(4711);
  // angle in degrees, length, half width: deliberately uneven
  var R = [[-78, 400, 15], [-31, 285, 11], [12, 415, 17], [63, 250, 10], [118, 365, 14], [171, 310, 12], [214, 420, 13]];
  function rays(name, scale, wide, blur) {
    var g = mapBegin(name), i, l = add(g, 0), n;
    for (i = 0; i < R.length; i++) poly(l, ray(R[i][0] * Math.PI / 180, 0, R[i][1] * scale, R[i][2] * wide, 0.22), 255);
    l.applyRadialBlur(22, RadialBlurMethod.ZOOM, RadialBlurQuality.BEST);
    l.applyGaussianBlur(blur);
    n = add(g, 0, BlendMode.MULTIPLY, 45); bw(); n.applyClouds(); n.applyDifferenceClouds(); n.autoContrast(); n.invert();
    edgeGuard(g, 400, 34);
    var m = mapEnd(g); m.adjustLevels(5, 190, 1, 0, 255); return m;
  }
  function burst(name, r, rough, blur, cloud) {
    var g = mapBegin(name), l = add(g, 0), n;
    poly(l, blob(C, C, r, rough, 72), 255);
    l.applyGaussianBlur(blur);
    n = add(g, 0, BlendMode.MULTIPLY, cloud); bw(); n.applyClouds(); n.autoContrast();
    edgeGuard(g, 390, 40);
    var m = mapEnd(g); m.adjustLevels(6, 235, 1, 0, 255); return m;
  }
  var halo = burst("map halo", 185, 0.16, 82, 40);
  var bloom = burst("map bloom", 125, 0.18, 42, 25);
  var rWide = rays("map rays glow", 1, 1.7, 11);
  var rThin = rays("map rays core", 0.92, 0.62, 2.5);
  var core = burst("map core", 74, 0.2, 20, 0);
  colourLayer("halo", col(255, 150, 58), halo).opacity = 50;
  colourLayer("ray glow", col(255, 176, 84), rWide).opacity = 65;
  colourLayer("bloom", col(255, 222, 150), bloom);
  colourLayer("rays", col(255, 246, 206), rThin);
  colourLayer("white-hot core", col(255, 255, 250), core);
  finish("fx_flash");
});
