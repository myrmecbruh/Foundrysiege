run(function () {
  newDoc("fx_spore"); seed(2024);
  function soft(name, r, rough, blur, cloud, lo, hi) {
    var g = mapBegin(name), l = add(g, 0), n;
    poly(l, blob(C, C, r, rough, 72), 255);
    l.applyGaussianBlur(blur);
    if (cloud) { n = add(g, 0, BlendMode.MULTIPLY, cloud); bw(); n.applyClouds(); n.applyDifferenceClouds(); n.autoContrast(); n.invert(); n.applyGaussianBlur(10); }
    edgeGuard(g, 390, 45);
    var m = mapEnd(g); m.adjustLevels(lo, hi, 1, 0, 255); return m;
  }
  var halo = soft("map halo", 215, 0.13, 78, 45, 6, 235);
  var body = soft("map body", 135, 0.17, 38, 25, 6, 235);
  var core = soft("map core", 66, 0.14, 24, 0, 4, 230);
  // satellites: x, y offset, radius
  var P = [[-226, -92, 12], [-268, -148, 6], [168, -214, 9], [262, 38, 13], [204, 96, 6], [-64, 268, 10], [-300, 60, 5]];
  function sats(name, k, blur) {
    var g = mapBegin(name), l = add(g, 0), i;
    for (i = 0; i < P.length; i++) poly(l, blob(C + P[i][0], C + P[i][1], P[i][2] * k, 0.1, 24), 255);
    l.applyGaussianBlur(blur);
    edgeGuard(g, 430, 26);
    var m = mapEnd(g); m.adjustLevels(5, 200, 1, 0, 255); return m;
  }
  var sGlow = sats("map speck glow", 2.2, 14), sCore = sats("map speck core", 1, 4);
  var w = col(255, 255, 255);
  colourLayer("halo", w, halo).opacity = 50;
  colourLayer("speck glow", w, sGlow).opacity = 45;
  colourLayer("specks", w, sCore).opacity = 90;
  colourLayer("body", w, body).opacity = 70;
  colourLayer("bright centre", w, core);
  finish("fx_spore");
});
