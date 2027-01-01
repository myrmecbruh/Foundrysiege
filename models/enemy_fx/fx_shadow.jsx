// Enemy ground shadows from the Blender renders sh_<kind>.png (shadows.py): black picture whose see-through mask is the shadow.
// Needs fx_lib.jsx in front of it and KIND, SH_DIR set (make_markers.ps1).
run(function () {
  var d = app.open(new File(SH_DIR + "sh_" + KIND + ".png")); d.changeMode(ChangeMode.RGB); d.selection.selectAll(); d.selection.copy(); d.close(SaveOptions.DONOTSAVECHANGES);
  doc = app.documents.add(512, 512, 72, "fx_shade_" + KIND, NewDocumentMode.RGB, DocumentFill.TRANSPARENT); bw();
  var g = mapBegin("map shadow"), l = add(g, 0); doc.activeLayer = l; var p = doc.paste(); p.name = "sky shade (Blender)"; p.invert();
  p.adjustLevels(16, { stalker: 115, wraith: 78, colossus: 225, fabricator: 235, drone: 82, rover: 235, imp: 235, salam: 235, journ: 235, pig: 235, wander: 235 }[KIND] || 235, 1.0, 0, 255); // small and flying ones throw a pale shade: stretch it, the game sets the strength p.applyGaussianBlur(3);
  // a darker heart right under the body, where hardly any sky gets in
  var h = p.duplicate(); h.name = "heart"; h.adjustLevels(90, 255, 0.8, 0, 255); h.applyGaussianBlur(9); h.blendMode = BlendMode.SCREEN; h.opacity = 55;
  // nothing may touch the border of the picture
  var b = add(g, 0, BlendMode.MULTIPLY); doc.activeLayer = b; doc.selection.select([[256, 14], [430, 82], [498, 256], [430, 430], [256, 498], [82, 430], [14, 256], [82, 82]], SelectionType.REPLACE, 0, true); doc.selection.fill(grey(255)); doc.selection.deselect(); b.applyGaussianBlur(24);
  var m = mapEnd(g); colourLayer("shadow", col(8, 6, 10), m);
  var o2 = new PhotoshopSaveOptions(); o2.layers = true; doc.saveAs(new File(DIR + "fx_shade_" + KIND + ".psd"), o2, false, Extension.LOWERCASE);
  var d2 = doc.duplicate("flat", true); d2.resizeImage(256, 256, 72, ResampleMethod.BICUBIC); d2.saveAs(new File(DIR + "fx_shade_" + KIND + ".png"), new PNGSaveOptions(), true, Extension.LOWERCASE); d2.close(SaveOptions.DONOTSAVECHANGES);
});
