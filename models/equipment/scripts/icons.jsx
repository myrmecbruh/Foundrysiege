// Icons of equipment in Photoshop: every ic_*.png in DIR (looks from gear2.sh, transparent) is trimmed, brought to 92 px, sharpened and laid in the middle of 96 px, saved as ic96_*.png; then webp (quality 88) into tx/ic_<key>.webp.
(function () {
  var u = app.preferences.rulerUnits, g = app.displayDialogs, was = app.documents.length ? app.activeDocument : null, d = null, n = 0, L = new Folder(DIR).getFiles("ic_*.png"), i, k, o;
  try {
    app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
    for (i = 0; i < L.length; i++) {
      d = app.open(L[i]); d.trim(TrimType.TRANSPARENT, true, true, true, true); k = 92 / Math.max(d.width.value, d.height.value);
      d.resizeImage(UnitValue(d.width.value * k, "px"), UnitValue(d.height.value * k, "px"), 72, ResampleMethod.BICUBICSHARPER); d.activeLayer.adjustLevels(6, 225, 1.15, 0, 255);
      d.resizeCanvas(UnitValue(96, "px"), UnitValue(96, "px"), AnchorPosition.MIDDLECENTER); o = new PNGSaveOptions(); d.saveAs(new File(DIR + "/" + L[i].name.replace("ic_", "ic96_")), o, true, Extension.LOWERCASE); d.close(SaveOptions.DONOTSAVECHANGES); d = null; n++;
    }
    return "ok " + n;
  } catch (e) { return "ERROR line " + e.line + ": " + e.message; }
  finally { if (d) try { d.close(SaveOptions.DONOTSAVECHANGES); } catch (x1) {} app.preferences.rulerUnits = u; app.displayDialogs = g; if (was) try { app.activeDocument = was; } catch (x3) {} }
})();
