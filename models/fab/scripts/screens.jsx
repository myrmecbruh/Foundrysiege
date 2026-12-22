// The product screens' picture sheet: 4 x 4 cells of 256 px, one Blender still each (icons.py, ores.py), graded and given a soft phosphor glow.
// Runs inside Photoshop (ExtendScript). Leaves other open documents alone.
(function () {
  var DIR = "Z:/Claude_playground/foundry-siege-models/fab/", N = ["io", "co", "coal", "fe", "cu", "rod", "gear", "wire", "kit", "motor", "arm", "ic", "am"], C = 256, P = 214;
  var u = app.preferences.rulerUnits, g = app.displayDialogs, was = app.documents.length ? app.activeDocument : null, doc = null, src = null;
  function col(r, g_, b) { var c = new SolidColor(); c.rgb.red = r; c.rgb.green = g_; c.rgb.blue = b; return c; }
  try {
    app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
    doc = app.documents.add(C * 4, C * 4, 72, "fs_screens", NewDocumentMode.RGB, DocumentFill.TRANSPARENT);
    doc.selection.selectAll(); doc.selection.fill(col(9, 17, 21)); doc.selection.deselect(); doc.activeLayer.name = "glass";
    for (var i = 0; i < 16; i++) {      // a faint pool of light in the middle of each cell
      var x = i % 4 * C, y = Math.floor(i / 4) * C; doc.activeLayer = doc.layers[doc.layers.length - 1];
      doc.selection.select([[x + 70, y + 70], [x + 186, y + 70], [x + 186, y + 186], [x + 70, y + 186]], SelectionType.REPLACE, 34, true); doc.selection.fill(col(30, 58, 66)); doc.selection.deselect();
    }
    for (var k = 0; k < N.length; k++) {
      src = app.open(new File(DIR + "icons/" + N[k] + ".png")); if (src.activeLayer.isBackgroundLayer) src.activeLayer.isBackgroundLayer = false;
      src.resizeImage(P, P, 72, ResampleMethod.BICUBICSHARPER); src.activeLayer.adjustLevels(N[k] == "coal" ? 2 : 10, N[k] == "coal" ? 120 : 205, 1.22, 0, 255);
      var b = src.activeLayer.bounds, w = b[2].value - b[0].value, h = b[3].value - b[1].value, l = src.activeLayer.duplicate(doc, ElementPlacement.PLACEATBEGINNING); src.close(SaveOptions.DONOTSAVECHANGES); src = null;
      app.activeDocument = doc; l.name = N[k]; l.translate(k % 4 * C + (C - w) / 2 - l.bounds[0].value, Math.floor(k / 4) * C + (C - h) / 2 - l.bounds[1].value);
      var q = l.duplicate(); q.name = N[k] + " glow"; q.applyGaussianBlur(9); q.blendMode = BlendMode.SCREEN; q.opacity = 38;
    }
    var o = new PhotoshopSaveOptions(); o.layers = true; doc.saveAs(new File(DIR + "out/screens.psd"), o, false, Extension.LOWERCASE);
    doc.flatten(); doc.saveAs(new File(DIR + "out/screens.png"), new PNGSaveOptions(), true, Extension.LOWERCASE); doc.close(SaveOptions.DONOTSAVECHANGES); doc = null; return "ok";
  } catch (e) { return "ERROR line " + e.line + ": " + e.message; }
  finally {
    if (src) try { src.close(SaveOptions.DONOTSAVECHANGES); } catch (x1) {}
    if (doc) try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (x2) {}
    app.preferences.rulerUnits = u; app.displayDialogs = g; if (was) try { app.activeDocument = was; } catch (x3) {}
  }
})();
