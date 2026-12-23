// Photoshop finish of the fullscreen map's pictures (v1.99). Replace @DIR@ with the folder of the raw renders, run with DoJavaScript. Leaves other documents alone.
(function(){var DIR='@DIR@',ru=app.preferences.rulerUnits,dd=app.displayDialogs,prev=app.documents.length?app.activeDocument:null;app.preferences.rulerUnits=Units.PIXELS;app.displayDialogs=DialogModes.NO;
 function done(d){d.close(SaveOptions.DONOTSAVECHANGES)}
 try{
  // fog: 8 bit, darker, cold; no blur, so the tile keeps its seamless edges
  var f=app.open(new File(DIR+'/fog_raw.png'));f.bitsPerChannel=BitsPerChannelType.EIGHT;f.activeLayer.adjustLevels(8,205,.9,3,150);f.activeLayer.adjustColorBalance([-6,0,6],[-8,0,10],[0,0,4],true);
  var j=new JPEGSaveOptions();j.quality=9;j.embedColorProfile=false;f.saveAs(new File(DIR+'/map_fog.jpg'),j,true);done(f);
  // marks: side by side (ship, fabricator, stalker, wraith, colossus, arrow), each with a soft dark halo so it reads on any ground
  var A=app.documents.add(1536,256,72,'map_marks',NewDocumentMode.RGB,DocumentFill.TRANSPARENT),N=['ship','fab','stalker','wraith','colossus','arrow'];
  for(var i=0;i<6;i++){var d=app.open(new File(DIR+'/'+N[i]+'_raw.png'));d.bitsPerChannel=BitsPerChannelType.EIGHT;var l=d.activeLayer;if(l.isBackgroundLayer)l.isBackgroundLayer=false;l.resize(86,86,AnchorPosition.MIDDLECENTER);
   l.adjustLevels(0,i>0&&i<5?215:235,i==0?1.25:1.1,0,255);l.applyUnSharpMask(80,1.2,2);var m=l.duplicate(A,ElementPlacement.PLACEATBEGINNING);done(d);app.activeDocument=A;m.name=N[i];var b=m.bounds;m.translate(i*256+128-(b[0].as('px')+b[2].as('px'))/2,128-(b[1].as('px')+b[3].as('px'))/2);
   for(var k=0;k<2;k++){var h=m.duplicate();h.name=N[i]+' halo';A.activeLayer=h;h.adjustLevels(0,255,1,0,8);h.applyGaussianBlur(k?7:2.5);h.move(m,ElementPlacement.PLACEAFTER)}
   A.activeLayer=m}
  var s=new PhotoshopSaveOptions();s.layers=true;A.saveAs(new File(DIR+'/map_marks.psd'),s,true);A.saveAs(new File(DIR+'/map_marks.png'),new PNGSaveOptions(),true);done(A);
 }finally{if(prev)app.activeDocument=prev;app.preferences.rulerUnits=ru;app.displayDialogs=dd}
 return 'ok'})();
