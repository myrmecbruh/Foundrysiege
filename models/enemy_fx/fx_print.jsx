// Packs Blender's renders of one footprint into the game's picture: red + green = normal, blue = hollow shading, transparency = mask.
// KIND is set by make_enemy_fx.ps1
DIR = "Z:/Claude_playground/foundry-siege-models/enemy_fx/"; OUT = 512;
run(function () {
  function open1(n) { return app.open(new File(DIR + "print_" + KIND + "_" + n + ".png")); }
  function grab(n, prep) { var d = open1(n); app.activeDocument = d; d.flatten(); if (prep) prep(d); d.selection.selectAll(); d.selection.copy(); d.close(SaveOptions.DONOTSAVECHANGES); }
  doc = open1("normal"); app.activeDocument = doc; doc.flatten();
  // fine crumbs in the normal picture, so the soil is not plastic close up
  var base = doc.activeLayer, g = base.duplicate(); g.name = "crumbs"; doc.activeLayer = g; g.applyAddNoise(4, NoiseDistribution.GAUSSIAN, false); g.applyGaussianBlur(0.6); g.opacity = 70; doc.flatten();
  // hollow shading: the ao render as it is, with only a trace of grit, pasted into the blue channel
  grab("ao", function (d) { var l = d.activeLayer; l.applyAddNoise(1.5, NoiseDistribution.GAUSSIAN, true); });
  // (not pasted straight into the channel: Photoshop converts the greys to another profile there and 128 becomes 106)
  function tint(name, r, g, b, below) { var t = doc.artLayers.add(); t.name = name; t.move(below, ElementPlacement.PLACEBEFORE); fillAll(t, col(r, g, b)); t.blendMode = BlendMode.MULTIPLY; return t; }
  app.activeDocument = doc; tint("no blue", 255, 255, 0, doc.activeLayer); doc.flatten();
  var rg = doc.activeLayer, ao = doc.artLayers.add(); doc.activeLayer = ao; doc.selection.selectAll(); doc.paste(); doc.selection.deselect(); ao = doc.activeLayer;
  tint("blue only", 0, 0, 255, ao).merge(); ao = doc.layers[0]; ao.blendMode = BlendMode.LINEARDODGE;
  doc.flatten(); doc.activeLayer.isBackgroundLayer = false; var pack = doc.activeLayer; pack.name = "normal + hollow";
  grab("mask", function (d) { var l = d.activeLayer; l.adjustLevels(6, 252, 1, 0, 255); });
  app.activeDocument = doc; var m = doc.artLayers.add(); m.name = "map mask"; doc.activeLayer = m; doc.selection.selectAll(); doc.paste(); doc.selection.deselect(); m = doc.activeLayer; m.name = "map mask";
  maskWith(pack, m);
  finish("fx_print_" + KIND);
});
