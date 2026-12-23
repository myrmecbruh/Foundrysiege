// Backpack picture of the liquid metal: Blender's render, with a dark rim so it reads on dark panels, crisper highlights and a faint magenta glow. DIR is set by make_lm.ps1.
app.displayDialogs = DialogModes.NO; var units = app.preferences.rulerUnits; app.preferences.rulerUnits = Units.PIXELS;
var c = charIDToTypeID, s = stringIDToTypeID;
var d = app.open(new File(DIR + '/lm_render.png')); var L = d.activeLayer; if (L.isBackgroundLayer) L.isBackgroundLayer = false; L.name = 'render';
L.adjustLevels(6, 215, 1.35, 0, 255); L.applyUnSharpMask(70, 2.2, 2);
// outer glow, magenta
var ref = new ActionReference(); ref.putProperty(c('Prpr'), c('Lefx')); ref.putEnumerated(c('Lyr '), c('Ordn'), c('Trgt'));
var g = new ActionDescriptor(); g.putBoolean(c('enab'), true); g.putEnumerated(c('Md  '), c('BlnM'), c('Nrml')); var col = new ActionDescriptor(); col.putDouble(c('Rd  '), 255); col.putDouble(c('Grn '), 64); col.putDouble(c('Bl  '), 176); g.putObject(c('Clr '), c('RGBC'), col);
g.putUnitDouble(c('Opct'), c('#Prc'), 55); g.putEnumerated(c('GlwT'), c('BETE'), c('SfBL')); g.putUnitDouble(c('Ckmt'), c('#Pxl'), 8); g.putUnitDouble(c('blur'), c('#Pxl'), 26); g.putUnitDouble(c('Nose'), c('#Prc'), 0);
var fx = new ActionDescriptor(); fx.putUnitDouble(c('Scl '), c('#Prc'), 100); fx.putObject(c('OrGl'), c('OrGl'), g); var a = new ActionDescriptor(); a.putReference(c('null'), ref); a.putObject(c('T   '), c('Lefx'), fx); executeAction(c('setd'), a, DialogModes.NO);
d.saveAs(new File(DIR + '/lm_icon.psd'), new PhotoshopSaveOptions(), true);
d.resizeImage(UnitValue(96, 'px'), UnitValue(96, 'px'), 72, ResampleMethod.BICUBICSHARPER);
var o = new PNGSaveOptions(); d.saveAs(new File(DIR + '/lm_icon.png'), o, true); d.close(SaveOptions.DONOTSAVECHANGES); app.preferences.rulerUnits = units; 'ok';
