// Adds the ruin's marker to the free lower left corner of the compass picture (tx/compass.jpg): a broken diamond with its point towards the dial. RUIN_DIR holds compass_in.jpg; writes compass.jpg and compass_mark.psd.
(function () {
  var old = [app.preferences.rulerUnits, app.displayDialogs]; app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO; var doc = null;
  try {
    doc = app.open(new File(RUIN_DIR + "/compass_in.jpg")); var W = doc.width.value, w = new SolidColor(); w.rgb.red = w.rgb.green = w.rgb.blue = 255;
    var cx = .07 * W, cy = .93 * W, P = function (l) { var o = [], i; for (i = 0; i < l.length; i++) o.push([cx + l[i][0] * W, cy + l[i][1] * W]); return o; };
    var l = doc.artLayers.add(); l.name = "ruin mark";
    var parts = [[[-.029, -.008], [-.029, .004], [0, .044], [.029, .004], [.0215, .0015], [0, .0315], [-.0215, .0015], [-.0215, -.008]], [[-.029, -.013], [-.029, -.02], [-.006, -.041], [-.001, -.0355], [-.0215, -.0165], [-.0215, -.013]], [[.008, -.040], [.029, -.02], [.029, -.003], [.0215, -.0055], [.0215, -.0165], [.0035, -.0335]], [[-.007, -.012], [.007, -.012], [.007, .006], [-.007, .006]]];
    for (var i = 0; i < parts.length; i++) { doc.selection.select(P(parts[i]), SelectionType.REPLACE, 0, true); doc.selection.fill(w); } doc.selection.deselect();
    var g = l.duplicate(); g.name = "glow"; g.move(l, ElementPlacement.PLACEAFTER); g.applyGaussianBlur(W * .003); g.opacity = 55;
    doc.saveAs(new File(RUIN_DIR + "/compass_mark.psd"), new PhotoshopSaveOptions(), true, Extension.LOWERCASE); doc.flatten(); var o = new JPEGSaveOptions(); o.quality = 11; doc.saveAs(new File(RUIN_DIR + "/compass.jpg"), o, true, Extension.LOWERCASE); doc.close(SaveOptions.DONOTSAVECHANGES); doc = null; return "ok " + W;
  } catch (e) { if (doc) doc.close(SaveOptions.DONOTSAVECHANGES); return "FAILED line " + e.line + ": " + e.message; }
  finally { app.preferences.rulerUnits = old[0]; app.displayDialogs = old[1]; }
})();
