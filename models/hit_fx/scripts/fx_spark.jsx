run(function () {
  newDoc("fx_spark");
  function streak(name, x0, xm, x1, w, motion, blur) {
    var g = mapBegin(name), l = add(g, 0);
    poly(l, [[x0, C], [xm - 160, C - w * 0.6], [xm, C - w], [x1 - 30, C - w * 0.55], [x1, C], [x1 - 30, C + w * 0.55], [xm, C + w], [xm - 160, C + w * 0.6]], 255);
    l.applyMotionBlur(0, motion);
    l.applyGaussianBlur(blur);
    edgeGuard(g, 440, 24);
    var m = mapEnd(g);
    m.adjustLevels(5, 235, 1, 0, 255);
    return m;
  }
  var glow = streak("map glow", 130, 700, 890, 46, 60, 26);
  var orange = streak("map orange", 115, 690, 905, 26, 50, 8);
  var yellow = streak("map yellow", 300, 740, 900, 20, 50, 5);
  var core = streak("map core", 480, 780, 890, 14, 40, 3);
  colourLayer("glow", col(255, 96, 16), glow).opacity = 55;
  colourLayer("orange tail", col(255, 132, 24), orange);
  colourLayer("yellow body", col(255, 214, 84), yellow);
  colourLayer("white-hot core", col(255, 255, 246), core);
  finish("fx_spark");
});
