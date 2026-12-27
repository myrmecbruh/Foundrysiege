// Photoshop part of the surface maps: out/*.png to the game's jpgs. DIR (surface_maps folder) and LIST are set by make_maps.ps1. Leaves other open documents alone.
(function () {
  var u = app.preferences.rulerUnits, g = app.displayDialogs, was = app.documents.length ? app.activeDocument : null, d = null, i, o, l;
  try {
    app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
    for (i = 0; i < LIST.length; i++) {
      d = app.open(new File(DIR + "/out/" + LIST[i] + ".png")); d.flatten(); l = d.activeLayer;
      if (/smoke|dust|kick/.test(LIST[i])) l.applyGaussianBlur(0.6); else if (/scorch|stain/.test(LIST[i])) l.applyUnSharpMask(35, 0.8, 0);
      o = new JPEGSaveOptions(); o.quality = /^(fx|scr)/.test(LIST[i]) ? 9 : 10; o.embedColorProfile = false; o.formatOptions = FormatOptions.OPTIMIZEDBASELINE;
      d.saveAs(new File(DIR + "/out/" + LIST[i] + ".jpg"), o, true, Extension.LOWERCASE); d.close(SaveOptions.DONOTSAVECHANGES); d = null;
    }
    return "ok";
  } catch (e) { return "ERROR line " + e.line + ": " + e.message; }
  finally { if (d) try { d.close(SaveOptions.DONOTSAVECHANGES); } catch (x1) {} app.preferences.rulerUnits = u; app.displayDialogs = g; if (was) try { app.activeDocument = was; } catch (x2) {} }
})();
