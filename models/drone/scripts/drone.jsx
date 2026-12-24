// Photoshop part of the drone: the game's textures. DIR (drone folder) and LOOK are set by make_drone.ps1. Leaves other open documents alone.
(function () {
  var u = app.preferences.rulerUnits, g = app.displayDialogs, was = app.documents.length ? app.activeDocument : null, src = null, L = [["c", 9], ["n", 9], ["m", 8]], i, o;
  try {
    app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
    for (i = 0; i < 3; i++) {
      src = app.open(new File(DIR + "/out_" + LOOK + "/" + L[i][0] + ".png"));
      if (i === 0) { src.activeLayer.adjustLevels(4, 235, 1.08, 0, 255); src.activeLayer.applyUnSharpMask(60, 1.2, 2); }
      o = new JPEGSaveOptions(); o.quality = L[i][1]; o.embedColorProfile = false; o.formatOptions = FormatOptions.OPTIMIZEDBASELINE;
      src.saveAs(new File(DIR + "/out_" + LOOK + "/drone_" + L[i][0] + ".jpg"), o, true, Extension.LOWERCASE); src.close(SaveOptions.DONOTSAVECHANGES); src = null;
    }
    return "ok";
  } catch (e) { return "ERROR line " + e.line + ": " + e.message; }
  finally { if (src) try { src.close(SaveOptions.DONOTSAVECHANGES); } catch (x1) {} app.preferences.rulerUnits = u; app.displayDialogs = g; if (was) try { app.activeDocument = was; } catch (x3) {} }
})();
