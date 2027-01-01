// ---------- alien flora (GPU-instanced, grown in habitats) ----------
// Forty-eight kinds of ground plant from Blender (55-flora-data.js, 3 detail levels), with patterns from 56-flora-patterns.js. They live in eleven
// communities (HAB) placed by the land and by slow noise, so no spot has everything at once; at the borders two communities mix.
// Each cluster is mostly one kind. Each kind and detail level is one drawArraysInstanced-style draw call; wind, the player's push and glow run in the shader.
// Instances are placed chunk by chunk from cluster centres, off mineral and stone footprints (floraGrow()). Every few metres the player moves, those in range and not
// under a building, wreck or fabricator are sorted into draw buffers (floraCull()).
// Feet: every plant stands on a low root mound and turns see-through towards the soil with a ragged edge, so the real ground shows and there is no seam.
// mode: 0 tilts away, 1 retracts, 2 bounces, 3 glows up near you, 4 shivers, 5 closes up. amp = how strongly.
// c0/c1 = body root/tip, s0/s1 = skin root/tip (part 1), hc = heart (part 2), ac = accent, tx = [body, skin or heart pattern, repeats along v], fade = how high the soil climbs (model metres),
// den = plants per m2, gap = keep-clear radius of big plants (m at size 1).
const FC=(...a)=>a.map(x=>hx(x)),FLORA=[
 {k:'needle',den:10,r0:[.55,1],c:FC('#0d2733','#3c7288','#0d2733','#3c7288','#5fd8f0','#7fe4f5'),tx:['needle','needle',2],glow:'#7fe0ff',ga:.45,wind:.15,mode:0,spec:.9,fade:.07,soil:[38,40,48]},
 {k:'tube',den:4,gap:.08,r0:[.6,1.25],c:FC('#2c1420','#7a3b40','#2c1420','#7a3b40','#ff8a3c','#ff9a50'),tx:['tube','tube',1],glow:'#ff9448',ga:.55,wind:.05,mode:1,spec:.3,fade:.07,soil:[52,34,34]},
 {k:'coil',den:4.5,gap:.07,r0:[1,1.7],c:FC('#2a1d14','#4f7a66','#2a1d14','#4f7a66','#54e8b0','#62e8b6'),tx:['coil','coil',1],glow:'#54e8b0',ga:.35,wind:.25,mode:2,spec:.6,fade:.04,soil:[44,36,28]},
 {k:'ribbon',den:7,r0:[.55,.9],c:FC('#1c142c','#5b4a80','#1c142c','#5b4a80','#b79cff','#c4adff'),tx:['ribbon','ribbon',1],glow:'#b79cff',ga:.25,wind:.3,mode:0,spec:.35,fade:.07,soil:[30,26,38]},
 {k:'bulb',den:3.5,gap:.07,r0:[.65,1.2],c:FC('#1b2612','#5d7436','#1b2612','#5d7436','#cfff55','#d6ff6a'),tx:['bulb','bulb',1],glow:'#cdff58',ga:.8,wind:.35,mode:3,spec:.3,fade:.06,soil:[30,38,28]},
 {k:'coral',den:1.7,gap:.12,r0:[.65,1.3],c:FC('#2a2425','#75686a','#2a2425','#75686a','#ff6a30','#ff7a44'),tx:['coral','coral',1],glow:'#ff6e34',ga:.6,wind:.04,mode:4,spec:.15,fade:.07,soil:[50,47,44]},
 {k:'tent',den:1.5,gap:.13,r0:[.6,1.1],c:FC('#726951','#b2a98d','#69361d','#c08b53','#c08b53','#b2a98d'),tx:['bone','skin',1],glow:'#ffb060',ga:.05,wind:.08,mode:4,amp:.5,spec:.5,fade:.10,soil:[48,38,28]},
 {k:'scroll',den:1.5,gap:.13,r0:[.6,1.05],c:FC('#312a25','#463d35','#1b2a32','#586f74','#586f74','#9e9587'),back:FC('#3b1f16','#93664b'),lip:1,tx:['bone','scroll',1],glow:'#ffd0a0',ga:.05,wind:.05,mode:5,amp:.45,spec:.45,fade:.09,soil:[36,42,44]},
 {k:'harp',den:1.8,gap:.10,r0:[.65,1.15],c:FC('#1d1a1c','#4b4038','#7d978f','#dcebd8','#c9b48e','#c9b48e'),tx:['band','thread',1],glow:'#d9ffd8',ga:.12,wind:.10,mode:4,amp:1,spec:.7,fade:.08,threads:1,soil:[34,34,34]},
 {k:'hoops',den:1.5,gap:.12,r0:[.6,1.05],c:FC('#262231','#797197','#262231','#797197','#797197','#cac2ac'),tx:['bead','bead',1],glow:'#b0a0ff',ga:.05,wind:.03,mode:2,amp:.6,spec:.6,fade:.08,soil:[36,32,44]},
 {k:'plates',den:1.6,gap:.13,r0:[.6,1.1],c:FC('#263830','#597360','#31483d','#647e6b','#647e6b','#b1ab9a'),tx:['bone','plate',1],glow:'#a0ffc0',ga:0,wind:.03,mode:2,amp:.35,spec:.15,fade:.06,soil:[34,42,36]},
 {k:'bellows',den:1.9,gap:.11,r0:[.6,1.05],c:FC('#575463','#807d85','#1b1a33','#2f2e4c','#1a101e','#949195'),tx:['pleat','pleat',1],glow:'#ff9a4a',ga:.10,wind:.06,mode:2,amp:1,spec:.15,fade:.08,soil:[42,40,50]},
 {k:'cage',den:1.2,gap:.15,r0:[.6,1.1],c:FC('#4d4f53','#929189','#4d4f53','#929189','#123f3d','#3a9481'),tx:['porous','seed',1],glow:'#58e0c4',ga:.8,wind:.02,mode:3,amp:.3,spec:.4,fade:.07,soil:[42,44,46]},
 {k:'cells',den:1.7,gap:.14,r0:[.55,1.05],c:FC('#40292a','#84645b','#978b7d','#a79d8f','#76420d','#a19185'),tx:['salt','ember',1],glow:'#ffb040',ga:.35,wind:0,mode:3,amp:0,spec:.35,fade:.07,soil:[50,38,36]},
 {k:'updrip',den:2.6,gap:.10,r0:[.6,1.1],c:FC('#24100a','#b0601a','#24100a','#b0601a','#e39a2c','#ffd890'),tx:['resin','resin',1],glow:'#ffa030',ga:.45,wind:.18,mode:2,amp:.8,spec:1,fade:.035,soil:[42,28,20]},
 {k:'knot',den:1.6,gap:.12,r0:[.6,1.1],c:FC('#16212a','#4a7c70','#16212a','#4a7c70','#4a7c70','#93b59a'),tx:['scale','scale',.17],glow:'#60ffd0',ga:0,wind:.02,mode:4,amp:.4,spec:.55,fade:.06,soil:[30,38,38]},
 {k:'hand',den:1.7,gap:.13,r0:[.6,1.1],c:FC('#3b3438','#9d908a','#3b3438','#9d908a','#4a1810','#2a2024'),tx:['wrinkle','ember',1],glow:'#ff7a30',ga:.8,wind:.02,mode:5,amp:.55,spec:.2,fade:.07,soil:[42,32,32]},
 {k:'maze',den:1.4,gap:.16,r0:[.5,1.05],c:FC('#515a41','#8b916e','#515a41','#8b916e','#8b916e','#482b28'),valley:1,tx:['maze','maze',1],glow:'#d0ffa0',ga:0,wind:0,mode:2,amp:.25,spec:.12,fade:.05,soil:[40,42,30]},
 // the six regions' own (v2.21), four each, from dev/flora/region_geo.py; tide: turned the way the sea ran
 {k:'sprout',den:3.4,gap:.10,r0:[.55,1.25],c:FC('#5a4326','#a88650','#6b4a1c','#bf9440','#bf9440','#7f8a3c'),tx:['bone','ribbon',1],glow:'#ffe08a',ga:.04,wind:.12,mode:0,amp:.6,spec:.3,fade:.05,soil:[40,44,26]},
 {k:'finger',den:3.6,gap:.10,r0:[.55,1.15],c:FC('#5c1f1c','#d0604a','#5c1f1c','#d0604a','#d0604a','#f0a07c'),tx:['porous','porous',1],glow:'#ff9a78',ga:.05,wind:.08,mode:4,amp:.6,spec:.2,fade:.06,soil:[46,34,28]},
 {k:'fan',den:3,gap:.11,r0:[.6,1.2],c:FC('#2f1638','#8a4a86','#3b1c46','#a35f9a','#a35f9a','#d29bc8'),tx:['band','ribbon',1],glow:'#e0a0ff',ga:.05,wind:.22,mode:0,amp:.7,spec:.25,fade:.06,soil:[38,30,38]},
 {k:'polyp',den:3.4,gap:.12,r0:[.6,1.2],c:FC('#33402c','#7a9470','#4b6650','#a9c79a','#c3d8a2','#dcebbe'),tx:['skin','seed',1],glow:'#c8ffb0',ga:.12,wind:0,mode:2,amp:.5,spec:.7,fade:.014,soil:[38,46,32]},
 {k:'ribs',den:1.5,gap:.17,r0:[.55,1.25],c:FC('#6b5640','#dcc8a8','#6b5640','#dcc8a8','#dcc8a8','#efe2c8'),tx:['bone','bone',1],glow:'#ffe0b0',ga:0,wind:0,mode:4,amp:.3,spec:.25,fade:.06,soil:[50,42,32]},
 {k:'tooth',den:3.6,gap:.10,r0:[.5,1.15],c:FC('#4d3a28','#d3bf9c','#4d3a28','#d3bf9c','#d3bf9c','#8a6a48'),tx:['band','bone',1],glow:'#ffe0b0',ga:0,wind:.02,mode:4,amp:.5,spec:.5,fade:.06,soil:[48,38,28]},
 {k:'cup',den:3,gap:.12,r0:[.55,1.15],c:FC('#5a4038','#b89684','#6a4a46','#cfae9c','#cfae9c','#ecd9c6'),tx:['plate','plate',1],glow:'#ffd8c0',ga:0,wind:0,mode:5,amp:.35,spec:.45,fade:.018,soil:[48,38,34]},
 {k:'marrow',den:4,gap:.08,r0:[.6,1.15],c:FC('#2a0f0c','#8c4030','#2a0f0c','#8c4030','#b8946a','#9c5038'),tx:['wrinkle','seed',1],glow:'#ffc890',ga:.10,wind:.32,mode:0,amp:.9,spec:.35,fade:.06,soil:[46,32,26]},
 {k:'tide',den:7,r0:[.55,1.15],c:FC('#0a3338','#4a9d96','#0a3338','#4a9d96','#4a9d96','#8fdccf'),tide:.09,tx:['resin','resin',1],glow:'#90ffe8',ga:.14,wind:.10,mode:0,amp:.6,spec:1,fade:.05,soil:[48,42,32]},
 {k:'drop',den:3.8,gap:.08,r0:[.55,1.15],c:FC('#0b3338','#3d8882','#0b3338','#3d8882','#4aa39a','#8fdccf'),tide:.12,tx:['resin','resin',1],glow:'#a0fff0',ga:.05,wind:.12,mode:4,amp:.6,spec:1,fade:.05,soil:[46,42,34]},
 {k:'foam',den:3,gap:.12,r0:[.5,1.1],c:FC('#4d6a62','#a9c8ba','#3f6a66','#bcd8ca','#bcd8ca','#e4f4ea'),tx:['bone','resin',1],glow:'#d0fff0',ga:.03,wind:0,mode:4,amp:.25,spec:.9,fade:.012,soil:[50,46,38]},
 {k:'crest',den:2,gap:.15,r0:[.6,1.3],c:FC('#3a3022','#5c4c36','#08343c','#4aa3a0','#4aa3a0','#c4efe4'),tide:.05,tx:['bone','resin',1],glow:'#a0fff0',ga:.05,wind:0,mode:4,amp:.2,spec:1,fade:.03,soil:[50,42,32]},
 {k:'rose',den:3.4,gap:.12,r0:[.5,1.15],c:FC('#8a5f50','#dcc6b8','#a8705e','#f0e2d6','#f0e2d6','#e09c86'),tx:['salt','salt',1],glow:'#ffe0d0',ga:0,wind:0,mode:5,amp:.35,spec:.6,fade:.022,soil:[92,68,56]},
 {k:'cube',den:3,gap:.13,r0:[.5,1.15],c:FC('#8a5f50','#e2d2c6','#b08474','#f2e8de','#d8765a','#f0b8a0'),tx:['salt','salt',1],glow:'#ffd0c0',ga:0,wind:0,mode:4,amp:.15,spec:.7,fade:.014,soil:[96,72,60]},
 {k:'brine',den:3.6,gap:.09,r0:[.55,1.15],c:FC('#7c3024','#e08a6e','#7c3024','#e08a6e','#e08a6e','#f6c4ac'),tx:['skin','skin',1],glow:'#ff9a80',ga:.08,wind:.12,mode:2,amp:.6,spec:.9,fade:.05,soil:[92,56,46]},
 {k:'hair',den:4.5,gap:.08,r0:[.55,1.1],c:FC('#9a7466','#f2e8e0','#9a7466','#f2e8e0','#f2e8e0','#ffffff'),tx:['thread','thread',1],glow:'#fff0e8',ga:.04,wind:.42,mode:0,amp:1,spec:.35,fade:.05,soil:[94,72,60]},
 {k:'filing',den:3.8,gap:.11,r0:[.55,1.15],c:FC('#15131a','#5a5668','#15131a','#5a5668','#5a5668','#7a4a34'),tx:['needle','needle',1],glow:'#b0a8ff',ga:0,wind:.03,mode:4,amp:1,spec:1,fade:.022,soil:[48,22,16]},
 {k:'spiky',den:2.8,gap:.13,r0:[.55,1.2],c:FC('#0d0c12','#3c3948','#0d0c12','#3c3948','#3c3948','#6c6880'),tx:['needle','needle',1],glow:'#a8a0ff',ga:.03,wind:0,mode:2,amp:.8,spec:1,fade:.018,soil:[44,20,15]},
 {k:'hover',den:2.8,gap:.12,r0:[.6,1.15],c:FC('#0f0d14','#2c2834','#131118','#2e2a38','#2e2a38','#3c3848'),tx:['needle','needle',1],glow:'#a090ff',ga:.02,wind:.05,mode:2,amp:1,spec:.45,fade:.05,soil:[46,21,15]},
 {k:'fern',den:3.6,gap:.10,r0:[.55,1.15],c:FC('#2c0f08','#8a3a1a','#4a180b','#b85a28','#b85a28','#d88a4a'),tx:['wrinkle','wrinkle',1],glow:'#ff9050',ga:.03,wind:.22,mode:5,amp:.6,spec:.15,fade:.06,soil:[52,24,16]},
 {k:'plume',den:4,gap:.09,r0:[.55,1.2],c:FC('#151212','#3c3432','#2a2523','#80746c','#80746c','#a3978c'),tx:['bone','bone',1],glow:'#ffb080',ga:.02,wind:.40,mode:0,amp:.9,spec:.08,fade:.06,soil:[24,20,20]},
 {k:'hexa',den:2.6,gap:.15,r0:[.55,1.2],c:FC('#141110','#443a36','#141110','#443a36','#ffb040','#5a4c46'),tx:['bone','ember',1],glow:'#ff9a30',ga:.9,wind:0,mode:3,amp:0,spec:.3,fade:.010,soil:[24,18,16]},
 {k:'pod',den:3,gap:.12,r0:[.55,1.15],c:FC('#120d0c','#3a2a24','#140f0e','#46322a','#ffb648','#6e4a36'),tx:['wrinkle','wrinkle',1],glow:'#ff9c34',ga:1,wind:.06,mode:3,amp:.4,spec:.25,fade:.022,soil:[26,18,15]},
 {k:'char',den:3.2,gap:.12,r0:[.55,1.2],c:FC('#0c0a0b','#2c2626','#121011','#453c3b','#453c3b','#8a7a72'),tx:['wrinkle','scroll',1],glow:'#ff8040',ga:.03,wind:.10,mode:4,amp:.7,spec:.4,fade:.025,soil:[20,17,17]},
 // on the shores (v2.53), one kind a liquid, from dev/flora/shore_geo.py; shore: which liquid (WLQ), turned towards it, placed at the end of floraGrow()
 {k:'reed',shore:1,den:1.5,gap:.11,r0:[.65,1.2],c:FC('#3a3a1c','#a88f45','#8a5a2a','#d9a24c','#d9a24c','#7f8a3c'),tx:['band','ribbon',1],glow:'#ffd890',ga:.06,wind:.14,mode:0,amp:.7,spec:.35,fade:.05,soil:[40,44,26]},
 {k:'lash',shore:2,den:1.3,gap:.15,r0:[.6,1.2],c:FC('#2a1210','#6e3a30','#a08874','#e2d2ba','#e2d2ba','#b8806a'),tx:['wrinkle','skin',1],glow:'#ffe0c8',ga:0,wind:.16,mode:5,amp:.5,spec:.55,fade:.03,soil:[48,38,32]},
 {k:'spray',shore:3,den:1.4,gap:.14,r0:[.55,1.2],c:FC('#0b3338','#4a9d96','#0a3a42','#4aa8a4','#7fd0c6','#a8e6da'),tx:['resin','resin',1],glow:'#a0fff0',ga:.10,wind:0,mode:4,amp:.4,spec:1,fade:.03,soil:[48,42,32]},
 {k:'shelf',shore:4,den:1.3,gap:.15,r0:[.55,1.25],c:FC('#7c4a3c','#c99684','#a8705e','#f0e2d6','#f0e2d6','#e09c86'),tx:['salt','salt',1],glow:'#ffe0d0',ga:0,wind:0,mode:4,amp:.15,spec:.6,fade:.03,soil:[92,68,56]},
 {k:'bristle',shore:5,den:1.6,gap:.13,r0:[.55,1.25],c:FC('#0d0c12','#3c3948','#0f0d14','#4a4658','#2e2a38','#6c6880'),tx:['needle','needle',1],glow:'#a8a0ff',ga:.03,wind:.05,mode:4,amp:1,spec:1,fade:.03,soil:[44,20,15]},
 {k:'wick',shore:6,den:1.4,gap:.13,r0:[.6,1.25],c:FC('#0c0a0a','#35261f','#140f0e','#4a352c','#ffa838','#6e4a36'),tx:['wrinkle','wrinkle',1],glow:'#ff9430',ga:1,wind:.05,mode:3,amp:.4,spec:.25,fade:.04,soil:[24,17,14]}];
