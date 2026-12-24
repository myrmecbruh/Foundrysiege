// Region landmarks, step 2: finishes each region's colours in Photoshop from Blender's raw pictures (ps/rg<set>_*.png): tone drift, grit, shade and dirt in the hollows, growth or dust on what faces up, worn edges.
// Leaves the layered files ps/rg<set>.psd and writes ps/rg<set>_out.png. Run by make_regions.ps1, which sets RG_DIR and RG_SETS.
(function () {
  var DIR = decodeURI(new File(RG_DIR).fsName).replace(/\\/g, "/") + "/ps/", saved = [app.preferences.rulerUnits, app.displayDialogs, app.foregroundColor, app.backgroundColor];
  app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
  var col = function (r, g, b) { var c = new SolidColor(); c.rgb.red = r; c.rgb.green = g; c.rgb.blue = b; return c; };
  var doc = null, SET = 0, done = [];
  function place(name, as) {                                    // bring a baked picture in as a layer
    var d = app.open(new File(DIR + "rg" + SET + "_" + name + ".png")); d.selection.selectAll(); d.selection.copy(); d.close(SaveOptions.DONOTSAVECHANGES);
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
  function out(name) { var o = new PNGSaveOptions(); o.compression = 6; doc.saveAs(new File(DIR + "rg" + SET + "_" + name + ".png"), o, true, Extension.LOWERCASE); }
  // per region: what gathers in hollows, what settles on top, worn edges, [strength of each], grit
  var LOOK = [null,
    { dirt: [26, 24, 12], dust: [112, 122, 44], worn: [196, 176, 104], op: [45, 34, 18], grit: 20 },
    { dirt: [44, 32, 26], dust: [128, 126, 96], worn: [214, 200, 182], op: [48, 30, 30], grit: 20 },
    { dirt: [10, 58, 60], dust: [196, 214, 204], worn: [226, 240, 232], op: [30, 22, 26], grit: 8 },
    { dirt: [104, 46, 24], dust: [214, 190, 164], worn: [240, 224, 204], op: [42, 20, 34], grit: 16 },
    { dirt: [20, 12, 16], dust: [150, 66, 36], worn: [168, 164, 178], op: [35, 34, 0], grit: 14 },
    { dirt: [22, 14, 12], dust: [92, 82, 78], worn: [150, 136, 128], op: [35, 26, 0], grit: 22 },
    // 7-12: the regions' deposits (models/deposits)
    { dirt: [38, 14, 4], dust: [92, 74, 40], worn: [255, 206, 120], op: [40, 16, 16], grit: 8 },
    { dirt: [72, 50, 40], dust: [150, 140, 120], worn: [232, 224, 214], op: [44, 18, 34], grit: 18 },
    { dirt: [44, 70, 60], dust: [176, 184, 168], worn: [226, 248, 240], op: [34, 14, 34], grit: 6 },
    { dirt: [132, 62, 44], dust: [226, 206, 192], worn: [250, 238, 230], op: [38, 22, 32], grit: 12 },
    { dirt: [44, 22, 16], dust: [96, 60, 48], worn: [168, 170, 214], op: [48, 20, 34], grit: 14 },
    { dirt: [34, 18, 6], dust: [70, 56, 46], worn: [214, 168, 84], op: [20, 18, 30], grit: 16 }];
  // Parasol Reef's sheets (grow_reef.py): parasols, corals, vase sponges, shelf towers, clutter
  LOOK.p = LOOK.t = { dirt: [26, 24, 12], dust: [112, 122, 44], worn: [214, 184, 104], op: [45, 26, 18], grit: 18 };
  LOOK.c = LOOK.v = { dirt: [40, 20, 14], dust: [120, 116, 50], worn: [240, 200, 150], op: [42, 18, 20], grit: 14 };
  LOOK.s = LOOK.j = { dirt: [30, 24, 18], dust: [126, 116, 92], worn: [236, 226, 206], op: [40, 30, 24], grit: 16 };
  LOOK.b = { dirt: [26, 19, 12], dust: [118, 104, 76], worn: [226, 212, 182], op: [36, 26, 18], grit: 20 };
  LOOK.k = { dirt: [22, 20, 12], dust: [104, 116, 44], worn: [206, 186, 130], op: [45, 24, 16], grit: 18 };
  LOOK.w = LOOK.h = LOOK.o = LOOK.g = { dirt: [8, 34, 40], dust: [118, 116, 88], worn: [206, 240, 228], op: [34, 14, 26], grit: 8 };   // Glass Surf (grow_surf.py)
  LOOK.m = LOOK.y = LOOK.f = LOOK.q = { dirt: [104, 50, 28], dust: [206, 176, 150], worn: [250, 236, 222], op: [36, 14, 30], grit: 14 };   // Brine Stairs (grow_brine.py)
  LOOK.u = LOOK.d = LOOK.n = LOOK.r = LOOK.e = { dirt: [16, 8, 8], dust: [132, 58, 32], worn: [150, 148, 172], op: [30, 16, 22], grit: 10 };   // Lodestone Thicket (grow_lode.py)
  LOOK.a = LOOK.i = LOOK.l = LOOK.x = LOOK.z = { dirt: [22, 14, 12], dust: [104, 88, 80], worn: [150, 130, 118], op: [28, 24, 16], grit: 14 };   // Ember Columns (grow_ember.py)
  function finish() {
    var K = LOOK[SET], c = function (a) { return col(a[0], a[1], a[2]); };
    var first = app.open(new File(DIR + "rg" + SET + "_col.png")), W = first.width.value; first.close(SaveOptions.DONOTSAVECHANGES);
    doc = app.documents.add(W, W, 72, "rg" + SET, NewDocumentMode.RGB, DocumentFill.WHITE);
    place("col", "colour (Blender)");
    var ao = place("ao", "map shade"), ca = ao.duplicate(); ca.name = "hollow"; ca.invert(); ca.adjustLevels(70, 235, 1.1, 0, 255);
    var dirt = merge(ca, clouds("n1", 1.5), BlendMode.MULTIPLY, "map dirt"); dirt.adjustLevels(6, 150, 1.15, 0, 240);
    var tp = place("top", "top"), dust = merge(tp, clouds("n2", 1), BlendMode.MULTIPLY, "map dust"); dust.adjustLevels(25, 150, 1.1, 0, 235);
    var ed = place("edge", "edge"); ed.applyGaussianBlur(.8);
    var worn = merge(ed, clouds("n3", 1), BlendMode.MULTIPLY, "map worn"); worn.adjustLevels(25, 150, 1.1, 0, 255);
    var tone = clouds("tone drift", 40), maps = [ao, dirt, dust, worn], i;
    tone.blendMode = BlendMode.SOFTLIGHT; tone.opacity = 32;
    var grain = clouds("grit", 0); grain.applyAddNoise(12, NoiseDistribution.GAUSSIAN, true); grain.move(tone, ElementPlacement.PLACEBEFORE); grain.blendMode = BlendMode.OVERLAY; grain.opacity = K.grit;
    var sh = ao.duplicate(); sh.name = "shade in the hollows"; sh.adjustLevels(0, 220, 1.2, 0, 255); sh.move(grain, ElementPlacement.PLACEBEFORE); sh.blendMode = BlendMode.MULTIPLY; sh.opacity = 42;
    var T = [tint("dirt in the hollows", c(K.dirt), dirt, BlendMode.NORMAL, K.op[0]), tint("settled on top", c(K.dust), dust, BlendMode.NORMAL, K.op[1])];
    if (K.op[2]) T.push(tint("worn edges", c(K.worn), worn, BlendMode.SCREEN, K.op[2]));
    for (i = 0; i < T.length; i++) T[i].move(doc.artLayers[0], ElementPlacement.PLACEBEFORE);
    for (i = 0; i < maps.length; i++) maps[i].visible = false;
    out("out");
    doc.saveAs(new File(DIR + "rg" + SET + ".psd"), new PhotoshopSaveOptions(), false, Extension.LOWERCASE); done.push(SET + ": " + doc.layers.length + " layers, " + W + " px"); doc.close(SaveOptions.DONOTSAVECHANGES); doc = null;
  }
  try {
    for (var q = 0; q < RG_SETS.length; q++) { SET = RG_SETS[q]; finish(); }
    return "ok, " + done.join("; ");
  } catch (e) { if (doc) doc.close(SaveOptions.DONOTSAVECHANGES); return "FAILED region " + SET + " line " + e.line + ": " + e.message; }
  finally { app.preferences.rulerUnits = saved[0]; app.displayDialogs = saved[1]; app.foregroundColor = saved[2]; app.backgroundColor = saved[3]; }
})();
