// Sheet of six toolbar pictures, 128 px a cell, from st_icons.py; after models/tool_icons/scripts/tools.jsx. Order = STL in js/99-structures.js. Runs inside Photoshop, leaves other open documents alone.
(function () {
  var DIR = decodeURI(new File(ST_DIR).fsName).replace(/\\/g, "/") + "/icons/", N = ["floorB", "wallA", "wallB", "wallC", "rampB", "roofC"], F = {}, C = 128, P = 122;
  var LV = {};
  var u = app.preferences.rulerUnits, g = app.displayDialogs, was = app.documents.length ? app.activeDocument : null, doc = null, src = null;
  try {
    app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
    doc = app.documents.add(C * 6, C, 72, "st_icons", NewDocumentMode.RGB, DocumentFill.TRANSPARENT);
    for (var k = 0; k < N.length; k++) {
      src = app.open(new File(DIR + "raw/" + (F[N[k]] || N[k]) + ".png")); if (src.activeLayer.isBackgroundLayer) src.activeLayer.isBackgroundLayer = false;
      var v = LV[N[k]] || [4, 200, 1.35]; src.activeLayer.adjustLevels(v[0], v[1], v[2], 0, 255); src.resizeImage(P, P, 72, ResampleMethod.BICUBICSHARPER); src.activeLayer.applyUnSharpMask(70, .8, 2);
      var b = src.activeLayer.bounds, w = b[2].value - b[0].value, h = b[3].value - b[1].value, l = src.activeLayer.duplicate(doc, ElementPlacement.PLACEATBEGINNING); src.close(SaveOptions.DONOTSAVECHANGES); src = null;
      app.activeDocument = doc; l.name = N[k]; l.translate(k % 6 * C + Math.round((C - w) / 2) - l.bounds[0].value, Math.floor(k / 6) * C + Math.round((C - h) / 2) - l.bounds[1].value);
      var q = l.duplicate(); q.name = N[k] + " edge"; q.move(l, ElementPlacement.PLACEAFTER); q.adjustLevels(0, 255, 1, 0, 0); q.applyGaussianBlur(1.6); q.opacity = 75;
    }
    var o = new PhotoshopSaveOptions(); o.layers = true; doc.saveAs(new File(DIR + "st_icons.psd"), o, true, Extension.LOWERCASE);
    doc.saveAs(new File(DIR + "st_icons.png"), new PNGSaveOptions(), true, Extension.LOWERCASE); doc.close(SaveOptions.DONOTSAVECHANGES); doc = null; return "ok";
  } catch (e) { return "ERROR line " + e.line + ": " + e.message; }
  finally {
    if (src) try { src.close(SaveOptions.DONOTSAVECHANGES); } catch (x1) {}
    if (doc) try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (x2) {}
    app.preferences.rulerUnits = u; app.displayDialogs = g; if (was) try { app.activeDocument = was; } catch (x3) {}
  }
})();
