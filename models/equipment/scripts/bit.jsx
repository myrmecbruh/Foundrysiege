// Photoshop part of the Rock bit and of the second set's parts (equipment): the game's textures. DIR (the folder with c/n/m.png) and SET (eqbit, eqhead) are set by whoever runs it. Leaves other open documents alone.
(function () {
  var u = app.preferences.rulerUnits, g = app.displayDialogs, was = app.documents.length ? app.activeDocument : null, src = null, L = [["c", 9], ["n", 9], ["m", 8]], i, o;
  try {
    app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
    for (i = 0; i < 3; i++) {
      src = app.open(new File(DIR + "/" + L[i][0] + ".png"));
      if (i === 0) { src.activeLayer.adjustLevels(4, 235, 1.08, 0, 255); src.activeLayer.applyUnSharpMask(60, 1.2, 2); }
      o = new JPEGSaveOptions(); o.quality = L[i][1]; o.embedColorProfile = false; o.formatOptions = FormatOptions.OPTIMIZEDBASELINE;
      src.saveAs(new File(DIR + "/" + (typeof SET === "undefined" ? "eqbit" : SET) + "_" + L[i][0] + ".jpg"), o, true, Extension.LOWERCASE); src.close(SaveOptions.DONOTSAVECHANGES); src = null;
    }
    return "ok";
  } catch (e) { return "ERROR line " + e.line + ": " + e.message; }
  finally { if (src) try { src.close(SaveOptions.DONOTSAVECHANGES); } catch (x1) {} app.preferences.rulerUnits = u; app.displayDialogs = g; if (was) try { app.activeDocument = was; } catch (x3) {} }
})();
