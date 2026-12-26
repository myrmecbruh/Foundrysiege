// finishes the rocket exhaust: soft halo round it, the tail and the edges fade to black, a little more contrast. PSD and PNG stay beside the renders.
app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
for (var i = 0; i < 3; i++) {
  var d = app.open(new File(DIR + "plume" + i + ".png")); if (d.layers[0].isBackgroundLayer) d.layers[0].isBackgroundLayer = false;
  var b = d.layers[0]; b.name = "flame"; b.applyUnSharpMask(60, 3, 2);
  var g = b.duplicate(); g.name = "halo"; g.applyGaussianBlur(16); g.blendMode = BlendMode.SCREEN; g.opacity = 45;
  function dark(n, p, f, o) { var l = d.artLayers.add(); l.name = n; d.selection.select(p); d.selection.feather(f); var c = new SolidColor(); c.rgb.red = c.rgb.green = c.rgb.blue = 0; d.selection.fill(c, ColorBlendMode.NORMAL, o, false); d.selection.deselect(); }
  dark("tail", [[560, -400], [1400, -400], [1400, 700], [560, 700]], 110, 100); dark("tip", [[690, -400], [1400, -400], [1400, 700], [690, 700]], 26, 100);
  dark("top", [[-300, -300], [1100, -300], [1100, 6], [-300, 6]], 12, 100); dark("bottom", [[-300, 250], [1100, 250], [1100, 600], [-300, 600]], 12, 100);
  d.saveAs(new File(DIR + "fx_plume" + i + ".psd"), new PhotoshopSaveOptions(), true); d.flatten(); d.resizeImage(UnitValue(512, "px"), UnitValue(256, "px"), 72, ResampleMethod.BICUBIC);
  d.saveAs(new File(DIR + "fx_plume" + i + ".png"), new PNGSaveOptions(), true); d.close(SaveOptions.DONOTSAVECHANGES);
}
"done";
