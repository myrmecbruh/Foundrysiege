// The toolbar's picture sheet: 8 cells of 128 px a row, one Blender still each (tools.py, zapper_icon.py). Brightened for the dark bar, sharpened, with a dark soft edge under it.
// Runs inside Photoshop. Leaves other open documents alone. Order = TBI in js/98-tool-icons.js
(function () {
  var DIR = "Z:/Claude_playground/foundry-siege-models/tool_icons/", N = ["rotate0", "rotate1", "rotate2", "rotate3", "flip", "gun", "belt", "pipe", "frame", "blueprint", "wall", "split", "junc", "del", "bmot"], F = { bmot: "beltmotor", gun: "zapper", belt: "conveyor", split: "router", junc: "junction", del: "disassemble" }, C = 128, P = 122;
  var LV = { gun: [6, 170, 1.35], belt: [4, 175, 1.4], pipe: [4, 200, 1.3], frame: [4, 175, 1.45], wall: [4, 200, 1.35], split: [4, 190, 1.35], junc: [4, 200, 1.3], bmot: [4, 200, 1.3], blueprint: [0, 235, 1.15], del: [4, 225, 1.15] };
  var u = app.preferences.rulerUnits, g = app.displayDialogs, was = app.documents.length ? app.activeDocument : null, doc = null, src = null;
  try {
    app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
    doc = app.documents.add(C * 8, C * 2, 72, "fs_tools", NewDocumentMode.RGB, DocumentFill.TRANSPARENT);
    for (var k = 0; k < N.length; k++) {
      src = app.open(new File(DIR + "raw/" + (F[N[k]] || N[k]) + ".png")); if (src.activeLayer.isBackgroundLayer) src.activeLayer.isBackgroundLayer = false;
      var v = LV[N[k]] || [4, 235, 1.1]; src.activeLayer.adjustLevels(v[0], v[1], v[2], 0, 255); src.resizeImage(P, P, 72, ResampleMethod.BICUBICSHARPER); src.activeLayer.applyUnSharpMask(70, .8, 2);
      var b = src.activeLayer.bounds, w = b[2].value - b[0].value, h = b[3].value - b[1].value, l = src.activeLayer.duplicate(doc, ElementPlacement.PLACEATBEGINNING); src.close(SaveOptions.DONOTSAVECHANGES); src = null;
      app.activeDocument = doc; l.name = N[k]; l.translate(k % 8 * C + Math.round((C - w) / 2) - l.bounds[0].value, Math.floor(k / 8) * C + Math.round((C - h) / 2) - l.bounds[1].value);
      var q = l.duplicate(); q.name = N[k] + " edge"; q.move(l, ElementPlacement.PLACEAFTER); q.adjustLevels(0, 255, 1, 0, 0); q.applyGaussianBlur(1.6); q.opacity = 75;
    }
    var o = new PhotoshopSaveOptions(); o.layers = true; doc.saveAs(new File(DIR + "out/tools.psd"), o, true, Extension.LOWERCASE);
    doc.saveAs(new File(DIR + "out/tools.png"), new PNGSaveOptions(), true, Extension.LOWERCASE); doc.close(SaveOptions.DONOTSAVECHANGES); doc = null; return "ok";
  } catch (e) { return "ERROR line " + e.line + ": " + e.message; }
  finally {
    if (src) try { src.close(SaveOptions.DONOTSAVECHANGES); } catch (x1) {}
    if (doc) try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (x2) {}
    app.preferences.rulerUnits = u; app.displayDialogs = g; if (was) try { app.activeDocument = was; } catch (x3) {}
  }
})();
