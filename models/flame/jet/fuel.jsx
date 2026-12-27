// Photoshop finish of the burning fuel: DIR/fuel.png and pool.png (from fuel.py) -> *_f.png and layered .psd. Red = heat, green = wet shine, blue = thickness.
var U0 = app.preferences.rulerUnits, G0 = app.displayDialogs; app.displayDialogs = DialogModes.NO; app.preferences.rulerUnits = Units.PIXELS;
function chan(d, i) { d.activeChannels = [d.channels[i]]; }
function run(n) {
  var d = app.open(new File(DIR + '/' + n + '.png')); d.activeLayer.isBackgroundLayer = false; d.activeLayer.name = 'from Blender';
  d.activeLayer.duplicate().name = 'finish'; d.activeLayer = d.layers[0];
  chan(d, 0); d.activeLayer.adjustLevels(18, 238, 1.05, 0, 255); d.activeLayer.applyUnSharpMask(70, 2.2, 0); // heat: deeper cracks between the bright tongues
  chan(d, 1); d.activeLayer.adjustLevels(10, 225, .95, 0, 255); d.activeLayer.applyUnSharpMask(90, 1.2, 0); // shine: crisp highlights
  chan(d, 2); d.activeLayer.applyGaussianBlur(1.2);
  d.activeChannels = d.componentChannels;
  var p = new PhotoshopSaveOptions(); p.layers = true; d.saveAs(new File(DIR + '/' + n + '.psd'), p, true);
  var o = new PNGSaveOptions(); d.flatten(); d.saveAs(new File(DIR + '/' + n + '_f.png'), o, true, Extension.LOWERCASE); d.close(SaveOptions.DONOTSAVECHANGES);
}
var r = []; for (var i = 0, L = ['fuel', 'pool']; i < 2; i++) { try { run(L[i]); r.push(L[i] + ' ok'); } catch (e) { r.push(L[i] + ' ' + e + ' ' + e.line); } }
app.preferences.rulerUnits = U0; app.displayDialogs = G0; r.join(', ');
