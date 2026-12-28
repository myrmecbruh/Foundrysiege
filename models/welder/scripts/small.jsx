// Photoshop part of the one-slot Mender and Small Battery: levels and sharpening, then the game's three pictures. DIR (welder folder) is set by make_small.ps1. Leaves other open documents alone.
(function () {
  var u = app.preferences.rulerUnits, g = app.displayDialogs, was = app.documents.length ? app.activeDocument : null, src = null;
  function jpg(d, f, q) { var o = new JPEGSaveOptions(); o.quality = q; o.embedColorProfile = false; o.formatOptions = FormatOptions.OPTIMIZEDBASELINE; d.saveAs(new File(f), o, true, Extension.LOWERCASE); }
  try {
    app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
    var L = [["c", 10], ["n", 10], ["m", 9]], i;
    for (i = 0; i < 3; i++) {
      src = app.open(new File(DIR + "/out_small/" + L[i][0] + ".png"));
      if (i === 0) { src.activeLayer.adjustLevels(4, 235, 1.08, 0, 255); src.activeLayer.applyUnSharpMask(60, 1.0, 2); }
      jpg(src, DIR + "/out_small/small_" + L[i][0] + ".jpg", L[i][1]); src.close(SaveOptions.DONOTSAVECHANGES); src = null;
    }
    return "ok";
  } catch (e) { return "ERROR line " + e.line + ": " + e.message; }
  finally {
    if (src) try { src.close(SaveOptions.DONOTSAVECHANGES); } catch (x1) {}
    app.preferences.rulerUnits = u; app.displayDialogs = g; if (was) try { app.activeDocument = was; } catch (x3) {}
  }
})();