const FK={},FSHORE=[];FLORA.forEach((f,i)=>{FK[f.k]=i;if(f.shore)FSHORE[f.shore]=i;f.glowC=hx(f.glow);f.amp=f.amp??1});
// ---- habitats: which kinds grow together, and where. Numbers are shares; the first two dominate, the last ones are rare finds ----
const HAB=[ // (the shore plants belong to none)
 {n:'Glass meadow',sp:{needle:40,ribbon:30,harp:17,tent:10,knot:3}},     // open ash ground
 {n:'Warm vents',sp:{tube:40,hand:26,updrip:26,hoops:8}},                // open ground
 {n:'Lantern hollow',sp:{bulb:38,maze:30,scroll:17,hoops:15}},           // open ground
 {n:'Rock garden',sp:{coral:36,plates:33,knot:21,tent:10}},              // round the grey stone
 {n:'Salt field',sp:{coil:36,cells:30,bellows:22,cage:12}},              // round ore
 // the six regions (01-regions.js), one community each on open ground, of kinds that grow nowhere else
 {n:'Reef floor',sp:{sprout:30,finger:28,polyp:22,fan:20}},{n:'Bone yard',sp:{tooth:32,marrow:28,cup:26,ribs:14}},{n:'Glass sand',sp:{tide:36,crest:24,foam:20,drop:20}},
 {n:'Brine edge',sp:{hair:28,rose:26,brine:24,cube:22}},{n:'Iron scrub',sp:{filing:30,fern:28,spiky:22,hover:20}},{n:'Ember cracks',sp:{plume:30,char:28,hexa:22,pod:20}}];
