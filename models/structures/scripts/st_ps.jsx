// Finishes the pictures of the structure pieces (one set at a time, ST_SET) in Photoshop from Blender's bakes (ps_<set>/in_*.png): worn paint tone, grime gathered in the corners, oil round the
// moving parts, burnished cut edges. Leaves the layered file ps_<set>/<set>.psd and writes ps_<set>/out_c.png (colour) and ps_<set>/out_r.png (roughness).
(function () {
  var DIR = decodeURI(new File(ST_DIR).fsName).replace(/\\/g, "/") + "/ps_" + ST_SET + "/", saved = [app.preferences.rulerUnits, app.displayDialogs, app.foregroundColor, app.backgroundColor];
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
    doc = app.documents.add(W, W, 72, ST_SET, NewDocumentMode.RGB, DocumentFill.WHITE);
    var paint = place("in_col", "paint and steel (Blender)");
    // maps, hidden in the end
    var ao = place("in_ao", "map shade"), ca = ao.duplicate(); ca.name = "corner"; ca.invert(); ca.adjustLevels(70, 235, 1.1, 0, 255);
    var grime = merge(ca, clouds("n1", 2), BlendMode.MULTIPLY, "map grime"); grime.adjustLevels(6, 150, 1.15, 0, 235);
    var oilN = clouds("map oil", 5); oilN.adjustLevels(150, 235, .9, 0, 200);
    var ed = place("in_edge", "edge"); ed.applyGaussianBlur(1.1);
    var burn = merge(ed, clouds("n2", 1), BlendMode.MULTIPLY, "map burnish"); burn.adjustLevels(40, 170, 1.1, 0, 255);
    var tone = clouds("tone drift", 24);
    var maps = [ao, grime, oilN, burn], i;
    // colour
    tone.blendMode = BlendMode.SOFTLIGHT; tone.opacity = 22;
    var sh = ao.duplicate(); sh.name = "shade in the corners"; sh.move(tone, ElementPlacement.PLACEBEFORE); sh.blendMode = BlendMode.MULTIPLY; sh.opacity = 60;
    var T = [tint("grime", col(38, 33, 28), grime, BlendMode.NORMAL, 62), tint("oil film", col(24, 25, 28), oilN, BlendMode.MULTIPLY, 38), tint("burnished edges", col(196, 200, 202), burn, BlendMode.SCREEN, 34)];
    for (i = 0; i < 3; i++) T[i].move(doc.artLayers[0], ElementPlacement.PLACEBEFORE);
    for (i = 0; i < maps.length; i++) maps[i].visible = false;
    out("out_c");
    // roughness: grime is dull, oil and burnished steel shine
    var on = [paint, tone, sh].concat(T); for (i = 0; i < on.length; i++) on[i].visible = false;
    var ro = place("in_rough", "roughness (Blender)"); ro.move(doc.artLayers[0], ElementPlacement.PLACEBEFORE);
    var R = [tint("rough grime", col(215, 215, 215), grime, BlendMode.NORMAL, 60), tint("slick oil", col(72, 72, 72), oilN, BlendMode.NORMAL, 45), tint("slick edges", col(70, 70, 70), burn, BlendMode.NORMAL, 45)];
    for (i = 0; i < 3; i++) R[i].move(doc.artLayers[0], ElementPlacement.PLACEBEFORE);
    out("out_r");
    ro.visible = false; for (i = 0; i < 3; i++) R[i].visible = false; for (i = 0; i < on.length; i++) on[i].visible = true;
    doc.saveAs(new File(DIR + ST_SET + ".psd"), new PhotoshopSaveOptions(), false, Extension.LOWERCASE); var n = doc.layers.length; doc.close(SaveOptions.DONOTSAVECHANGES); doc = null; return "ok, " + n + " layers, " + W + " px";
  } catch (e) { if (doc) doc.close(SaveOptions.DONOTSAVECHANGES); return "FAILED line " + e.line + ": " + e.message; }
  finally { app.preferences.rulerUnits = saved[0]; app.displayDialogs = saved[1]; app.foregroundColor = saved[2]; app.backgroundColor = saved[3]; }
})();
