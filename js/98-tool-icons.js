// ---------- toolbar pictures (v2.48): rendered in Blender, finished in Photoshop (models/tool_icons). One sheet, 8 cells of 128 px a row. ----------
// The Build button keeps its own picture, that of the chosen module (tx/icons.webp, js/36-buildmenu.js).
const TBI=['rotate0','rotate1','rotate2','rotate3','flip','gun','belt','pipe','frame','blueprint','wall','split','junc','del','bmot'],TB_PX=128,tbImg=new Image();
function tbPic(b,img,cell,cols,mir){const v=b.querySelector('canvas');if(!img.naturalWidth)return;if(v.width!==TB_PX)v.width=v.height=TB_PX;const c=v.getContext('2d'),w=img.naturalWidth/cols;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,TB_PX,TB_PX);if(mir)c.setTransform(-1,0,0,1,TB_PX,0);c.imageSmoothingQuality='high';c.drawImage(img,cell%cols*w,(cell/cols|0)*w,w,w,0,0,TB_PX,TB_PX)}
const tbCell=(b,k,mir)=>tbPic(b,tbImg,TBI.indexOf(k),8,mir);
drawRot=function(){tbCell(rotB,'rotate'+rotOff)}; // the arrow in the middle: which way the next piece will face
drawFlip=function(){tbCell(flipB,'flip',flipOn)};
const tbBuild=()=>{if(bmImg.naturalWidth){modBtn._k=modK;tbPic(modBtn,bmImg,BM_ICON.indexOf(modK),BM_COLS)}};
{const st=setTool;setTool=function(t){const k=modBtn._k;st(t);if(modBtn._k!==k)tbBuild()}}
function tbAll(){drawRot();drawFlip();for(const k of['gun','belt','pipe','wall','split','junc','del','bmot'])tbCell(tbs[k],k);tbCell(frBtn,'frame');tbCell(bpBtn,'blueprint')}
tbImg.onload=tbAll;tbImg.src='tx/tools.webp';
if(bmImg.complete)tbBuild();bmImg.addEventListener('load',tbBuild);
