// Photoshop part of the region items: the game's texture pictures, the backpack icons and the second picture sheet for the machines' screens.
// DIR (region_items folder) is set by make_mats.ps1. Leaves other open documents alone.
(function () {
  var N = ["sap", "shell", "quartz", "salt", "lode", "ember", "steel", "resin", "lam", "cell", "proc", "servo", "core"], C = 256, P = 214;
  var u = app.preferences.rulerUnits, g = app.displayDialogs, was = app.documents.length ? app.activeDocument : null, doc = null, src = null;
  function col(r, g_, b) { var c = new SolidColor(); c.rgb.red = r; c.rgb.green = g_; c.rgb.blue = b; return c; }
  function jpg(d, f, q) { var o = new JPEGSaveOptions(); o.quality = q; o.embedColorProfile = false; o.formatOptions = FormatOptions.OPTIMIZEDBASELINE; d.saveAs(new File(f), o, true, Extension.LOWERCASE); }
  function open_(k) { var d = app.open(new File(DIR + "/icons/" + k + ".png")); if (d.activeLayer.isBackgroundLayer) d.activeLayer.isBackgroundLayer = false; return d; }
  try {
    app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
    // 1. textures: the colour picture gets a little more bite, the two data pictures stay exact
    src = app.open(new File(DIR + "/out/c.png")); src.activeLayer.applyUnSharpMask(60, 1.2, 2); jpg(src, DIR + "/out/mats_c.jpg", 9); src.close(SaveOptions.DONOTSAVECHANGES); src = null;
    src = app.open(new File(DIR + "/out/n.png")); jpg(src, DIR + "/out/mats_n.jpg", 9); src.close(SaveOptions.DONOTSAVECHANGES); src = null;
    src = app.open(new File(DIR + "/out/m.png")); jpg(src, DIR + "/out/mats_m.jpg", 8); src.close(SaveOptions.DONOTSAVECHANGES); src = null;
    // 2. icons: brighter, sharper, with a dark rim so they read on the panels; one layered sheet, saved for cutting into 96 px pictures
    var S = 192; doc = app.documents.add(S * 5, S * 3, 72, "fs_mats_icons", NewDocumentMode.RGB, DocumentFill.TRANSPARENT);
    for (var k = 0; k < N.length; k++) {
      src = open_(N[k]); src.activeLayer.adjustLevels(8, 200, 1.25, 0, 255); src.resizeImage(S - 14, S - 14, 72, ResampleMethod.BICUBICSHARPER); src.activeLayer.applyUnSharpMask(70, 1, 2);
      var b = src.activeLayer.bounds, w = b[2].value - b[0].value, h = b[3].value - b[1].value, l = src.activeLayer.duplicate(doc, ElementPlacement.PLACEATBEGINNING); src.close(SaveOptions.DONOTSAVECHANGES); src = null; app.activeDocument = doc; l.name = N[k];
      l.translate(k % 5 * S + (S - w) / 2 - l.bounds[0].value, Math.floor(k / 5) * S + (S - h) / 2 - l.bounds[1].value);
      var r = l.duplicate(l, ElementPlacement.PLACEAFTER); r.name = N[k] + " rim"; r.adjustLevels(0, 255, 1, 0, 0); r.applyGaussianBlur(3.2); r.opacity = 85;
    }
    var o = new PhotoshopSaveOptions(); o.layers = true; doc.saveAs(new File(DIR + "/out/mats_icons.psd"), o, true, Extension.LOWERCASE); doc.saveAs(new File(DIR + "/out/mats_icons.png"), new PNGSaveOptions(), true, Extension.LOWERCASE); doc.close(SaveOptions.DONOTSAVECHANGES); doc = null;
    // 3. screens: same look as models/fab/scripts/screens.jsx, 4 x 4 cells
    doc = app.documents.add(C * 4, C * 4, 72, "fs_screens2", NewDocumentMode.RGB, DocumentFill.TRANSPARENT); doc.selection.selectAll(); doc.selection.fill(col(9, 17, 21)); doc.selection.deselect(); doc.activeLayer.name = "glass";
    for (var i = 0; i < 16; i++) { var x = i % 4 * C, y = Math.floor(i / 4) * C; doc.activeLayer = doc.layers[doc.layers.length - 1]; doc.selection.select([[x + 70, y + 70], [x + 186, y + 70], [x + 186, y + 186], [x + 70, y + 186]], SelectionType.REPLACE, 34, true); doc.selection.fill(col(30, 58, 66)); doc.selection.deselect(); }
    for (k = 0; k < N.length; k++) {
      src = open_(N[k]); src.resizeImage(P, P, 72, ResampleMethod.BICUBICSHARPER); src.activeLayer.adjustLevels(10, 205, 1.22, 0, 255);
      b = src.activeLayer.bounds; w = b[2].value - b[0].value; h = b[3].value - b[1].value; l = src.activeLayer.duplicate(doc, ElementPlacement.PLACEATBEGINNING); src.close(SaveOptions.DONOTSAVECHANGES); src = null;
      app.activeDocument = doc; l.name = N[k]; l.translate(k % 4 * C + (C - w) / 2 - l.bounds[0].value, Math.floor(k / 4) * C + (C - h) / 2 - l.bounds[1].value);
      var q = l.duplicate(); q.name = N[k] + " glow"; q.applyGaussianBlur(9); q.blendMode = BlendMode.SCREEN; q.opacity = 38;
    }
    doc.saveAs(new File(DIR + "/out/screens2.psd"), o, true, Extension.LOWERCASE); doc.flatten(); jpg(doc, DIR + "/out/scr2_c.jpg", 10); doc.close(SaveOptions.DONOTSAVECHANGES); doc = null; return "ok";
  } catch (e) { return "ERROR line " + e.line + ": " + e.message; }
  finally {
    if (src) try { src.close(SaveOptions.DONOTSAVECHANGES); } catch (x1) {}
    if (doc) try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (x2) {}
    app.preferences.rulerUnits = u; app.displayDialogs = g; if (was) try { app.activeDocument = was; } catch (x3) {}
  }
})();
