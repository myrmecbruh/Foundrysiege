// Photoshop part of the liquid surfaces: grades height and foam / tips / heat of each tile, keeps the seams (every filter runs on a picture wrapped round by 64 pixels). DIR is set by make_water.ps1.
(function () {
  var u = app.preferences.rulerUnits, g = app.displayDialogs, was = app.documents.length ? app.activeDocument : null, d = null, P = 64, N = 1024;
  // [picture, levels black, white, gamma, blur before, sharpen %, radius]
  var L = [["waves_h", 6, 246, 1, 0.6, 0, 0], ["waves_a", 58, 214, 0.9, 0.7, 90, 1.6], ["ferro_h", 0, 250, 1.1, 0, 60, 1.2], ["ferro_a", 10, 240, 0.8, 0.8, 0, 0], ["lava_h", 8, 240, 1.05, 0, 110, 1.4], ["lava_a", 12, 232, 0.92, 1.1, 70, 2.5]];
  try {
    app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
    for (var i = 0; i < L.length; i++) {
      var q = L[i]; d = app.open(new File(DIR + "/out/" + q[0] + ".png")); if (d.activeLayer.isBackgroundLayer) d.activeLayer.isBackgroundLayer = false;
      var a = d.activeLayer; a.applyOffset(0, 0, OffsetUndefinedAreas.WRAPAROUND); d.resizeCanvas(N + 2 * P, N + 2 * P, AnchorPosition.MIDDLECENTER);
      for (var y = -1; y <= 1; y++) for (var x = -1; x <= 1; x++) if (x || y) { var c = a.duplicate(); c.translate(x * N, y * N); }
      d.mergeVisibleLayers(); a = d.activeLayer; if (q[4]) a.applyGaussianBlur(q[4]); a.adjustLevels(q[1], q[2], q[3], 0, 255); if (q[5]) a.applyUnSharpMask(q[5], q[6], 0);
      d.crop([P, P, P + N, P + N]); d.saveAs(new File(DIR + "/out/" + q[0] + "_ps.png"), new PNGSaveOptions(), true, Extension.LOWERCASE); d.close(SaveOptions.DONOTSAVECHANGES); d = null;
    }
    return "ok";
  } catch (e) { return "ERROR line " + e.line + ": " + e.message; }
  finally { if (d) try { d.close(SaveOptions.DONOTSAVECHANGES); } catch (x1) {} app.preferences.rulerUnits = u; app.displayDialogs = g; if (was) try { app.activeDocument = was; } catch (x2) {} }
})();
