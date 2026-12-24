// Photoshop part of the gases: the game's textures, the five icons and the third screen sheet.
// DIR (gases folder) is set by make_gases.ps1. Leaves other open documents alone.
(function () {
  var N = ["tank", "tanko", "tankn", "botl", "amp"], C = 256, P = 214, S = 192;
  var u = app.preferences.rulerUnits, g = app.displayDialogs, was = app.documents.length ? app.activeDocument : null, doc = null, src = null;
  function jpg(d, f, q) { var o = new JPEGSaveOptions(); o.quality = q; o.embedColorProfile = false; o.formatOptions = FormatOptions.OPTIMIZEDBASELINE; d.saveAs(new File(f), o, true, Extension.LOWERCASE); }
  function open_(k) { var d = app.open(new File(DIR + "/look/" + k + ".png")); if (d.activeLayer.isBackgroundLayer) d.activeLayer.isBackgroundLayer = false; return d; }
  function put(k, x, y, size) { // the picture of item k as a layer of doc, centred in a cell
    src = open_(k); src.resizeImage(size, size, 72, ResampleMethod.BICUBICSHARPER); src.activeLayer.adjustLevels(8, 205, 1.24, 0, 255); src.activeLayer.applyUnSharpMask(70, 1, 2);
    var b = src.activeLayer.bounds, w = b[2].value - b[0].value, h = b[3].value - b[1].value, l = src.activeLayer.duplicate(doc, ElementPlacement.PLACEATBEGINNING), c = size === P ? C : S;
    src.close(SaveOptions.DONOTSAVECHANGES); src = null; app.activeDocument = doc; l.name = k; l.translate(x + (c - w) / 2 - l.bounds[0].value, y + (c - h) / 2 - l.bounds[1].value); return l;
  }
  try {
    app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
    var L = [["c", 9], ["n", 9], ["m", 8]], o = new PhotoshopSaveOptions(), i, k, l, r; o.layers = true;
    for (i = 0; i < 3; i++) {
      src = app.open(new File(DIR + "/out/" + L[i][0] + ".png"));
      if (i === 0) { src.activeLayer.adjustLevels(4, 235, 1.08, 0, 255); src.activeLayer.applyUnSharpMask(60, 1.2, 2); }
      jpg(src, DIR + "/out/gas_" + L[i][0] + ".jpg", L[i][1]); src.close(SaveOptions.DONOTSAVECHANGES); src = null;
    }
    doc = app.documents.add(S * 5, S, 72, "fs_gas_icons", NewDocumentMode.RGB, DocumentFill.TRANSPARENT);
    for (k = 0; k < 5; k++) { l = put(N[k], k * S, 0, S - 14); r = l.duplicate(l, ElementPlacement.PLACEAFTER); r.name = N[k] + " rim"; r.adjustLevels(0, 255, 1, 0, 0); r.applyGaussianBlur(3.2); r.opacity = 85; }
    doc.saveAs(new File(DIR + "/out/gas_icons.psd"), o, true, Extension.LOWERCASE); doc.saveAs(new File(DIR + "/out/gas_icons.png"), new PNGSaveOptions(), true, Extension.LOWERCASE); doc.close(SaveOptions.DONOTSAVECHANGES); doc = null;
    // a third screen sheet, drawn as the first two (region_items/scripts/mats.jsx)
    function col(r_, g_, b_) { var c_ = new SolidColor(); c_.rgb.red = r_; c_.rgb.green = g_; c_.rgb.blue = b_; return c_; }
    doc = app.documents.add(C * 4, C * 4, 72, "fs_screens3", NewDocumentMode.RGB, DocumentFill.TRANSPARENT); doc.selection.selectAll(); doc.selection.fill(col(9, 17, 21)); doc.selection.deselect(); doc.activeLayer.name = "glass";
    for (i = 0; i < 16; i++) { var x = i % 4 * C, y = Math.floor(i / 4) * C; doc.selection.select([[x + 70, y + 70], [x + 186, y + 70], [x + 186, y + 186], [x + 70, y + 186]], SelectionType.REPLACE, 34, true); doc.selection.fill(col(30, 58, 66)); doc.selection.deselect(); }
    for (k = 0; k < 5; k++) { l = put(N[k], k % 4 * C, Math.floor(k / 4) * C, P); r = l.duplicate(); r.name = N[k] + " glow"; r.applyGaussianBlur(9); r.blendMode = BlendMode.SCREEN; r.opacity = 38; }
    doc.saveAs(new File(DIR + "/out/screens3.psd"), o, true, Extension.LOWERCASE); doc.flatten(); jpg(doc, DIR + "/out/scr3_c.jpg", 10); doc.close(SaveOptions.DONOTSAVECHANGES); doc = null; return "ok";
  } catch (e) { return "ERROR line " + e.line + ": " + e.message; }
  finally {
    if (src) try { src.close(SaveOptions.DONOTSAVECHANGES); } catch (x1) {}
    if (doc) try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (x2) {}
    app.preferences.rulerUnits = u; app.displayDialogs = g; if (was) try { app.activeDocument = was; } catch (x3) {}
  }
})();
