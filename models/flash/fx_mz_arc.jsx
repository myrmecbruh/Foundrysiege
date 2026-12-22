// electric burst: forked filaments jumping out of a bright knot. White: the game tints it.
run(function () {
  newDoc("fx_mz_arc"); seed(5519);
  var B = [];
  function bolt(x, y, a, len, w, depth) {
    var p = [[x, y]], i, n = Math.max(4, Math.round(len / 34));
    for (i = 0; i < n; i++) { a += rr(-0.62, 0.62); x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; p.push([x, y]); if (depth > 0 && i > 0 && rnd() < 0.42) bolt(x, y, a + (rnd() < 0.5 ? -1 : 1) * rr(0.5, 1.0), len * rr(0.3, 0.5), w * 0.6, depth - 1); }
    B.push([p, w]);
  }
  for (var i = 0; i < 9; i++) bolt(C, C, i / 9 * 6.283 + rr(-0.25, 0.25), rr(230, 400), rr(7, 11), 2);
  function draw(name, wide, blur) {
    var g = mapBegin(name), l = add(g, 0), i, k, p, w, a, q, r, dx, dy, d, f;
    for (i = 0; i < B.length; i++) { p = B[i][0]; w = B[i][1] * wide; q = []; r = [];
      for (k = 0; k < p.length; k++) { a = p[Math.min(p.length - 1, k + 1)]; d = p[Math.max(0, k - 1)]; dx = a[0] - d[0]; dy = a[1] - d[1]; f = Math.sqrt(dx * dx + dy * dy) || 1; var h = w * (1 - 0.85 * k / (p.length - 1)); q.push([p[k][0] - dy / f * h, p[k][1] + dx / f * h]); r.unshift([p[k][0] + dy / f * h, p[k][1] - dx / f * h]); }
      poly(l, q.concat(r), 255); }
    poly(l, blob(C, C, 46 * wide, 0.25, 50), 255);
    l.applyGaussianBlur(blur); edgeGuard(g, 450, 30);
    var m = mapEnd(g); m.adjustLevels(3, blur > 8 ? 120 : 200, 1, 0, 255); return m;
  }
  var g = mapBegin("map halo"), l = add(g, 0); poly(l, blob(C, C, 170, 0.15, 60), 230); l.applyGaussianBlur(80); edgeGuard(g, 420, 40); var halo = mapEnd(g);
  var glow = draw("map glow", 2.2, 15), body = draw("map filaments", 1, 2.5);
  g = mapBegin("map core"); l = add(g, 0); poly(l, blob(C, C, 70, 0.2, 60), 255); l.applyGaussianBlur(22); var core = mapEnd(g);
  colourLayer("halo", col(160, 160, 160), halo).opacity = 40;
  colourLayer("glow", col(190, 190, 190), glow).opacity = 60;
  colourLayer("filaments", col(255, 255, 255), body);
  colourLayer("white-hot core", col(255, 255, 255), core);
  finish("fx_mz_arc");
});
