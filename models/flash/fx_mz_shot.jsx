// a glowing round in flight: hot nose to the right, long fading tail. Fills the width, because the game stretches it. White: the game tints it.
run(function () {
  newDoc("fx_mz_shot");
  function streak(name, x0, xm, x1, w, motion, blur) {
    var g = mapBegin(name), l = add(g, 0);
    poly(l, [[x0, C], [xm, C - w], [x1 - 40, C - w * 0.8], [x1, C], [x1 - 40, C + w * 0.8], [xm, C + w]], 255);
    l.applyMotionBlur(0, motion); l.applyGaussianBlur(blur); edgeGuard(g, 480, 14);
    var m = mapEnd(g); m.adjustLevels(5, 225, 1, 0, 255); return m;
  }
  var glow = streak("map glow", 60, 800, 960, 200, 70, 60), body = streak("map body", 90, 820, 950, 92, 60, 20), core = streak("map core", 340, 860, 940, 46, 40, 9);
  colourLayer("glow", col(180, 180, 180), glow).opacity = 45;
  colourLayer("tail", col(225, 225, 225), body).opacity = 85;
  colourLayer("white-hot nose", col(255, 255, 255), core);
  finish("fx_mz_shot");
});