for(const h of HAB){h.l=Object.entries(h.sp).map(([k,w])=>[FK[k],w]);h.t=h.l.reduce((a,q)=>a+q[1],0)}
const habPick=(h,r)=>{let q=r*HAB[h].t;for(const[i,w]of HAB[h].l)if((q-=w)<0)return i;return HAB[h].l[0][0]};
let habO=[0,0],habKey='';
function habInit(){habKey=mapSeed;const s=Math.abs(mapSeed|0);habO=[s%977+.5,(s>>9)%983+.5]}
// the community at a spot; j (0-1, one roll per cluster) blurs the borders so neighbours overlap over a few metres
function habAt(x,z,j){if(habKey!==mapSeed)habInit();const w=(vnoise(x+habO[0],z+habO[1],11)-.5)*7+(j-.5)*5,tx=Math.floor(x/S),tz=Math.floor(z/S),cx=Math.floor((tx-10)/CS),cz=Math.floor((tz-10)/CS);
 if(RG.on){const g=rgW(tx,tz);let q=j;for(let n=1;n<=RG_N;n++)if((q-=g[n])<0)return 4+n} // out in a region its own kinds grow everywhere, also round stone and ore
 let o=99;for(let v=cz;v*CS<=tz+10;v++)for(let u=cx;u*CS<=tx+10;u++){const c=chunks.get(chK(u,v));if(c)for(const n of c.nodes)o=Math.min(o,Math.hypot((n[0]+.5)*S-x,(n[1]+.5)*S-z))}if(o+w<13)return 4;
 const R=Math.min(5,Math.ceil((5-w)/S));for(let v=-R;v<=R;v++)for(let u=-R;u<=R;u++)if(Math.hypot(u,v)*S+w<5&&rock.get((tz+v)*W+tx+u))return 3; // stone close by
 const a=vnoise(x+habO[0]+300,z+habO[1],62)+(vnoise(x+habO[0],z+habO[1]+90,17)-.5)*.22+(j-.5)*.05,b=vnoise(x+habO[0],z+habO[1]+700,70)+(vnoise(x+habO[0]+50,z+habO[1],17)-.5)*.22+(j-.5)*.05;return a>.56?0:b>.5?1:2}
