// Finishes the hologram cursor in Photoshop: H.png, Hd.png (holo.py) get a dark halo, so it reads on bright ground, and a blue glow; cur32, cur64 (at rest) and curd32, curd64 (dragging). CDIR is set in front.
(function () {
  var ru = app.preferences.rulerUnits, dd = app.displayDialogs; app.preferences.rulerUnits = Units.PIXELS; app.displayDialogs = DialogModes.NO;
  function rgb(r, g, b) { var c = new SolidColor(); c.rgb.red = r; c.rgb.green = g; c.rgb.blue = b; return c; }
  function lay(src, name, c, grow, blur, op) { // the arrow's outline, filled, wider and soft
    var l = src.duplicate(); l.name = name; l.move(src, ElementPlacement.PLACEAFTER); d.activeLayer = l; l.transparentPixelsLocked = true; d.selection.selectAll(); d.selection.fill(c); d.selection.deselect(); l.transparentPixelsLocked = false;
    for (var i = 0; i < 3; i++) { var m = l.duplicate(); l = m.merge(); } // solid, the arrow itself is see-through
    l.applyGaussianBlur(blur); for (var j = 0; j < grow; j++) { var q = l.duplicate(); l = q.merge(); } l.opacity = op; l.name = name; return l; }
  var d, out = [];
  try {
    for (var n = 0; n < 2; n++) {
      d = app.open(new File(CDIR + ["H", "Hd"][n] + ".png")); if (d.activeLayer.isBackgroundLayer) d.activeLayer.isBackgroundLayer = false; var a = d.activeLayer; a.name = "hologram (Blender)";
      var g = lay(a, "blue glow", rgb(20, 150, 255), 0, 14, 55); lay(g, "dark halo", rgb(4, 12, 20), 2, 7, 80);
      var o = new PhotoshopSaveOptions(); o.layers = true; d.saveAs(new File(CDIR + ["cur", "curd"][n] + ".psd"), o, true, Extension.LOWERCASE);
      for (var k = 32; k <= 64; k *= 2) { var e = d.duplicate("c" + k, true); e.resizeImage(k, k, 72, ResampleMethod.BICUBICSHARPER); e.saveAs(new File(CDIR + ["cur", "curd"][n] + k + ".png"), new PNGSaveOptions(), true, Extension.LOWERCASE); out.push(k); e.close(SaveOptions.DONOTSAVECHANGES); app.activeDocument = d; }
      d.close(SaveOptions.DONOTSAVECHANGES); }
  } catch (x) { out.push("ERR " + x + " line " + x.line); try { d.close(SaveOptions.DONOTSAVECHANGES); } catch (y) { } }
  app.preferences.rulerUnits = ru; app.displayDialogs = dd; return out.join(" ");
})();
