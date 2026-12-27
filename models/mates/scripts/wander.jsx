// Photoshop part of the wanderers: the game's pictures. DIR (mates folder) and LOOKS are set by make_wander.ps1. Leaves other open documents alone.
(function () {
  var u = app.preferences.rulerUnits, g = app.displayDialogs, was = app.documents.length ? app.activeDocument : null, src = null, L = [["c", 8, 2048], ["n", 7, 2048], ["m", 7, 1024], ["k", 7, 1024]], i, j, o, q;
  try {
    app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
    for (j = 0; j < LOOKS.length; j++) for (i = 0; i < 4; i++) {
      q = LOOKS.charAt(j); src = app.open(new File(DIR + "/out_" + q + "/" + L[i][0] + ".png"));
      if (i === 0) src.activeLayer.adjustLevels(4, 238, 1.08, 0, 255);
      src.resizeImage(UnitValue(L[i][2], "px"), UnitValue(L[i][2], "px"), 72, ResampleMethod.BICUBICSHARPER);
      if (i === 0) src.activeLayer.applyUnSharpMask(60, 1, 2);
      o = new JPEGSaveOptions(); o.quality = L[i][1]; o.embedColorProfile = false; o.formatOptions = FormatOptions.OPTIMIZEDBASELINE;
      src.saveAs(new File(DIR + "/out_" + q + "/wander" + q.toLowerCase() + "_" + L[i][0] + ".jpg"), o, true, Extension.LOWERCASE); src.close(SaveOptions.DONOTSAVECHANGES); src = null;
    }
    return "ok";
  } catch (e) { return "ERROR line " + e.line + ": " + e.message; }
  finally { if (src) try { src.close(SaveOptions.DONOTSAVECHANGES); } catch (x1) {} app.preferences.rulerUnits = u; app.displayDialogs = g; if (was) try { app.activeDocument = was; } catch (x3) {} }
})();