// c.cl: the clusters of a chunk, c.fl: its plants, one array per kind [x, z, roll, size, ...]. floraAll and floraCl hold only what is near you
let grassP=null,grassU={},grassDirty=true,floraAll=null,floraCl=null,floraAt=[1e9,1e9],floraN=0;
const FLOD=[13*LODK,27*LODK]; // metres where the lighter models take over
// ---- cluster centres: fixed per map + density; each cluster is mostly one kind ----
// They too are worked out a few at a time where there is time (floraClReady, asked by groundTick), and in one go for whoever can't wait
const floraKey=()=>VIS.clut+':'+GRS.clusters+':'+GRS.csize;
function floraClusters(c){const key=floraKey();if(c.cl&&c.ck===key)return c.cl;return rgRun(floraClG(c,key))}
function floraClG(c,key){if(!c.cg||c.cgk!==key){c.cgk=key;c.cg=floraClDo(c,key)}return c.cg}
// are the clusters in and round a chunk there? If not, works on them until t (ms)
function floraClReady(ch,t){const key=floraKey();let ok=true;chAround(ch,q=>{if(!ok||q.cl&&q.ck===key)return;const g=floraClG(q,key);do{if(performance.now()>t){ok=false;return}}while(!g.next().done)});return ok}
function*floraClDo(c,key){
 const r=chRand(c.cx,c.cy,3),n=Math.round(CM*CM/10000*GRS.clusters*Math.min(VIS.clut,3)),cl=[];
 for(let k=0;k<n;k++){if(k%4===3)yield;const x=(c.cx+r())*CM,z=(c.cy+r())*CM,j=r(),h=habAt(x,z,j),
  // kinds also gather: a slow noise per community steers the choice, so neighbours are often the same kind
  q0=Math.abs(((vnoise(x+h*131+habO[1],z+habO[0],13)-.5)*1.7+.5)*.78+r()*.22),q=Math.min(.9999,q0>1?2-q0:q0),ty=habPick(h,q),rad=GRS.csize*(.45+r()*.9);if(rgPool(x/S,z/S))continue;cl.push({x,z,ty,rad,h})}
 c.ck=key;c.cg=null;return c.cl=cl}
