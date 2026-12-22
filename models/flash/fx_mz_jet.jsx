// flame out of a barrel, seen from the side: muzzle at the left edge's middle (x 120), tip to the right. White: the game tints it.
run(function () {
  newDoc("fx_mz_jet"); seed(3107);
  function tongue(l, y0, len, w, bend, v) {
    var p = [], q = [], i, t, n = 18, x, y, h;
    for (i = 0; i <= n; i++) { t = i / n; x = 120 + len * t; y = C + y0 * Math.sqrt(t) + bend * t * t; h = w * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)), 0.8) * (1 - 0.55 * t) * (1 + 0.16 * Math.sin(t * 17 + y0)); p.push([x, y - h]); q.unshift([x, y + h]); }
    poly(l, p.concat(q), v);
  }
  function flame(name, scale, wide, motion, blur, cloud) {
    var g = mapBegin(name), l = add(g, 0), n;
    tongue(l, 0, 770 * scale, 74 * wide, 0, 255);
    tongue(l, -120, 520 * scale, 44 * wide, -46, 235); tongue(l, 118, 560 * scale, 42 * wide, 40, 235);
    tongue(l, -46, 660 * scale, 40 * wide, -20, 245); tongue(l, 60, 610 * scale, 36 * wide, 30, 245);
    tongue(l, -200, 300 * scale, 30 * wide, -40, 215); tongue(l, 205, 280 * scale, 30 * wide, 34, 215);
    l.applyMotionBlur(0, motion); l.applyGaussianBlur(blur);
    n = add(g, 0, BlendMode.MULTIPLY, cloud); bw(); n.applyClouds(); n.applyDifferenceClouds(); n.autoContrast(); n.applyMotionBlur(0, 70); n.invert();
    edgeGuard(g, 455, 26);
    var m = mapEnd(g); m.adjustLevels(4, 235, 0.72, 0, 255); return m;
  }
  var glow = flame("map glow", 1, 1.9, 80, 40, 30), body = flame("map body", 0.96, 1.05, 70, 14, 65), core = flame("map core", 0.68, 0.5, 60, 10, 25);
  colourLayer("glow", col(190, 190, 190), glow).opacity = 60;
  colourLayer("flame", col(228, 228, 228), body).opacity = 85;
  colourLayer("white-hot core", col(255, 255, 255), core);
  finish("fx_mz_jet");
});
