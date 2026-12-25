// The turbine's glass: from Blender's two bakes (in_dirt, in_wave) to the colour of the dirt on it, how dense that dirt is, and the ripples of the pane. Runs inside Photoshop; GLASS_DIR is set by the caller.
(function () {
  var u = app.preferences.rulerUnits, g = app.displayDialogs, fg = app.foregroundColor, bg = app.backgroundColor, was = app.documents.length ? app.activeDocument : null, doc = null;
  var col = function (r, g, b) { var c = new SolidColor(); c.rgb.red = r; c.rgb.green = g; c.rgb.blue = b; return c; }, png = function (n) { doc.saveAs(new File(GLASS_DIR + n + ".png"), new PNGSaveOptions(), true, Extension.LOWERCASE); };
  var clouds = function (n, d) { var l = doc.artLayers.add(); l.name = n; app.foregroundColor = col(0, 0, 0); app.backgroundColor = col(255, 255, 255); doc.selection.selectAll(); doc.selection.fill(col(128, 128, 128)); l.applyClouds(); for (var i = 0; i < d; i++) l.applyDifferenceClouds(); doc.selection.deselect(); return l; };
  try {
    app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
    // density: the bake, broken up by clouds, with fine scratches
    doc = app.open(new File(GLASS_DIR + "in_dirt.png")); if (doc.activeLayer.isBackgroundLayer) doc.activeLayer.isBackgroundLayer = false; doc.activeLayer.name = "dirt (Blender)"; doc.activeLayer.adjustLevels(10, 235, 1.05, 0, 255);
    var c = clouds("patches", 2); c.autoContrast(); c.adjustLevels(0, 200, 1.4, 90, 255); c.blendMode = BlendMode.MULTIPLY;
    var s = doc.artLayers.add(); s.name = "scratches"; doc.selection.selectAll(); doc.selection.fill(col(0, 0, 0)); doc.selection.deselect(); s.applyAddNoise(9, NoiseDistribution.GAUSSIAN, true); s.applyMotionBlur(82, 46); s.adjustLevels(10, 34, 1, 0, 120); s.blendMode = BlendMode.SCREEN; s.opacity = 32;
    doc.saveAs(new File(GLASS_DIR + "glass.psd"), new PhotoshopSaveOptions(), true, Extension.LOWERCASE); png("out_a");
    // colour: chalky steam marks over oily grime
    var t = clouds("tint", 1); t.adjustLevels(0, 255, 1, 60, 200); var f = doc.artLayers.add(); f.name = "chalk"; doc.selection.selectAll(); doc.selection.fill(col(196, 200, 186)); doc.selection.deselect(); f.blendMode = BlendMode.SOFTLIGHT;
    var k = doc.artLayers.add(); k.name = "grime"; doc.selection.selectAll(); doc.selection.fill(col(128, 116, 92)); doc.selection.deselect(); k.blendMode = BlendMode.COLORBLEND; k.opacity = 80; png("out_c"); doc.close(SaveOptions.DONOTSAVECHANGES); doc = null;
    doc = app.open(new File(GLASS_DIR + "in_wave.png")); doc.activeLayer.applyGaussianBlur(2.2); png("out_n"); doc.close(SaveOptions.DONOTSAVECHANGES); doc = null; return "ok";
  } catch (e) { return "ERROR line " + e.line + ": " + e.message; }
  finally { if (doc) try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (x) {} app.preferences.rulerUnits = u; app.displayDialogs = g; app.foregroundColor = fg; app.backgroundColor = bg; if (was) try { app.activeDocument = was; } catch (y) {} }
})();
