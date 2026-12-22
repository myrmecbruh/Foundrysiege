// Cliff rock, step 3: finishes the colour in Photoshop from the raw pictures (ps/in_*.png): tone drift, grit, dirt in the cracks, dust on the ledges, worn edges.
// Leaves the layered file ps/cliff.psd and writes ps/out_c.png. Run by make_cliffs.ps1.
(function () {
  var DIR = decodeURI(new File(CLIFF_DIR).fsName).replace(/\\/g, "/") + "/ps/", saved = [app.preferences.rulerUnits, app.displayDialogs, app.foregroundColor, app.backgroundColor];
  app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
  var col = function (r, g, b) { var c = new SolidColor(); c.rgb.red = r; c.rgb.green = g; c.rgb.blue = b; return c; };
  var doc = null;
  function place(name, as) {                                    // bring a baked picture in as a layer
    var d = app.open(new File(DIR + name + ".png")); d.selection.selectAll(); d.selection.copy(); d.close(SaveOptions.DONOTSAVECHANGES);
    app.activeDocument = doc; var l = doc.paste(); l.name = as; return l;
  }
  function clouds(as, blur) {
    app.activeDocument = doc; var l = doc.artLayers.add(); l.name = as; app.foregroundColor = col(0, 0, 0); app.backgroundColor = col(255, 255, 255);
    doc.selection.selectAll(); doc.selection.fill(col(128, 128, 128)); l.applyClouds(); l.applyDifferenceClouds(); l.applyDifferenceClouds(); l.autoContrast(); if (blur) l.applyGaussianBlur(blur); doc.selection.deselect(); return l;
  }
  // a colour layer whose mask is the picture on layer m
  function tint(as, c, m, mode, op) {
    doc.activeLayer = m; doc.selection.selectAll(); doc.selection.copy(); doc.selection.deselect();
    var l = doc.artLayers.add(); l.name = as; doc.selection.selectAll(); doc.selection.fill(c); doc.selection.deselect();
    var s = function (x) { return stringIDToTypeID(x); }, a = new ActionDescriptor(), r = new ActionReference();
    a.putClass(s("new"), s("channel")); r.putEnumerated(s("channel"), s("channel"), s("mask")); a.putReference(s("at"), r); a.putEnumerated(s("using"), s("userMaskEnabled"), s("revealAll")); executeAction(s("make"), a, DialogModes.NO);
    r = new ActionReference(); r.putEnumerated(s("channel"), s("channel"), s("mask")); a = new ActionDescriptor(); a.putReference(s("null"), r); a.putBoolean(s("makeVisible"), true); executeAction(s("select"), a, DialogModes.NO);
    doc.paste(); doc.selection.deselect();
    r = new ActionReference(); r.putEnumerated(s("channel"), s("channel"), s("RGB")); a = new ActionDescriptor(); a.putReference(s("null"), r); a.putBoolean(s("makeVisible"), true); executeAction(s("select"), a, DialogModes.NO);
    l.blendMode = mode; l.opacity = op; return l;
  }
  function merge(a, b, mode, as) { b.move(a, ElementPlacement.PLACEBEFORE); b.blendMode = mode; var m = b.merge(); m.name = as; return m; }
  function out(name) { var o = new PNGSaveOptions(); o.compression = 6; doc.saveAs(new File(DIR + name + ".png"), o, true, Extension.LOWERCASE); }
  try {
    var first = app.open(new File(DIR + "in_col.png")), W = first.width.value; first.close(SaveOptions.DONOTSAVECHANGES);
    doc = app.documents.add(W, W, 72, "cliff", NewDocumentMode.RGB, DocumentFill.WHITE);
    var rock = place("in_col", "rock (Blender)");
    // maps, hidden in the end
    var ao = place("in_ao", "map shade"), ca = ao.duplicate(); ca.name = "corner"; ca.invert(); ca.adjustLevels(60, 230, 1.1, 0, 255);
    var dirt = merge(ca, clouds("n1", 1.5), BlendMode.MULTIPLY, "map dirt"); dirt.adjustLevels(6, 150, 1.15, 0, 240);
    var tp = place("in_top", "top"), dust = merge(tp, clouds("n2", 1), BlendMode.MULTIPLY, "map dust"); dust.adjustLevels(20, 150, 1.1, 0, 235);
    var ed = place("in_edge", "edge"); ed.applyGaussianBlur(.8);
    var worn = merge(ed, clouds("n3", 1), BlendMode.MULTIPLY, "map worn"); worn.adjustLevels(25, 150, 1.1, 0, 255);
    var pat = clouds("map lichen", 1.2); pat.adjustLevels(165, 235, .9, 0, 200);
    var tone = clouds("tone drift", 30), maps = [ao, dirt, dust, worn, pat], i;
    // colour
    tone.blendMode = BlendMode.SOFTLIGHT; tone.opacity = 34;
    var grain = clouds("grit", 0); grain.applyAddNoise(14, NoiseDistribution.GAUSSIAN, true); grain.move(tone, ElementPlacement.PLACEBEFORE); grain.blendMode = BlendMode.OVERLAY; grain.opacity = 16;
    var sh = ao.duplicate(); sh.name = "shade in the cracks"; sh.move(grain, ElementPlacement.PLACEBEFORE); sh.blendMode = BlendMode.MULTIPLY; sh.opacity = 45;
    var T = [tint("dirt in the cracks", col(40, 34, 32), dirt, BlendMode.NORMAL, 58), tint("mineral bloom", col(150, 128, 122), pat, BlendMode.SOFTLIGHT, 45), tint("dust on the ledges", col(150, 136, 118), dust, BlendMode.NORMAL, 42), tint("worn edges", col(172, 165, 160), worn, BlendMode.SCREEN, 30)];
    for (i = 0; i < T.length; i++) T[i].move(doc.artLayers[0], ElementPlacement.PLACEBEFORE);
    for (i = 0; i < maps.length; i++) maps[i].visible = false;
    out("out_c");
    doc.saveAs(new File(DIR + "cliff.psd"), new PhotoshopSaveOptions(), false, Extension.LOWERCASE); var n = doc.layers.length; doc.close(SaveOptions.DONOTSAVECHANGES); doc = null; return "ok, " + n + " layers, " + W + " px";
  } catch (e) { if (doc) doc.close(SaveOptions.DONOTSAVECHANGES); return "FAILED line " + e.line + ": " + e.message; }
  finally { app.preferences.rulerUnits = saved[0]; app.displayDialogs = saved[1]; app.foregroundColor = saved[2]; app.backgroundColor = saved[3]; }
})();
