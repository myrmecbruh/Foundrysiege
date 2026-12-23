// Foundry Siege mineral ground, step 2 (Photoshop): finishes the ground pictures from Blender's raw ones (ps/gr_<kind>_*.png).
// Shade between the stones, dust in the hollows and on the fines, damp dark patches, bleached tops, grit. Leaves ps/gr_<kind>.psd and writes ps/gr_<kind>_out.png.
// The pictures repeat, so nothing here may blur over an edge: Photoshop's clouds repeat by themselves at 1024 pixels, noise has no edges, and the rest works pixel by pixel.
// Run by make_ground.ps1, which sets GR_DIR and GR_KINDS.
(function () {
  var DIR = decodeURI(new File(GR_DIR).fsName).replace(/\\/g, "/") + "/ps/", saved = [app.preferences.rulerUnits, app.displayDialogs, app.foregroundColor, app.backgroundColor];
  app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
  var col = function (c) { var s = new SolidColor(); s.rgb.red = c[0]; s.rgb.green = c[1]; s.rgb.blue = c[2]; return s; };
  var doc = null, K = "", done = [], s = function (x) { return stringIDToTypeID(x); };
  function place(name, as) { var d = app.open(new File(DIR + "gr_" + K + "_" + name + ".png")); d.selection.selectAll(); d.selection.copy(); d.close(SaveOptions.DONOTSAVECHANGES); app.activeDocument = doc; var l = doc.paste(); l.name = as; return l; }
  function clouds(as, n) {
    app.activeDocument = doc; var l = doc.artLayers.add(); l.name = as; app.foregroundColor = col([0, 0, 0]); app.backgroundColor = col([255, 255, 255]);
    doc.selection.selectAll(); doc.selection.fill(col([128, 128, 128])); doc.selection.deselect(); l.applyClouds(); for (var i = 0; i < n; i++) l.applyDifferenceClouds(); l.autoContrast(); return l;
  }
  function tint(as, c, m, mode, op) {           // a colour layer whose mask is the picture on layer m
    doc.activeLayer = m; doc.selection.selectAll(); doc.selection.copy(); doc.selection.deselect();
    var l = doc.artLayers.add(); l.name = as; doc.selection.selectAll(); doc.selection.fill(col(c)); doc.selection.deselect();
    var a = new ActionDescriptor(), r = new ActionReference();
    a.putClass(s("new"), s("channel")); r.putEnumerated(s("channel"), s("channel"), s("mask")); a.putReference(s("at"), r); a.putEnumerated(s("using"), s("userMaskEnabled"), s("revealAll")); executeAction(s("make"), a, DialogModes.NO);
    r = new ActionReference(); r.putEnumerated(s("channel"), s("channel"), s("mask")); a = new ActionDescriptor(); a.putReference(s("null"), r); a.putBoolean(s("makeVisible"), true); executeAction(s("select"), a, DialogModes.NO);
    doc.paste(); doc.selection.deselect();
    r = new ActionReference(); r.putEnumerated(s("channel"), s("channel"), s("RGB")); a = new ActionDescriptor(); a.putReference(s("null"), r); a.putBoolean(s("makeVisible"), true); executeAction(s("select"), a, DialogModes.NO);
    l.blendMode = mode; l.opacity = op; return l;
  }
  function merge(a, b, mode, as) { b.move(a, ElementPlacement.PLACEBEFORE); b.blendMode = mode; var m = b.merge(); m.name = as; return m; }
  var LOOK = {                                  // dust, damp, bleached: [colour, strength]
    io: { dust: [[86, 46, 29], 34], damp: [[30, 13, 10], 38], pale: [[150, 104, 78], 14], grit: 26 },
    co: { dust: [[84, 70, 46], 32], damp: [[34, 29, 20], 34], pale: [[150, 146, 118], 14], grit: 24 },
    coal: { dust: [[58, 54, 46], 26], damp: [[10, 10, 11], 40], pale: [[92, 90, 86], 12], grit: 24 },
    sap: { dust: [[52, 38, 22], 24], damp: [[20, 13, 7], 40], pale: [[126, 96, 52], 10], grit: 22 },
    shell: { dust: [[142, 126, 104], 26], damp: [[74, 62, 50], 26], pale: [[206, 200, 192], 16], grit: 18 },
    quartz: { dust: [[128, 110, 80], 26], damp: [[60, 56, 42], 28], pale: [[196, 214, 200], 14], grit: 20 },
    salt: { dust: [[206, 184, 168], 24], damp: [[140, 84, 66], 26], pale: [[240, 230, 222], 18], grit: 12 },
    lode: { dust: [[66, 32, 22], 26], damp: [[8, 8, 14], 34], pale: [[112, 110, 150], 12], grit: 24 },
    ember: { dust: [[50, 32, 25], 28], damp: [[9, 7, 7], 36], pale: [[116, 72, 48], 12], grit: 26 }
  };
  function finish() {
    var L = LOOK[K], first = app.open(new File(DIR + "gr_" + K + "_col.png")), W = first.width.value; first.close(SaveOptions.DONOTSAVECHANGES);
    doc = app.documents.add(W, W, 72, "gr_" + K, NewDocumentMode.RGB, DocumentFill.WHITE);
    place("col", "colour (Blender)");
    var ao = place("ao", "map shade"), low = ao.duplicate(); low.name = "low"; low.invert(); low.adjustLevels(20, 170, 1.1, 0, 255);
    var dust = merge(low, clouds("n1", 2), BlendMode.MULTIPLY, "map dust"); dust.adjustLevels(6, 130, 1.2, 0, 235);
    var damp = clouds("map damp", 0); damp.adjustLevels(130, 215, .9, 0, 255);
    var hi = place("hgt", "high"); hi.adjustLevels(110, 225, 1, 0, 255); var pale = merge(hi, clouds("n2", 1), BlendMode.MULTIPLY, "map pale"); pale.adjustLevels(12, 150, 1.1, 0, 235);
    var maps = [ao, dust, damp, pale], i, grit = clouds("grit", 2); grit.applyAddNoise(14, NoiseDistribution.GAUSSIAN, true); grit.blendMode = BlendMode.OVERLAY; grit.opacity = L.grit;
    var sh = ao.duplicate(); sh.name = "shade between the stones"; sh.adjustLevels(0, 225, 1.25, 30, 255); sh.move(grit, ElementPlacement.PLACEBEFORE); sh.blendMode = BlendMode.MULTIPLY; sh.opacity = 80;
    var T = [tint("dust in the hollows", L.dust[0], dust, BlendMode.NORMAL, L.dust[1]), tint("damp patches", L.damp[0], damp, BlendMode.NORMAL, L.damp[1]), tint("bleached tops", L.pale[0], pale, BlendMode.SCREEN, L.pale[1])];
    for (i = 0; i < T.length; i++) T[i].move(doc.artLayers[0], ElementPlacement.PLACEBEFORE);
    for (i = 0; i < maps.length; i++) maps[i].visible = false;
    var o = new PNGSaveOptions(); o.compression = 6; doc.saveAs(new File(DIR + "gr_" + K + "_out.png"), o, true, Extension.LOWERCASE);
    doc.saveAs(new File(DIR + "gr_" + K + ".psd"), new PhotoshopSaveOptions(), false, Extension.LOWERCASE); done.push(K + ": " + doc.layers.length + " layers, " + W + " px"); doc.close(SaveOptions.DONOTSAVECHANGES); doc = null;
  }
  try { for (var q = 0; q < GR_KINDS.length; q++) { K = GR_KINDS[q]; finish(); } return "ok, " + done.join("; "); }
  catch (e) { if (doc) doc.close(SaveOptions.DONOTSAVECHANGES); return "FAILED " + K + " line " + e.line + ": " + e.message; }
  finally { app.preferences.rulerUnits = saved[0]; app.displayDialogs = saved[1]; app.foregroundColor = saved[2]; app.backgroundColor = saved[3]; }
})();
