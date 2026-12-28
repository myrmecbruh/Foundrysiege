// Finishes the app icons in Photoshop: background, glow, bloom, contrast. DIR is set by make_icon.ps1
var u=app.preferences.rulerUnits,dl=app.displayDialogs,log=[];app.preferences.rulerUnits=Units.PIXELS;app.displayDialogs=DialogModes.NO;
function C(a){var c=new SolidColor();c.rgb.red=a[0];c.rgb.green=a[1];c.rgb.blue=a[2];return c}
function fill(d,n,c){var l=d.artLayers.add();l.name=n;d.selection.selectAll();d.selection.fill(C(c));d.selection.deselect();return l}
function glow(d,n,c,cx,cy,r,f,op){var l=d.artLayers.add(),p=[],i;l.name=n;for(i=0;i<48;i++)p.push([cx+r*Math.cos(i*Math.PI/24),cy+r*Math.sin(i*Math.PI/24)]);d.selection.select(p,SelectionType.REPLACE,f,true);d.selection.fill(C(c));d.selection.deselect();if(op)l.opacity=op;return l}
// base colour, then glows [colour, x, y, radius, feather, opacity]; bloom strength
var K={E:['E.png',[24,18,30],[[[120,42,20],512,512,430,170,90],[[90,20,80],512,1000,260,150,60]],60],
 F:['F.png',[24,18,30],[[[120,42,20],512,512,430,170,90],[[90,20,80],512,1000,260,150,60]],60],
 A:['A.png',[24,18,30],[[[120,42,20],512,512,430,170,90],[[90,20,80],512,1000,260,150,60]],70],
 B:['B35.png',[30,12,28],[[[190,50,14],512,500,400,120,100],[[255,150,40],512,480,270,70,100],[[255,226,140],512,470,150,60,100]],55],
 C:['C.png',[20,20,38],[[[70,52,104],512,470,420,190,100],[[214,92,24],470,400,210,130,75],[[130,20,96],120,860,260,150,70]],85],
 D:['D25.png',[40,16,34],[[[176,54,26],512,640,430,150,100],[[250,150,60],512,560,240,110,90]],60]};
try{for(var k in K){if(typeof ONLY!='undefined'&&ONLY.indexOf(k)<0)continue;var q=K[k],d=app.documents.add(1024,1024,72,'icon_'+k,NewDocumentMode.RGB,DocumentFill.WHITE),i;
 fill(d,'base',q[1]);for(i=0;i<q[2].length;i++){var g=q[2][i];glow(d,'glow '+(i+1),g[0],g[1],g[2],g[3],g[4],g[5])}
 var s=app.open(new File(DIR+q[0]));s.activeLayer.duplicate(d,ElementPlacement.PLACEATBEGINNING);s.close(SaveOptions.DONOTSAVECHANGES);app.activeDocument=d;
 var m=d.activeLayer;m.name='render';var sh=m.duplicate();sh.name='shadow';sh.move(m,ElementPlacement.PLACEAFTER);d.activeLayer=sh;sh.adjustLevels(0,255,1,0,0);sh.applyGaussianBlur(22);sh.translate(0,16);sh.opacity=k=='B'?0:65;
 d.activeLayer=m;m.adjustLevels(6,238,1.12,0,255);m.applyUnSharpMask(70,1.6,2);
 var r=[[40,q[3]],[12,q[3]*.7]];for(i=0;i<2;i++){var b=m.duplicate();b.name='bloom '+(i+1);b.move(d.layers[0],ElementPlacement.PLACEBEFORE);d.activeLayer=b;b.adjustLevels(135,255,1,0,255);b.applyGaussianBlur(r[i][0]);b.blendMode=BlendMode.SCREEN;b.opacity=r[i][1]}
 var o=new PhotoshopSaveOptions();o.layers=true;d.saveAs(new File(DIR+'icon_'+k+'.psd'),o,false,Extension.LOWERCASE);d.flatten();d.saveAs(new File(DIR+'icon_'+k+'.png'),new PNGSaveOptions(),true,Extension.LOWERCASE);d.close(SaveOptions.DONOTSAVECHANGES);log.push(k+' ok')}
}catch(e){log.push('ERROR line '+e.line+': '+e.message)}
app.preferences.rulerUnits=u;app.displayDialogs=dl;log.join(', ')
