// Photoshop part of farming: the game's textures, the three seed icons and three screen pictures (one strip; finish_farm.py puts them on tx/scr3_c.jpg).
// DIR (farm folder) is set by make_farm.ps1. Leaves other open documents alone.
(function () {
  var N = ["sdp", "sdm", "sdg"], C = 256, P = 206, S = 192;
  var u = app.preferences.rulerUnits, g = app.displayDialogs, was = app.documents.length ? app.activeDocument : null, doc = null, src = null;
  function jpg(d, f, q) { var o = new JPEGSaveOptions(); o.quality = q; o.embedColorProfile = false; o.formatOptions = FormatOptions.OPTIMIZEDBASELINE; d.saveAs(new File(f), o, true, Extension.LOWERCASE); }
  function open_(k) { var d = app.open(new File(DIR + "/look/" + k + "_front.png")); if (d.activeLayer.isBackgroundLayer) d.activeLayer.isBackgroundLayer = false; return d; }
  function put(k, x, y, size, cell) { // the picture of item k as a layer of doc, centred in a cell
    src = open_(k); src.resizeImage(size, size, 72, ResampleMethod.BICUBICSHARPER); src.activeLayer.adjustLevels(8, 215, 1.2, 0, 255); src.activeLayer.applyUnSharpMask(70, 1, 2);
    var b = src.activeLayer.bounds, w = b[2].value - b[0].value, h = b[3].value - b[1].value, l = src.activeLayer.duplicate(doc, ElementPlacement.PLACEATBEGINNING);
    src.close(SaveOptions.DONOTSAVECHANGES); src = null; app.activeDocument = doc; l.name = k; l.translate(x + (cell - w) / 2 - l.bounds[0].value, y + (cell - h) / 2 - l.bounds[1].value); return l;
  }
  function col(r_, g_, b_) { var c_ = new SolidColor(); c_.rgb.red = r_; c_.rgb.green = g_; c_.rgb.blue = b_; return c_; }
  try {
    app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
    var L = [["c", 9], ["n", 9], ["m", 8]], o = new PhotoshopSaveOptions(), i, k, l, r; o.layers = true;
    for (i = 0; i < 3; i++) {
      src = app.open(new File(DIR + "/out/" + L[i][0] + ".png"));
      if (i === 0) { src.activeLayer.adjustLevels(4, 235, 1.08, 0, 255); src.activeLayer.applyUnSharpMask(60, 1.2, 2); }
      jpg(src, DIR + "/out/farm_" + L[i][0] + ".jpg", L[i][1]); src.close(SaveOptions.DONOTSAVECHANGES); src = null;
    }
    doc = app.documents.add(S * 3, S, 72, "fs_farm_icons", NewDocumentMode.RGB, DocumentFill.TRANSPARENT);
    for (k = 0; k < 3; k++) { l = put(N[k], k * S, 0, S - 14, S); r = l.duplicate(l, ElementPlacement.PLACEAFTER); r.name = N[k] + " rim"; r.adjustLevels(0, 255, 1, 0, 0); r.applyGaussianBlur(3.2); r.opacity = 85; }
    doc.saveAs(new File(DIR + "/out/farm_icons.psd"), o, true, Extension.LOWERCASE); doc.saveAs(new File(DIR + "/out/farm_icons.png"), new PNGSaveOptions(), true, Extension.LOWERCASE); doc.close(SaveOptions.DONOTSAVECHANGES); doc = null;
    doc = app.documents.add(C * 3, C, 72, "fs_farm_screens", NewDocumentMode.RGB, DocumentFill.TRANSPARENT); doc.selection.selectAll(); doc.selection.fill(col(9, 17, 21)); doc.selection.deselect(); doc.activeLayer.name = "glass";
    for (i = 0; i < 3; i++) { var x = i * C; doc.selection.select([[x + 70, 70], [x + 186, 70], [x + 186, 186], [x + 70, 186]], SelectionType.REPLACE, 34, true); doc.selection.fill(col(30, 58, 66)); doc.selection.deselect(); }
    for (k = 0; k < 3; k++) { l = put(N[k], k * C, 0, P, C); r = l.duplicate(); r.name = N[k] + " glow"; r.applyGaussianBlur(9); r.blendMode = BlendMode.SCREEN; r.opacity = 38; }
    doc.saveAs(new File(DIR + "/out/farm_screens.psd"), o, true, Extension.LOWERCASE); doc.flatten(); doc.saveAs(new File(DIR + "/out/farm_screens.png"), new PNGSaveOptions(), true, Extension.LOWERCASE); doc.close(SaveOptions.DONOTSAVECHANGES); doc = null; return "ok";
  } catch (e) { return "ERROR line " + e.line + ": " + e.message; }
  finally {
    if (src) try { src.close(SaveOptions.DONOTSAVECHANGES); } catch (x1) {}
    if (doc) try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (x2) {}
    app.preferences.rulerUnits = u; app.displayDialogs = g; if (was) try { app.activeDocument = was; } catch (x3) {}
  }
})();
