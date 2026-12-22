// Photoshop finish: a tight and a wide soft glow under the crisp dial, then saved for the game. Only touches its own document.
(function(){var DIR='@DIR@',ru=app.preferences.rulerUnits,dd=app.displayDialogs,prev=app.documents.length?app.activeDocument:null;app.preferences.rulerUnits=Units.PIXELS;app.displayDialogs=DialogModes.NO;
 var d=app.open(new File(DIR+'/compass_raw.png'));try{
  if(d.mode!=DocumentMode.RGB)d.changeMode(ChangeMode.RGB);
  var base=d.activeLayer;
  function glow(r,op){var l=base.duplicate();d.activeLayer=l;l.applyGaussianBlur(r);l.blendMode=BlendMode.SCREEN;l.opacity=op}
  glow(4,70);glow(16,60);
  d.flatten();var j=new JPEGSaveOptions();j.quality=9;j.embedColorProfile=false;d.saveAs(new File(DIR+'/compass.jpg'),j,true)
 }finally{d.close(SaveOptions.DONOTSAVECHANGES);if(prev)app.activeDocument=prev;app.preferences.rulerUnits=ru;app.displayDialogs=dd}
 return 'ok'})();
