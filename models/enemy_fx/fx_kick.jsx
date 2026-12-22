// Low fan of dust kicked up by a foot: flat underneath, torn and rolling on top, grit flying at the edge.
// Method: a soft fan-shaped density + cloud noise stretched outwards from the foot, cut with wide levels so the top frays by itself.
// Photoshop's clouds are random, so every run gives a slightly different puff.
DIR = "Z:/Claude_playground/foundry-siege-models/enemy_fx/"; OUT = 256;
run(function () {
  newDoc("fx_kick"); seed(4417);
  var FX = C, FY = 752; // the foot: middle of the flat underside
  function streaks(l, zoom) { // clouds pulled outwards from the foot
    bw(); l.applyClouds(); l.applyDifferenceClouds(); l.applyDifferenceClouds(); l.autoContrast(); l.invert();
    l.applyRadialBlur(zoom, RadialBlurMethod.ZOOM, RadialBlurQuality.BEST);
    l.resize(170, 170, AnchorPosition.MIDDLECENTER); l.translate(FX - C, FY - C);
  }
  function emboss(angle, height, amount) {
    var d = new ActionDescriptor(); d.putInteger(charIDToTypeID("Angl"), angle); d.putInteger(charIDToTypeID("Hght"), height); d.putInteger(charIDToTypeID("Amnt"), amount);
    executeAction(charIDToTypeID("Embs"), d, DialogModes.NO);
  }
  function fan(rx, ry, rough) { // half disc with uneven tongues
    var p = [], i, a, k, h = [rr(0, 6.28), rr(0, 6.28), rr(0, 6.28)];
    for (i = 0; i <= 60; i++) { a = Math.PI * i / 60; k = 1 + rough * (0.5 * Math.sin(4 * a + h[0]) + 0.4 * Math.sin(9 * a + h[1]) + 0.3 * Math.sin(17 * a + h[2])); p.push([FX - Math.cos(a) * rx * k, FY + 30 - Math.sin(a) * ry * k]); }
    return p;
  }
  var g = mapBegin("map alpha"), l = add(g, 0), n, i, a, r, d;
  poly(l, fan(400, 370, 0.26), 112); l.applyGaussianBlur(30);
  poly(l, fan(350, 260, 0.22), 172, 40); poly(l, fan(300, 140, 0.15), 220, 40);
  l.applyGaussianBlur(24);
  n = add(g, 0, BlendMode.LINEARLIGHT, 40); streaks(n, 16);
  var lump = n.duplicate();
  l = add(g, 255, BlendMode.MULTIPLY); var u = [[0, S], [0, FY + 4]]; for (i = 0; i <= 40; i++) u.push([i / 40 * S, FY + 10 + 9 * Math.sin(i * 0.9) + rr(-9, 9) - 26 * Math.pow(Math.abs(i / 20 - 1), 2)]); u.push([S, S]); poly(l, u, 0, 0); l.applyGaussianBlur(17);
  l = add(g, 0, BlendMode.MULTIPLY); poly(l, fan(410, 440, 0.08), 255); l.applyGaussianBlur(28);
  // keep the noise copy for the lighting
  var g2 = mapBegin("map shade"); lump.move(g2.artLayers[0], ElementPlacement.PLACEBEFORE); lump.blendMode = BlendMode.NORMAL; lump.opacity = 100;
  n = add(g2, 0, BlendMode.OVERLAY, 80); bw(); n.applyClouds(); n.applyDifferenceClouds(); n.autoContrast(); n.move(lump, ElementPlacement.PLACEBEFORE); lump = n.merge(); doc.activeLayer = lump; lump.applyGaussianBlur(7); emboss(100, 14, 130); lump.applyGaussianBlur(4);
  var shade = mapEnd(g2); shade.adjustLevels(70, 200, 1, 0, 225);
  var alpha = mapEnd(g); alpha.adjustLevels(58, 235, 0.95, 0, 232);
  colourLayer("dust body", col(178, 177, 175), alpha);
  g = mapBegin("map highlight");
  var s2 = shade.duplicate(); s2.move(g.artLayers[0], ElementPlacement.PLACEBEFORE); s2.visible = true;
  var a2 = alpha.duplicate(); a2.move(g.artLayers[0], ElementPlacement.PLACEBEFORE); a2.visible = true; a2.blendMode = BlendMode.MULTIPLY; shade.visible = false; alpha.visible = false;
  colourLayer("lit lumps", col(236, 235, 232), mapEnd(g));
  // grit thrown out along rays from the foot, mostly tiny
  g = mapBegin("map grit"); l = add(g, 0);
  for (i = 0; i < 75; i++) { a = rr(0.12, 3.02); d = rr(120, 400) * (0.72 + 0.28 * Math.abs(Math.cos(a))); r = 1.6 + 4.2 * Math.pow(rnd(), 3); poly(l, blob(FX + Math.cos(a) * d, FY - 8 - Math.sin(a) * d, r, 0.3, 9), Math.round(rr(110, 230))); }
  l.applyGaussianBlur(0.8); colourLayer("grit", col(150, 147, 142), mapEnd(g));
  finish("fx_kick");
});