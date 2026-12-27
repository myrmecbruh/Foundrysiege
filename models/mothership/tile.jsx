// finishes the hull tile and the clouds. Tile: tx/mother_c.jpg = red: paint with wear, grime in the corners and streaks; green: windows; blue: shine. mother_n.jpg = slopes.
app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
function open_(n) { var d = app.open(new File(DIR + n)); if (d.layers[0].isBackgroundLayer) d.layers[0].isBackgroundLayer = false; return d; }
function put(d, n, mode, o) { var s = app.open(new File(DIR + n)); s.selection.selectAll(); s.selection.copy(); s.close(SaveOptions.DONOTSAVECHANGES); app.activeDocument = d; var l = d.paste(); l.blendMode = mode; l.opacity = o; return l; }
function jpg(d, n, q) { var o = new JPEGSaveOptions(); o.quality = q; d.saveAs(new File(DIR + n), o, true); }
function grey(v) { var c = new SolidColor(); c.rgb.red = c.rgb.green = c.rgb.blue = v; return c; }
function part(d, ch) { d.activeChannels = [d.channels[ch]]; }
// paint: the red of t_id, darkened by t_ao, with clouds of grime and fine scratches (all repeat: made on a tile of 256 x 256 noise offset by half)
var d = open_("t_id.png"), a = put(d, "t_ao.png", BlendMode.MULTIPLY, 85); a.name = "corners";
var g = d.artLayers.add(); g.name = "grime"; app.foregroundColor = grey(120); app.backgroundColor = grey(255); g.applyClouds(); g.applyAddNoise(9, NoiseDistribution.GAUSSIAN, true); g.blendMode = BlendMode.MULTIPLY; g.opacity = 55;
g.applyOffset(512, 512, OffsetUndefinedAreas.WRAPAROUND);
var s = d.artLayers.add(); s.name = "scratches"; d.selection.selectAll(); d.selection.fill(grey(0)); d.selection.deselect(); s.applyAddNoise(28, NoiseDistribution.GAUSSIAN, true); s.applyMotionBlur(0, 26); s.adjustLevels(14, 60, 1, 0, 255); s.blendMode = BlendMode.SCREEN; s.opacity = 10;
d.saveAs(new File(DIR + "mother_c.psd"), new PhotoshopSaveOptions(), true); d.flatten(); jpg(d, "mother_c.jpg", 10); d.close(SaveOptions.DONOTSAVECHANGES);
d = open_("t_n.png"); d.layers[0].applyGaussianBlur(0.4); d.flatten(); jpg(d, "mother_n.jpg", 10); d.close(SaveOptions.DONOTSAVECHANGES);
for (var i = 0; i < 3; i++) { d = open_("cloud" + i + ".png"); var l = d.layers[0]; l.adjustLevels(0, 235, 1.12, 10, 255); l.applyUnSharpMask(50, 2, 1); d.saveAs(new File(DIR + "fx_cloud" + i + ".psd"), new PhotoshopSaveOptions(), true); d.resizeImage(UnitValue(256, "px"), UnitValue(256, "px"), 72, ResampleMethod.BICUBIC); d.saveAs(new File(DIR + "fx_cloud" + i + ".png"), new PNGSaveOptions(), true); d.close(SaveOptions.DONOTSAVECHANGES); }
"done";