// soil stain under each cluster: soft radial gradient on a chunk's colour picture (06-ground2d.js), K pixels a tile
function floraStain(g,cl,K,ch){const ga=hx(GRS.colA),gb=hx(GRS.colB);for(const c of cl){if(!chNear(ch,c.x/S,c.z/S,c.rad*1.5/S))continue;const so=FLORA[c.ty].soil,m=mod(c.x*7.3+c.z,1),col=[0,1,2].map(k=>Math.round(so[k]*.5+(ga[k]*(1-m)+gb[k]*m)*255*.5)),
  px=c.x/S*K,py=c.z/S*K,R=c.rad*1.5/S*K,gr=g.createRadialGradient(px,py,0,px,py,R);gr.addColorStop(0,`rgba(${col},.8)`);gr.addColorStop(.6,`rgba(${col},.45)`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.fillRect(px-R,py-R,2*R,2*R)}}
// ---- the plants of one chunk. A generator, so the work can be spread over frames; buildings and wrecks are left out later, in floraCull() ----
const GE=.68; // metres kept clear round stones and crystals
function*floraGrow(ch){const cl=floraClusters(ch),per=FLORA.map(()=>[]),big=new Map(),foot=[]; // big: 1 m grid of the large plants placed so far, so they don't grow through each other
 chAround(ch,q=>{for(const n of q.nodes){const o=ore.get(n[1]*W+n[0]);if(!o||!chNear(ch,n[0],n[1],8))continue;const i=nI(n),x=(n[0]+.5)*S,z=(n[1]+.5)*S; // where the crystals stand (same placement as render)
  for(let j=0;j<3;j++){const sc=(j?1.7:3.4)*(.85+hash(i*37+j)*.3),a=j/3*6.28+hash(i+j)*2,rr=j?1.6+hash(i*41+j)*.6:0,M_=MESH['m_'+o.t+((i+j)%3)];foot.push([x+Math.cos(a)*rr,z+Math.sin(a)*rr,(M_&&M_.fr||.45)*sc+GE])}}
  if(!q.home)for(const m of rgMarks(q.cx,q.cy))for(const f of m.feet)foot.push([f[0],f[1],f[2]+GE])});
 // each plant gets its own random stream (map seed, chunk, cluster, plant), so a plant skipped near a crystal doesn't shift every plant after it
 let sd=1,hit=0,X=0,Z=0;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,sz=GRS.size,s0=Math.floor(chRand(ch.cx,ch.cy,4)()*4294967296)|0,stone=q=>{const M_=MESH['rock'+q[5]],R=(M_&&M_.fr||.45)*q[2]*.95+GE;if((q[0]-X)**2+(q[1]-Z)**2<R*R)hit=1};
 // is something in the way of a plant that keeps R metres clear? If not, its place is taken from now on
 const taken=(x,z,R)=>{hit=0;X=x;Z=z;if(R){const gx=Math.floor(x),gz=Math.floor(z);for(let v=-1;v<=1&&!hit;v++)for(let u=-1;u<=1&&!hit;u++){const l=big.get((gz+v)*W+gx+u);if(l)for(let k=0;k<l.length;k+=3)if((l[k]-x)**2+(l[k+1]-z)**2<(l[k+2]+R)**2){hit=1;break}}
   if(hit)return 1;const key=gz*W+gx,l=big.get(key);if(l)l.push(x,z,R);else big.set(key,[x,z,R])}
  for(const o of foot)if((o[0]-x)**2+(o[1]-z)**2<o[2]*o[2])return 1;rocksBy(x,z,3.6,stone);return hit};
 for(let ci=0;ci<cl.length;ci++){if(ci%4===3)yield;const c=cl[ci],n=Math.round(FLORA[c.ty].den*PI*c.rad*c.rad*GRS.dens/100);
  for(let j=0;j<n;j++){sd=(Math.imul(s0^Math.imul(ci+1,0x9E3779B1)^Math.imul(j+1,0x85EBCA77),0x27D4EB2F)>>>0)%2147483646+1;r();let t2=c.ty;if(r()<.10){t2=habPick(c.h,r());if(r()<.6*Math.min(1,FLORA[c.ty].den/FLORA[t2].den/3+.3))continue}const f=FLORA[t2];
   const g=Math.sqrt(-2*Math.log(r()+1e-6))*c.rad*.55,b=r()*2*PI,x=c.x+Math.cos(b)*g,z=c.z+Math.sin(b)*g,ro=r(),q=r(),edge=Math.exp(-g*g/(c.rad*c.rad)),sc=(f.r0[0]+(f.r0[1]-f.r0[0])*q)*(.6+.4*edge)*sz;
   if(rgPool(x/S,z/S))continue;if(taken(x,z,f.gap?f.gap*sc:0))continue;
   per[t2].push(x,z,f.tide?mod((ro-.5)*2*f.tide-rgTide(x,z)/(2*PI),1):ro,sc)}}
 // the shores: thick stands and bare stretches by slow noise, from 3 m up the bank to just into the shallows. L.e = metres inside the shore (01-water.js)
 const L=ch.home||!GRS.clusters?null:rgLand(ch.cx,ch.cy);if(L&&L.wet){const E=L.e,n1=CM+1;for(let j=0;j<CM;j++){if(j%12===11)yield;for(let i=0;i<CM;i++){const a=j*n1+i,e=E[a];if(e<-3||e>1.1)continue;
   const x0=ch.cx*CM+i,z0=ch.cy*CM+j,stand=plS(.44,.62,vnoise(x0+habO[1],z0+habO[0],8));if(!stand)continue;const t=FSHORE[rgLiqR(x0/S,z0/S)],f=FLORA[t];if(!f)continue;
   for(let q=0;q<2;q++){sd=(Math.imul(s0^Math.imul(a+1,0x9E3779B1)^(q+7),0x27D4EB2F)>>>0)%2147483646+1;r();const rim=1-Math.abs(e+.5)/2.7;if(r()>f.den*.9*stand*rim*rim*GRS.dens/70)continue;
    const x=x0+r(),z=z0+r(),sc=(f.r0[0]+(f.r0[1]-f.r0[0])*r())*(.7+.3*rim)*sz,gx=E[a+1]-E[a],gz=E[a+n1]-E[a];if(taken(x,z,f.gap*sc))continue;
    per[t].push(x,z,mod(-Math.atan2(gz,gx)/(2*PI)+(r()-.5)*.16,1),sc)}}}}
 return per.map(a=>new Float32Array(a))}
// grows the chunks in reach, a few milliseconds a frame (all at once on a new map), and keeps the old plants until the new ones are ready
function floraTick(){const reach=GRS.dist+34,key=[VIS.clut,GRS.clusters,GRS.csize,GRS.dens,GRS.size].join(),L=[];
 for(let v=Math.floor((P.z-reach)/CM);v*CM<P.z+reach;v++)for(let u=Math.floor((P.x-reach)/CM);u*CM<P.x+reach;u++){const c=chunks.get(chK(u,v));if(!c)continue;const k=key+'|'+(c.sig=c.sig||chSig(c));
  if(c.fk===k&&!grassDirty)continue;if(c.fj!==k||grassDirty){c.fj=k;c.fg=floraGrow(c)}L.push([c,k,Math.max(u*CM-P.x,P.x-(u+1)*CM,v*CM-P.z,P.z-(v+1)*CM)])}
 grassDirty=false;if(!L.length)return;L.sort((a,b)=>a[2]-b[2]);const t0=performance.now();
 for(const[c,k,d]of L){const now=!c.fl&&d<GRS.dist*.6;for(;;){if(!now&&performance.now()-t0>3)return;const s=c.fg.next();if(s.done){c.fl=s.value;c.fk=k;c.fg=null;floraAt=[1e9,1e9];break}}}}
function initGrass(){FLP.make();const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec2 aH;layout(location=2)in vec4 aN;layout(location=3)in vec4 iO;layout(location=4)in vec2 aU;
uniform mat4 uVP;${LIFT_GLSL}uniform float uT,uWind,uMode,uAmp,uDist,uGust;uniform vec2 uWDir;uniform vec3 uWk,uCam;uniform vec3 uTx;out vec3 vN,vW;out vec4 vH;out vec3 vU;flat out float vL2;
void main(){float rot=iO.z*6.2832,sc=iO.w,aH1=aH.x*1.275,part=aH.y*2.55;vec3 base=vec3(iO.x,0.,iO.y),P=aP*.6;float dc=length(base.xz-uCam.xz);sc*=smoothstep(uDist,uDist*.8,dc);
 mat2 R=mat2(cos(rot),-sin(rot),sin(rot),cos(rot));vec3 p=P*sc;p.xz=R*p.xz;vec3 n=aN.xyz;n.xz=R*n.xz;
 float h=clamp(aH1,0.,1.),dw=length(base.xz-uWk.xz),near=1.-smoothstep(.3,2.2,dw);
 float g=sin(uT*1.3*max(uGust,.2)/3.+dot(base.xz,vec2(.45,.3)))*.5+.5;g=g*.7+.3*sin(uT*3.7+base.x*1.5);
 vec2 bend=uWDir*g*uWind*h*h;vec2 away=normalize(base.xz-uWk.xz+1e-4);float nk=near*uAmp;
 if(uMode==2.)p.y*=1.+.25*sin(uT*6.+iO.z*40.)*nk+.05*uAmp*sin(uT*2.+base.x*2.);
 if(uMode==0.)bend+=away*nk*h*h*.9*min(p.y,.6)*1.6;
 if(uMode==3.)bend+=away*nk*h*h*.35;
 if(uMode==1.)p*=mix(1.,.08,nk);
 if(uMode==4.)bend+=vec2(sin(uT*40.+iO.z*90.),cos(uT*37.))*.01*nk*h;
 if(uMode==5.)p.xz*=1.-nk*smoothstep(.15,.9,h)*(.9+.1*sin(uT*5.+iO.z*30.));
 p.xz+=bend*p.y*3./max(sc,.3);p.y*=1.-.15*dot(bend,bend);
 vec3 w=base+p;w.y+=gH(base.xz);vW=w;vN=n;vH=vec4(aH1,iO.z,near,P.y);vU=vec3(aU.x,aU.y*uTx.z,part);vL2=part>.5?uTx.y:uTx.x;gl_Position=uVP*vec4(w,1.);}`;
 const FS=`#version 300 es
precision highp float;precision highp sampler2DArray;in vec3 vN,vW;in vec4 vH;in vec3 vU;flat in float vL2;out vec4 o;uniform sampler2DArray uPat;
uniform vec3 uC[6],uBk[2],uGlow,uL,uLC,uAmb,uFog,uCam;uniform float uGA,uSpec,uMode,uT,uNight,uFD,uBright,uFade,uThr,uBack,uVal,uBump;
${DL_GLSL}${GC_GLSL}void main(){vec4 t=texture(uPat,vec3(vU.xy,vL2));float skin=smoothstep(.35,.65,vU.z)*(1.-smoothstep(1.35,1.65,vU.z)),heart=smoothstep(1.1,1.5,vU.z),y=vH.w,h=clamp(vH.x,0.,1.),lit=vH.x;
 /* foot: see-through towards the soil, along a ragged line that follows the ground, not the plant */
 float nz=texture(uPat,vec3(vW.xz*.9+vW.y*.7,1.)).r*.5+texture(uPat,vec3(vW.zx*2.3,4.)).r*.5;float fd=mix(uFade,.012,uThr*skin);
 float al=smoothstep(fd*.10,fd*1.05,y+(nz-.5)*fd*.8);if(al<.03)discard;
 vec3 V=normalize(uCam-vW),n=normalize(vN),dx=dFdx(vW),dy=dFdy(vW);bool bk=!gl_FrontFacing;if(dot(n,V)<0.)n=-n;
 /* relief from the pattern, without tangents */
 float hx_=dFdx(t.r),hy_=dFdy(t.r),dist=length(uCam-vW);vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 gr=sign(det)*(hx_*r1+hy_*r2);n=normalize(abs(det)*n-gr*uBump*.014*(1.-smoothstep(8.,20.,dist)));
 float k=smoothstep(0.,1.,h);vec3 a=mix(uC[0],uC[1],k),s=mix(uC[2],uC[3],k);if(uBack>.5&&bk)s=mix(uBk[0],uBk[1],k);if(uBack>.5)s=mix(s,uC[5],smoothstep(.86,1.,h));
 vec3 col=mix(a,s,skin);if(uVal>.5)col=mix(uC[5],col,t.g);else col=mix(col*(.25+.75*t.g),uC[5],t.b*.85*(1.-heart));col=mix(col,uC[4]*(.5+.7*t.g),heart);col*=.85+.3*fract(vH.y*13.7);
 if(uMode==4.)col=mix(col,col*.65,vH.z);
 vec4 gq,gw_;if(uThr<.5&&y<uFade*3.&&gcAt(vW.xz,gq,gw_))col=mix(col,gq.rgb,(1.-smoothstep(uFade*.5,uFade*2.6,y+(nz-.5)*uFade*1.6))*.85*min(1.,uGcP.z));
 float ao=mix(.55,1.,smoothstep(0.,.16,y)),dif=max(dot(n,uL),0.)*.8+.2;vec3 Hh=normalize(uL+V);float gs=uSpec*(.3+.7*t.a),sp=pow(max(dot(n,Hh),0.),mix(14.,70.,t.a))*gs,rim=pow(1.-max(dot(n,V),0.),3.)*gs*.6;
 vec3 c=(col*(uAmb*.7+uLC*(.2+.5*dif))*ao+uLC*sp*.45+rim*mix(uC[1],uAmb,.5)*.25)*uBright;
 if(uPn>0){vec3 ps;vec3 pd=ptL(vW,n,V,24.,ps);c+=(col*pd*ao+ps*gs*.4)*uBright;}
 float gl=uGA*max(smoothstep(.72,1.15,lit)*(1.-heart),heart*(.25+.75*t.b));gl+=uGA*t.b*.35*smoothstep(.15,.6,h)*(1.-heart)*step(.3,uGA);
 if(uMode==3.)gl*=(.6+.4*sin(uT*2.+vH.y*30.))*(1.+1.6*vH.z);
 if(uMode==1.)gl*=1.+vH.z;
 c+=uGlow*gl*(.16+.70*uNight*uNight);
 float fo=1.-exp(-pow(uFD*dist,2.));o=vec4(mix(c,uFog,clamp(fo,0.,1.)),al);}`;
 const sh=(ty,s)=>{const x=gl.createShader(ty);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x};
 grassP=gl.createProgram();gl.attachShader(grassP,sh(gl.VERTEX_SHADER,VS));gl.attachShader(grassP,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(grassP);
 const nU=gl.getProgramParameter(grassP,gl.ACTIVE_UNIFORMS);for(let i=0;i<nU;i++){const a=gl.getActiveUniform(grassP,i);grassU[a.name.replace('[0]','')]=gl.getUniformLocation(grassP,a.name)}
 const bin=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
 for(const f of FLORA){f.C=new Float32Array(f.c.flat());f.B=new Float32Array((f.back||[[0,0,0],[0,0,0]]).flat());f.tl=[FLP.L[f.tx[0]],FLP.L[f.tx[1]],f.tx[2]];
  f.lod=FLD[f.k].map(d=>{const v=bin(d.v),ix=bin(d.i),o={n:ix.length/2,inst:0,vao:gl.createVertexArray()};gl.bindVertexArray(o.vao);
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);for(const[l,n,ty,nm,of]of[[0,3,gl.SHORT,true,0],[1,2,gl.UNSIGNED_BYTE,true,6],[2,4,gl.BYTE,true,8]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,ty,nm,16,of)}
   {const q=new DataView(v.buffer),m=v.length/16,uv=new Float32Array(m*2);for(let i=0;i<m;i++){uv[i*2]=q.getUint16(i*16+12,true)/8192;uv[i*2+1]=q.getUint16(i*16+14,true)/8192}gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,uv,gl.STATIC_DRAW);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,2,gl.FLOAT,false,0,0)}
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
   o.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,o.ib);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(3,1);return o})}
 for(const f of FLORA)delete FLD[f.k];gl.bindVertexArray(null)}
// sort the plants near the player into draw buffers, one per kind and detail level (only when the player has moved a few metres)
function floraCull(){const rd=GRS.dist*AQ.far+4,R=rd**2,a=FLOD[0]**2,b=FLOD[1]**2,px=P.x,pz=P.z,no=new Set(),L=[];floraAt=[px,pz];floraN=0;for(const n of nests)for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)no.add((n.y+j)*W+n.x+i);
 for(let v=Math.floor((pz-rd)/CM)-1;v*CM<pz+rd+CM;v++)for(let u=Math.floor((px-rd)/CM)-1;u*CM<px+rd+CM;u++){const c=chunks.get(chK(u,v));if(c&&c.fl&&u*CM-px<rd+9&&px-(u+1)*CM<rd+9&&v*CM-pz<rd+9&&pz-(v+1)*CM<rd+9)L.push(c.fl)} // plants reach a few metres over the edge of their chunk
 const free=new Map(),ok=(x,z)=>{const i=Math.floor(z/S)*W+Math.floor(x/S);let f=free.get(i);if(f===undefined)free.set(i,f=!grid.get(i)&&!wrecks.has(i)&&!no.has(i)&&!stFlo(0,Math.floor(x/S),Math.floor(z/S))&&plK(Math.floor(x/S),Math.floor(z/S))!==1);return f};
 floraAll=FLORA.map((f,k)=>{let n=0;for(const c of L)n+=c[k].length;const o=[0,1,2].map(()=>new Float32Array(n)),m=[0,0,0];
  for(const c of L){const A=c[k];for(let i=0;i<A.length;i+=4){const dx=A[i]-px,dz=A[i+1]-pz,d=dx*dx+dz*dz;if(d>=R||!ok(A[i],A[i+1]))continue;const wk=wrKeeps(A[i],A[i+1],A[i+2]);if(wk<=.15)continue;const l=d<a?0:d<b?1:2,q=o[l];let j=m[l];q[j]=A[i];q[j+1]=A[i+1];q[j+2]=A[i+2];q[j+3]=A[i+3]*wk;m[l]=j+4}}
  const all=new Float32Array(m[0]+m[1]+m[2]);let at=0;f.lod.forEach((L,l)=>{const q=o[l].subarray(0,m[l]);all.set(q,at);at+=m[l];L.inst=m[l]/4;floraN+=L.inst;L.q=q;L.y=new Float32Array(L.inst);for(let i=0;i<L.inst;i++)L.y[i]=gY(q[i*4],q[i*4+1]);L.v=new Float32Array(q.length)});return all});floraKeep='';
 floraCl=[];const c=chAt(Math.floor(px/S),Math.floor(pz/S));if(c)chAround(c,q=>{for(const l of floraClusters(q))if(Math.abs(l.x-px)<12&&Math.abs(l.z-pz)<12)floraCl.push(l)})}
// of those, the ones the camera sees go to the graphics card, again whenever it has moved
let floraKeep='';
function floraSee(){const e=CAM.e,f=CAM.f,k=[...e,...f,CAM.tx].map(v=>v.toFixed(3)).join();if(k===floraKeep)return;floraKeep=k;
 for(const F of FLORA)for(const L of F.lod){L.see=0;if(!L.inst)continue;const q=L.q,v=L.v;let n=0;for(let i=0,j=0;i<L.inst;i++,j+=4)if(camSees(q[j],L.y[i]+.4,q[j+1],1.2)){v[n]=q[j];v[n+1]=q[j+1];v[n+2]=q[j+2];v[n+3]=q[j+3];n+=4}
  L.see=n/4;if(n){gl.bindBuffer(gl.ARRAY_BUFFER,L.ib);gl.bufferData(gl.ARRAY_BUFFER,v.subarray(0,n),gl.DYNAMIC_DRAW)}}}
let grassSig=-1,grassSigT=0;
function drawGrass(SKY,fog,fd,T){if(!VIS.clut)return;if(!grassP)initGrass();
 if(--grassSigT<=0){grassSigT=15;let sg=nests.length*7919+wrecks.size*31;for(const b of blds)sg=(sg*31+b.x*2+b.y*262146)%1000000007;if(sg!==grassSig){grassSig=sg;floraAt=[1e9,1e9]}} // something was built or broken: sort again
 floraTick();
 if(Math.hypot(P.x-floraAt[0],P.z-floraAt[1])>3)floraCull();
 floraSee();
 gl.useProgram(grassP);const u=grassU;dlSet(u);gcSet(u);gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform1f(u.uT,T);gl.uniform1f(u.uDist,GRS.dist*AQ.far);gl.uniform1f(u.uGust,GRS.gust);
 {const a=GRS.wdir*PI/180;gl.uniform2f(u.uWDir,Math.cos(a),Math.sin(a))}const e=eye();gl.uniform3fv(u.uCam,e);gl.uniform3f(u.uWk,P.x,0,P.z);
 gl.uniform3fv(u.uFog,fog);gl.uniform3fv(u.uLC,SKY.LC);const L=SKY.L,ll=Math.hypot(L[0],Math.max(.05,L[1]),L[2]);gl.uniform3f(u.uL,L[0]/ll,Math.max(.05,L[1])/ll,L[2]/ll);
 const amb=.25+.5*SKY.day;gl.uniform3f(u.uAmb,amb*.8,amb*.85,amb);gl.uniform1f(u.uNight,1-SKY.day);gl.uniform1f(u.uFD,fd);gl.uniform1f(u.uBright,GRS.bright/100);
 const ws=GRS.sway/.22;gl.disable(gl.CULL_FACE);FLP.bind();gl.uniform1i(u.uPat,15);gl.uniform1f(u.uBump,VIS.bump);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
 for(const f of FLORA){if(!f.lod.some(L=>L.see))continue;gl.uniform1f(u.uWind,f.wind*ws);gl.uniform1f(u.uMode,f.mode);gl.uniform1f(u.uAmp,f.amp);gl.uniform3fv(u.uC,f.C);gl.uniform3fv(u.uBk,f.B);gl.uniform3fv(u.uGlow,f.glowC);gl.uniform3fv(u.uTx,f.tl);
  gl.uniform1f(u.uFade,f.fade);gl.uniform1f(u.uThr,f.threads||0);gl.uniform1f(u.uBack,f.back?1:0);gl.uniform1f(u.uVal,f.valley||0);gl.uniform1f(u.uGA,f.ga*GRS.glow/100);gl.uniform1f(u.uSpec,f.spec);
  for(const L of f.lod)if(L.see){gl.bindVertexArray(L.vao);gl.drawElementsInstanced(gl.TRIANGLES,L.n,gl.UNSIGNED_SHORT,0,L.see)}}
 gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.useProgram(prog)}

// ---------- Grass tab (debug panel): absolute-unit settings, saved in localStorage 'fs-grass' ----------
// defaults = alien flora in mixed clusters (v1.20). colA/colB tint the soil under clusters (06-ground2d.js).
const GRSDEF={look:'alien',size:2,dens:70,clusters:250,csize:2.5,dist:45,bright:100,glow:100,sway:.06,gust:0,wdir:37,hour:12,daylen:720,freeze:0,colA:'#3a3442',colB:'#2c3a30'};
let GRS=Object.assign({},GRSDEF);try{const sv=JSON.parse(localStorage.getItem('fs-grass')||'{}');if(sv.look===GRSDEF.look){if(!sv.dl2&&sv.daylen===480)delete sv.daylen;/* the old standard day, 8 minutes (before v2.21) */Object.assign(GRS,sv)}}catch(e){} // settings saved before the alien flora are replaced once
const GRSL=[['Alien flora'],['size','Plant size','x',.5,6,.05],['dens','Plants per cluster','%',10,300,5],['clusters','Clusters per hectare','',5,250,1],['csize','Cluster size','m',.5,8,.1],['dist','Draw distance','m',10,120,1],['bright','Brightness','%',30,200,1],['glow','Glow','%',0,300,5],
 ['Wind'],['sway','Sway in gusts','',0,1.5,.01],['gust','Gust speed','m/s',0,30,.1],['wdir','Wind direction','deg',0,359,1],
 ['Sky'],['hour','Time of day','h',0,24,.1],['daylen','Length of a full day','s',30,1800,10]];
function grsSave(){try{localStorage.setItem('fs-grass',JSON.stringify({...GRS,dl2:1}))}catch(e){}}
function grsHour(){if(todFrozen!==null)return((((todFrozen)%1)+1)%1*24+6)%24;return((((tod0+time/GRS.daylen+.03*Math.sin(time/97))%1)+1)%1*24+6)%24} // clock hour the sky shows now
function grsSetHour(h){if(todFrozen!==null){todFrozen=(h-6)/24;return}tod0=(h-6)/24-time/GRS.daylen-.03*Math.sin(time/97)}
const DAWN=7.5;{const _n=newGame;newGame=function(){_n.apply(this,arguments);grsSetHour(DAWN)}} // a new game starts in the morning; a saved one goes on at its own hour (78-save.js)
function grassUI(){const el=$('tabG');if(!el)return;GRS.hour=grsHour();
 el.innerHTML=GRSL.map(r=>r.length===1?`<div class="lbl">${r[0]}</div>`:`<label>${r[1]}<span id="gv_${r[0]}">${(+GRS[r[0]]).toFixed(r[5]<1?2:r[5]<1.5&&r[5]!==1?1:0)} ${r[2]}</span><input type="range" min="${r[3]}" max="${r[4]}" step="${r[5]}" value="${GRS[r[0]]}" data-g="${r[0]}"></label>`).join('')
  +`<div class="lbl">Colours</div><label class="ck">Soil stain A<input type="color" data-g="colA" value="${GRS.colA}"></label><label class="ck">Soil stain B<input type="color" data-g="colB" value="${GRS.colB}"></label><label class="ck">Freeze time of day<input type="checkbox" data-g="freeze" ${GRS.freeze?'checked':''}></label><div class="row"><button id="grReset">Reset flora &amp; sky</button></div><div class="row"><button id="grCopy">Copy settings</button></div>`;
 $('grCopy').onclick=()=>{const t=JSON.stringify(GRS);try{navigator.clipboard.writeText(t).then(()=>toast('Flora settings copied'),()=>toast(t))}catch(e){toast(t)}};
 $('grReset').onclick=()=>{const h=GRS.hour;GRS=Object.assign({},GRSDEF);GRS.hour=h;grsSave();grassUI()}}
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.g;if(!k)return;if(k==='freeze'){GRS.freeze=e.target.checked?1:0}else if(e.target.type==='color'){GRS[k]=e.target.value;groundDirty=true}else{const r=GRSL.find(r=>r[0]===k),v=+e.target.value;
 if(k==='daylen'){const h=grsHour();GRS.daylen=v;grsSetHour(h)}else GRS[k]=v;if(k==='hour')grsSetHour(v);if(['size','dens','clusters','csize'].includes(k)){grassDirty=true;groundDirty=true}if(k==='dist')floraAt=[1e9,1e9];const sp=$('gv_'+k);if(sp)sp.textContent=v.toFixed(r[5]<1?2:r[5]<1.5&&r[5]!==1?1:0)+' '+r[2]}grsSave()});
setInterval(()=>{const el=$('tabG');if(!el||el.style.display==='none')return;const h=grsHour(),i=el.querySelector('[data-g=hour]'),sp=$('gv_hour');if(i&&document.activeElement!==i){i.value=h;if(sp)sp.textContent=h.toFixed(1)+' h'}},500);
