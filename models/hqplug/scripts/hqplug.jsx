// Photoshop part of the Anvil's power connectors: levels and sharpening of the baked pictures, saved as tx/hqplug_*.jpg, and a layered file with the colour in out/.
// DIR (hqplug folder) is set by make_hqplug.ps1. Leaves other open documents alone.
(function () {
  var g = app.displayDialogs, was = app.documents.length ? app.activeDocument : null, d = null, L = [["c", 10], ["n", 10], ["m", 9]], i, l, o, p = new PhotoshopSaveOptions(); p.layers = true;
  try {
    app.displayDialogs = DialogModes.NO;
    for (i = 0; i < 3; i++) {
      d = app.open(new File(DIR + "/out/" + L[i][0] + ".png"));
      if (i === 0) {
        if (d.activeLayer.isBackgroundLayer) d.activeLayer.isBackgroundLayer = false; d.activeLayer.name = "baked"; l = d.activeLayer.duplicate(); l.name = "finished"; d.activeLayer = l;
        l.adjustLevels(4, 238, 1.06, 0, 255); l.applyUnSharpMask(65, 1.2, 2); d.saveAs(new File(DIR + "/out/hqplug_c.psd"), p, true, Extension.LOWERCASE); d.flatten();
      }
      o = new JPEGSaveOptions(); o.quality = L[i][1]; o.embedColorProfile = false; o.formatOptions = FormatOptions.OPTIMIZEDBASELINE;
      d.saveAs(new File(DIR + "/../../tx/hqplug_" + L[i][0] + ".jpg"), o, true, Extension.LOWERCASE); d.close(SaveOptions.DONOTSAVECHANGES); d = null;
    }
    return "ok";
  } catch (e) { return "ERROR line " + e.line + ": " + e.message; }
  finally { if (d) try { d.close(SaveOptions.DONOTSAVECHANGES); } catch (x) {} app.displayDialogs = g; if (was) try { app.activeDocument = was; } catch (y) {} }
})();
