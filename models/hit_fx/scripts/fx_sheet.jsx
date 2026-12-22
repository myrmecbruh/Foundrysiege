run(function () {
  var names = ["fx_spark", "fx_flash", "fx_dust", "fx_scorch", "fx_spore"], G = 24, i, src, l;
  var W = names.length * (OUT + G) + G, H = OUT + 2 * G;
  doc = app.documents.add(W, H, 72, "fx_sheet", NewDocumentMode.RGB, DocumentFill.TRANSPARENT);
  fillAll(doc.layers[0], grey(62));
  var sheet = doc;
  for (i = 0; i < names.length; i++) {
    src = app.open(new File(DIR + names[i] + ".png"));
    if (src.activeLayer.isBackgroundLayer) src.activeLayer.isBackgroundLayer = false;
    // measure where the visible pixels sit, so the copy lands in the same place in its cell
    var b = src.activeLayer.bounds;
    l = src.activeLayer.duplicate(sheet, ElementPlacement.PLACEATBEGINNING);
    src.close(SaveOptions.DONOTSAVECHANGES);
    app.activeDocument = sheet;
    l.name = names[i];
    l.translate(G + i * (OUT + G) + b[0].value - l.bounds[0].value, G + b[1].value - l.bounds[1].value);
    if (names[i] == "fx_spark" || names[i] == "fx_flash") l.blendMode = BlendMode.LINEARDODGE;
  }
  sheet.saveAs(new File(DIR + "fx_sheet.png"), new PNGSaveOptions(), true, Extension.LOWERCASE);
  sheet.close(SaveOptions.DONOTSAVECHANGES);
});
