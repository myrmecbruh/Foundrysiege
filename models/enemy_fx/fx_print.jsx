// Packs Blender's renders of one footprint into the game's picture: red + green = normal, blue = hollow shading, transparency = mask.
// KIND is set by make_enemy_fx.ps1
DIR = "Z:/Claude_playground/foundry-siege-models/enemy_fx/"; OUT = 512;
run(function () {
  function open1(n) { return app.open(new File(DIR + "print_" + KIND + "_" + n + ".png")); }
  function grab(n, prep) { var d = open1(n); app.activeDocument = d; d.flatten(); if (prep) prep(d); d.selection.selectAll(); d.selection.copy(); d.close(SaveOptions.DONOTSAVECHANGES); }
  doc = open1("normal"); app.activeDocument = doc; doc.flatten();
  // fine crumbs in the normal picture, so the soil is not plastic close up
  var base = doc.activeLayer, g = base.duplicate(); g.name = "crumbs"; doc.activeLayer = g; g.applyAddNoise(7, NoiseDistribution.GAUSSIAN, false); g.applyGaussianBlur(0.6); g.opacity = 70; doc.flatten();
  // hollow shading: deepen the pit, add grit, then paste it into the blue channel
  grab("ao", function (d) { var l = d.activeLayer; l.adjustLevels(20, 248, 0.82, 0, 255); l.applyAddNoise(4, NoiseDistribution.GAUSSIAN, true); l.applyUnSharpMask(60, 2, 0); });
  app.activeDocument = doc; doc.activeChannels = [doc.channels[2]]; doc.selection.selectAll(); doc.paste(); doc.selection.deselect(); doc.activeChannels = [doc.channels[0], doc.channels[1], doc.channels[2]];
  doc.flatten(); doc.activeLayer.isBackgroundLayer = false; var pack = doc.activeLayer; pack.name = "normal + hollow";
  grab("mask", function (d) { var l = d.activeLayer; l.applyAddNoise(14, NoiseDistribution.GAUSSIAN, true); l.applyGaussianBlur(0.8); l.adjustLevels(16, 240, 1, 0, 255); });
  app.activeDocument = doc; var m = doc.artLayers.add(); m.name = "map mask"; doc.activeLayer = m; doc.selection.selectAll(); doc.paste(); doc.selection.deselect(); m = doc.activeLayer; m.name = "map mask";
  maskWith(pack, m);
  finish("fx_print_" + KIND);
});
