// Shared helpers for the hit effect textures. Runs inside Photoshop (ExtendScript).
// Method: paint greyscale "map" layers with Photoshop filters, then use each map
// as the layer mask of a coloured layer. Maps stay hidden in the PSD for editing.
var S = 1024, C = 512, OUT = 256;
var DIR = "Z:/Claude_playground/foundry-siege-models/hit_fx/";
var doc = null;
var saved = { units: app.preferences.rulerUnits, dlg: app.displayDialogs, fg: app.foregroundColor, bg: app.backgroundColor };

function setup() {
  app.preferences.rulerUnits = Units.PIXELS;
  app.displayDialogs = DialogModes.NO;
}
function restore() {
  app.foregroundColor = saved.fg; app.backgroundColor = saved.bg;
  app.preferences.rulerUnits = saved.units; app.displayDialogs = saved.dlg;
}
var seedV = 1;
function seed(n) { seedV = n; }
function rnd() { seedV = (seedV * 16807) % 2147483647; return seedV / 2147483647; }
function rr(a, b) { return a + (b - a) * rnd(); }

function col(r, g, b) { var c = new SolidColor(); c.rgb.red = r; c.rgb.green = g; c.rgb.blue = b; return c; }
function grey(v) { return col(v, v, v); }
function bw() { app.foregroundColor = grey(0); app.backgroundColor = grey(255); }

function newDoc(name) {
  doc = app.documents.add(S, S, 72, name, NewDocumentMode.RGB, DocumentFill.TRANSPARENT);
  bw();
  return doc;
}
function fillAll(l, c) {
  doc.activeLayer = l; doc.selection.selectAll(); doc.selection.fill(c); doc.selection.deselect();
}
function mapBegin(name) {
  var g = doc.layerSets.add(); g.name = name;
  add(g, 0);
  return g;
}
function add(g, v, mode, opacity) {
  var l = g.artLayers.add();
  fillAll(l, grey(v));
  if (mode) l.blendMode = mode;
  if (opacity !== undefined) l.opacity = opacity;
  doc.activeLayer = l;
  return l;
}
function mapEnd(g) { var n = g.name; var l = g.merge(); l.name = n; doc.activeLayer = l; return l; }

function poly(l, pts, v, feather) {
  doc.activeLayer = l;
  doc.selection.select(pts, SelectionType.REPLACE, feather || 0, true);
  doc.selection.fill(grey(v)); doc.selection.deselect();
}
// irregular closed outline around cx,cy
function blob(cx, cy, r, rough, n, squash) {
  var p = [], i, a, k, ph = [rr(0, 6.28), rr(0, 6.28), rr(0, 6.28), rr(0, 6.28)];
  for (i = 0; i < n; i++) {
    a = i / n * Math.PI * 2;
    k = 1 + rough * (0.5 * Math.sin(2 * a + ph[0]) + 0.6 * Math.sin(3 * a + ph[1]) + 0.4 * Math.sin(5 * a + ph[2]) + 0.3 * Math.sin(9 * a + ph[3]));
    p.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k * (squash || 1)]);
  }
  return p;
}
// thin tapered ray from radius r0 to r1 at angle a, half width w, widest at fraction f
function ray(a, r0, r1, w, f) {
  var c = Math.cos(a), s = Math.sin(a), rm = r0 + (r1 - r0) * f;
  return [[C + c * r0, C + s * r0], [C + c * rm - s * w, C + s * rm + c * w], [C + c * r1, C + s * r1], [C + c * rm + s * w, C + s * rm - c * w]];
}
// multiply by a soft disc so the map is black before the canvas edge
function edgeGuard(g, r, blur) {
  var l = add(g, 0, BlendMode.MULTIPLY);
  poly(l, blob(C, C, r, 0, 64), 255);
  l.applyGaussianBlur(blur);
}
function loadRedAsSelection() {
  var d = new ActionDescriptor(), r1 = new ActionReference(), r2 = new ActionReference();
  r1.putProperty(charIDToTypeID("Chnl"), charIDToTypeID("fsel"));
  d.putReference(charIDToTypeID("null"), r1);
  r2.putEnumerated(charIDToTypeID("Chnl"), charIDToTypeID("Chnl"), charIDToTypeID("Rd  "));
  d.putReference(charIDToTypeID("T   "), r2);
  executeAction(charIDToTypeID("setd"), d, DialogModes.NO);
}
function maskFromSelection() {
  var d = new ActionDescriptor(), r = new ActionReference();
  d.putClass(charIDToTypeID("Nw  "), charIDToTypeID("Chnl"));
  r.putEnumerated(charIDToTypeID("Chnl"), charIDToTypeID("Chnl"), charIDToTypeID("Msk "));
  d.putReference(charIDToTypeID("At  "), r);
  d.putEnumerated(charIDToTypeID("Usng"), charIDToTypeID("UsrM"), charIDToTypeID("RvlS"));
  executeAction(charIDToTypeID("Mk  "), d, DialogModes.NO);
}
// use a map as the mask of layer l
function maskWith(l, map) {
  var i, vis = [];
  for (i = 0; i < doc.layers.length; i++) { vis.push(doc.layers[i].visible); }
  for (i = 0; i < doc.layers.length; i++) { doc.layers[i].visible = (doc.layers[i] == map); }
  doc.activeLayer = map;
  loadRedAsSelection();
  for (i = 0; i < doc.layers.length; i++) { doc.layers[i].visible = vis[i]; }
  map.visible = false; l.visible = true;
  doc.activeLayer = l;
  maskFromSelection();
  doc.selection.deselect();
}
function topLayer(name, c) {
  var l = doc.artLayers.add(); l.name = name;
  l.move(doc.layers[0], ElementPlacement.PLACEBEFORE);
  fillAll(l, c);
  return l;
}
function colourLayer(name, c, map) { var l = topLayer(name, c); maskWith(l, map); return l; }

function finish(name) {
  var o = new PhotoshopSaveOptions(); o.layers = true; o.embedColorProfile = true;
  doc.saveAs(new File(DIR + name + ".psd"), o, false, Extension.LOWERCASE);
  var d = doc.duplicate(name + "_flat", true);
  d.resizeImage(OUT, OUT, 72, ResampleMethod.BICUBIC);
  d.saveAs(new File(DIR + name + ".png"), new PNGSaveOptions(), true, Extension.LOWERCASE);
  d.close(SaveOptions.DONOTSAVECHANGES);
  doc.close(SaveOptions.DONOTSAVECHANGES);
}
function run(fn) {
  setup();
  try { fn(); return "ok"; }
  catch (e) {
    if (doc) { try { doc.close(SaveOptions.DONOTSAVECHANGES); } catch (x) {} }
    return "ERROR line " + e.line + ": " + e.message;
  }
  finally { restore(); }
}
