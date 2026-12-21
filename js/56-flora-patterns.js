// ---------- procedural surface patterns of the ground plants ----------
// Worked out once at start-up on the CPU (no pictures, no extra shader code to compile) into a texture array: one 64x128 layer per pattern.
// r = relief, g = tone (1 full colour, 0 dark), b = accent colour, a = gloss. All repeat in u (round the plant) and v (along it).
const FLP=(()=>{const TW=64,TH=128,H=new Float32Array(65536);{let s=91;for(let i=0;i<65536;i++)H[i]=(s=(s*16807)%2147483647)/2147483647}
 const h=(x,y,k)=>H[(x*157+y*2203+k*7919)&65535],sm=t=>t*t*(3-2*t),cl=x=>x<0?0:x>1?1:x,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mx=(a,b,t)=>a+(b-a)*t;
 const N=(u,v,pu,pv,k)=>{const x=u*pu,y=v*pv,i=Math.floor(x),j=Math.floor(y),f=sm(x-i),g=sm(y-j),a=((i%pu)+pu)%pu,b=((j%pv)+pv)%pv,c=(a+1)%pu,d=(b+1)%pv;return mx(mx(h(a,b,k),h(c,b,k),f),mx(h(a,d,k),h(c,d,k),f),g)};
 const F=(u,v,pu,pv,k)=>N(u,v,pu,pv,k)*.55+N(u,v,pu*2,pv*2,k+1)*.3+N(u,v,pu*4,pv*4,k+2)*.15;
 const V=(u,v,pu,pv,k)=>{const x=u*pu,y=v*pv,i=Math.floor(x),j=Math.floor(y);let d1=9,d2=9;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const p=((i+a)%pu+pu)%pu,q=((j+b)%pv+pv)%pv,X=i+a+h(p,q,k)-x,Y=j+b+h(p,q,k+9)-y,d=X*X+Y*Y;if(d<d1){d2=d1;d1=d}else if(d<d2)d2=d}d1=Math.sqrt(d1);return[d1,Math.sqrt(d2)-d1]};
 const T=2*Math.PI,S=x=>Math.sin(x)*.5+.5;
 const P={ // [relief, tone, accent, gloss]
  needle:(u,v)=>{const w=N(u,v,4,6,1),s=S(u*T*6+w*2)*.55+S(v*T*7+w*4)*.45,f=ss(.20,.08,V(u,v,4,14,5)[0])*ss(.5,.65,N(u,v,3,5,7));return[s,.55+.45*s,f,.8]},
  tube:(u,v)=>{const w=N(u,v,6,8,2),r=Math.pow(S(v*T*14+w*2),.7),s=r*.75+S(u*T*12)*.25,f=ss(.24,.10,V(u,v,9,16,3)[0])*ss(.42,.6,N(u,v,3,4,4));return[s,.35+.65*r,Math.max(f,ss(.12,.0,r)*.35),.2]},
  coil:(u,v)=>{const s=Math.pow(S((u*2+v*9)*T),.8);return[s,.45+.55*s,ss(.12,0,s)*.6,.5]},
  ribbon:(u,v)=>{const r=Math.pow(S(u*T*4),.7),q=Math.pow(S(v*T*16+N(u,v,3,8,1)*3),4),s=r*(1-.5*q),f=ss(.2,.08,V(u,v,3,12,8)[0])*ss(.5,.7,N(u,v,2,5,3));return[s,.5+.5*s,f,.3]},
  bulb:(u,v)=>{const e=ss(.03,.16,V(u,v,8,8,4)[1]),r=Math.pow(S(u*T*8),.6)*.4+.6;return[e*r,.45+.55*e,1-e,.35]},
  coral:(u,v)=>{const p=ss(.18,.5,V(u,v,7,14,6)[0]),s=p*(.65+.35*S(v*T*6));return[s,.35+.65*p,ss(.2,.08,V(u,v,6,12,2)[0])*ss(.45,.6,N(u,v,3,4,9)),.1]},
  bone:(u,v)=>{const n=F(u,v,6,12,3);return[n,.6+.5*n,0,.15]},
  skin:(u,v)=>{const a=ss(.12,.02,V(u,v,3,4,7)[1]),b=ss(.10,.02,V(u,v,9,11,1)[1])*.45,e=Math.max(a,b);return[e,1-.75*e,0,.55]},
  scroll:(u,v)=>{const w=N(u,v,9,4,2),l=Math.pow(S(v*T*11+w*2.4),1.4);return[l,.6+.4*l,0,.6]},
  band:(u,v)=>{const w=N(u,v,4,8,1),r=ss(.70,.90,S(v*T*9+w*2));return[r*.6+w*.3,.7+.3*w,r,.25]},
  thread:(u,v)=>{const d=ss(.90,.99,S(v*T*7));return[.5,.85+.15*d,d,1]},
  bead:(u,v)=>{const p=Math.pow(S(v*T-1.57),.7),f=ss(.27,.15,V(u,v,7,6,5)[0]);return[p*.6+f*.4,.35+.65*p,f*ss(.2,.6,p),.75]},
  plate:(u,v)=>{const w=N(u,v,7,3,2),r=Math.pow(S(v*T*4+w*2),1.2),e=ss(.80,.97,v+(w-.5)*.12);return[r,.5+.5*r,e,.1]},
  pleat:(u,v)=>{const f=F(u,v,16,5,3);return[f,.65+.5*f,ss(.55,.75,f)*.5,.1]},
  porous:(u,v)=>{const p=ss(.20,.42,V(u,v,3,7,4)[0]);return[p,.25+.75*p,0,.5]},
  seed:(u,v)=>{const n=F(u,v,4,4,2);return[n,.3+.8*ss(.35,.65,n),ss(.45,.65,n),.7]},
  salt:(u,v)=>{const w=F(u,v,6,2,5),b=ss(.5,.85,S(v*T*3+w*6));return[b*.5+w*.4,.6+.45*w,b,.3]},
  resin:(u,v)=>{const b=ss(.15,.07,V(u,v,5,11,6)[0]);return[.5,.9,b*.7,1]},
  scale:(u,v)=>{const e=ss(.03,.26,V(u,v,5,22,3)[1]);return[e,.2+.8*e,e*.45,.65]},
  wrinkle:(u,v)=>{const w=N(u,v,5,8,4),r=Math.pow(S(v*T*13+w*3),.6);return[r,.4+.6*r,0,.15]},
  ember:(u,v)=>{const n=F(u,v,4,4,6);return[n,.6,ss(.42,.62,n),0]},
  maze:(u,v)=>{const n=N(u,v,4,3,1)*.7+N(u,v,8,6,2)*.3,m=ss(.25,.75,S(n*T*5));return[m,m,0,.15]}};
 const names=Object.keys(P),L={};names.forEach((n,i)=>L[n]=i);let tex=null;
 const make=()=>{const n=names.length,D=new Uint8Array(TW*TH*4*n);let o=0;for(const k of names)for(let y=0;y<TH;y++)for(let x=0;x<TW;x++){const p=P[k]((x+.5)/TW,(y+.5)/TH);for(let c=0;c<4;c++)D[o++]=cl(p[c])*255}
  tex=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,TW,TH,n,0,gl.RGBA,gl.UNSIGNED_BYTE,D);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.activeTexture(gl.TEXTURE0)};
 const bind=()=>{gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);gl.activeTexture(gl.TEXTURE0)};
 return{L,make,bind,TW,TH}})();
