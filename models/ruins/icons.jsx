// Finishes the pictures of the backpack and the map in Photoshop: more contrast, crisp edges, a dark rim so they stand out on any ground. ICON_DIRS = folders with 256 px pictures; writes <folder>/out/<name>.png, 96 px.
(function () {
  var s = function (x) { return stringIDToTypeID(x); }, old = [app.preferences.rulerUnits, app.displayDialogs], n = 0; app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO; var doc = null;
  try {
    for (var d = 0; d < ICON_DIRS.length; d++) {
      var out = new Folder(ICON_DIRS[d] + "/out"); if (!out.exists) out.create(); var F = new Folder(ICON_DIRS[d]).getFiles("*.png");
      for (var i = 0; i < F.length; i++) {
        doc = app.open(F[i]); var l = doc.artLayers[0]; if (l.isBackgroundLayer) l.isBackgroundLayer = false;
        l.adjustLevels(6, 205, 1.25, 0, 255); l.applyUnSharpMask(90, 1.6, 2);
        var k = l.duplicate(); k.move(l, ElementPlacement.PLACEAFTER); k.name = "rim"; k.adjustLevels(0, 255, 1, 0, 12); k.applyGaussianBlur(5); var k2 = k.duplicate(); k2.merge();
        doc.resizeImage(96, 96, 72, ResampleMethod.BICUBICSHARPER); var o = new PNGSaveOptions(); o.compression = 9; doc.saveAs(new File(out.fsName + "/" + F[i].name), o, true, Extension.LOWERCASE); doc.close(SaveOptions.DONOTSAVECHANGES); doc = null; n++;
      }
    }
    return "ok, " + n + " icons";
  } catch (e) { if (doc) doc.close(SaveOptions.DONOTSAVECHANGES); return "FAILED line " + e.line + ": " + e.message; }
  finally { app.preferences.rulerUnits = old[0]; app.displayDialogs = old[1]; }
})();
