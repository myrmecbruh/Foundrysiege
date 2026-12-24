// Photoshop part of the pipes: the game's three texture pictures. The colour picture gets a little more bite, the two data pictures stay exact.
// DIR (pipes folder) is set by make_fluid.ps1. Leaves other open documents alone.
(function () {
  var g = app.displayDialogs, was = app.documents.length ? app.activeDocument : null, src = null;
  function jpg(d, f, q) { var o = new JPEGSaveOptions(); o.quality = q; o.embedColorProfile = false; o.formatOptions = FormatOptions.OPTIMIZEDBASELINE; d.saveAs(new File(f), o, true, Extension.LOWERCASE); }
  try {
    app.displayDialogs = DialogModes.NO;
    var L = [["c", 9], ["n", 9], ["m", 8]];
    for (var i = 0; i < 3; i++) {
      src = app.open(new File(DIR + "/out/" + L[i][0] + ".png"));
      if (i === 0) { src.activeLayer.adjustLevels(4, 235, 1.08, 0, 255); src.activeLayer.applyUnSharpMask(60, 1.2, 2); }
      jpg(src, DIR + "/out/fluid_" + L[i][0] + ".jpg", L[i][1]); src.close(SaveOptions.DONOTSAVECHANGES); src = null;
    }
    return "ok";
  } catch (e) { return "ERROR line " + e.line + ": " + e.message; }
  finally { if (src) try { src.close(SaveOptions.DONOTSAVECHANGES); } catch (x1) {} app.displayDialogs = g; if (was) try { app.activeDocument = was; } catch (x3) {} }
})();
