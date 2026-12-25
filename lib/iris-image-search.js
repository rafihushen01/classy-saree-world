// Universal Iris image search (any business, any product).
// Google-Lens-style: customer uploads a product photo -> exact product if it
// exists in the catalog, otherwise closest colour/texture/pattern matches.
// Free, no API key: perceptual image embedding computed in the browser
// (HSV colour histogram + spatial colour grid + edge-orientation texture +
// luminance texture) + 64-bit pHash for exact/near-duplicate detection.
// Optional upgrade: set HF_TOKEN (free Hugging Face token) + precompute CLIP
// vectors to swap the embedding provider; ranking API stays identical.
export const IMG_DIM=64; // feature extraction resolution
export function featuresFromPixels(px,w,h){
  // px: Uint8ClampedArray RGBA at w x h (IMG_DIM square expected)
  const hue=new Array(12).fill(0),sat=new Array(4).fill(0),val=new Array(4).fill(0);
  const grid=new Array(27).fill(0),gridN=new Array(9).fill(0);
  const gray=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4,r=px[i]/255,g=px[i+1]/255,b=px[i+2]/255;
    const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
    let hh=0;if(d){if(mx===r)hh=((g-b)/d)%6;else if(mx===g)hh=(b-r)/d+2;else hh=(r-g)/d+4;hh*=60;if(hh<0)hh+=360}
    const s=mx?d/mx:0,v=mx;
    if(s>0.15&&v>0.08)hue[Math.min(11,Math.floor(hh/30))]+=s;
    sat[Math.min(3,Math.floor(s*4))]+=1;val[Math.min(3,Math.floor(v*4))]+=1;
    const cell=Math.min(2,Math.floor(y/h*3))*3+Math.min(2,Math.floor(x/w*3));
    grid[cell*3]+=r;grid[cell*3+1]+=g;grid[cell*3+2]+=b;gridN[cell]++;
    gray[y*w+x]=0.299*r+0.587*g+0.114*b;
  }
  const n=w*h;
  for(let c=0;c<9;c++)for(let k=0;k<3;k++)grid[c*3+k]/=(gridN[c]||1);
  // edge orientation histogram (texture / pattern direction)
  const edge=new Array(8).fill(0);let edgeSum=0;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const gx=gray[y*w+x+1]-gray[y*w+x-1],gy=gray[(y+1)*w+x]-gray[(y-1)*w+x];
    const mag=Math.hypot(gx,gy);if(mag<0.04)continue;
    let ang=Math.atan2(gy,gx);if(ang<0)ang+=Math.PI;
    edge[Math.min(7,Math.floor(ang/Math.PI*8))]+=mag;edgeSum+=mag;
  }
  if(edgeSum)for(let i=0;i<8;i++)edge[i]/=edgeSum;
  // luminance texture: std-dev per 4x4 block
  const tex=new Array(16).fill(0);
  for(let by=0;by<4;by++)for(let bx=0;bx<4;bx++){
    let m=0,c=0;const y0=Math.floor(by*h/4),y1=Math.floor((by+1)*h/4),x0=Math.floor(bx*w/4),x1=Math.floor((bx+1)*w/4);
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){m+=gray[y*w+x];c++}
    m/=c||1;let v2=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)v2+=(gray[y*w+x]-m)**2;
    tex[by*4+bx]=Math.sqrt(v2/(c||1));
  }
  const hueSum=hue.reduce((a,x)=>a+x,0)||1;
  const vec=[
    ...hue.map(x=>x/hueSum*2.2),
    ...sat.map(x=>x/n*0.6),...val.map(x=>x/n*0.6),
    ...grid.map(x=>x*1.6),
    ...edge.map(x=>x*1.1),
    ...tex.map(x=>x*0.9),
  ];
  return {vec:vec.map(x=>Math.round(x*10000)/10000),phash:phashFromGray(gray,w,h)};
}
export function phashFromGray(gray,w,h){
  // 32x32 downsample -> DCT-II low 8x8 -> median threshold bits (hex)
  const S=32,small=new Float32Array(S*S);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    const sx=Math.min(w-1,Math.floor(x/S*w)),sy=Math.min(h-1,Math.floor(y/S*h));
    small[y*S+x]=gray[sy*w+sx];
  }
  const dct=new Array(64).fill(0);
  for(let u=0;u<8;u++)for(let v=0;v<8;v++){
    let sum=0;
    for(let y=0;y<S;y++)for(let x=0;x<S;x++)
      sum+=small[y*S+x]*Math.cos((2*x+1)*v*Math.PI/(2*S))*Math.cos((2*y+1)*u*Math.PI/(2*S));
    dct[u*8+v]=sum;
  }
  const sorted=[...dct.slice(1)].sort((a,b)=>a-b),med=sorted[Math.floor(sorted.length/2)];
  let hex='';
  for(let i=0;i<64;i+=4){let nib=0;for(let j=0;j<4;j++)nib=(nib<<1)|(dct[i+j]>med?1:0);hex+=nib.toString(16)}
  return hex;
}
export const hamming=(a,b)=>{let d=0;for(let i=0;i<Math.min(a.length,b.length);i++){let x=parseInt(a[i],16)^parseInt(b[i],16);while(x){d+=x&1;x>>=1}}return d};
export function cosine(a,b){let dot=0,na=0,nb=0;for(let i=0;i<Math.min(a.length,b.length);i++){dot+=a[i]*b[i];na+=a[i]*a[i];nb+=b[i]*b[i]}return dot/((Math.sqrt(na)*Math.sqrt(nb))||1)}
// catalog: [{id, vec, phash}] -> ranked [{id, score, exact}]
export function rankImageMatches(query,catalog,limit=12){
  return catalog.map(c=>{
    const cos=cosine(query.vec,c.vec);
    const ham=(query.phash&&c.phash)?hamming(query.phash,c.phash):64;
    const exact=ham<=8||cos>=0.985;
    const score=exact?1:Math.max(0,cos)*(ham<=16?1.04:1);
    return {id:c.id,score:Math.round(score*1000)/1000,cosine:Math.round(cos*1000)/1000,hamming:ham,exact};
  }).sort((a,b)=>b.score-a.score||a.hamming-b.hamming).slice(0,limit);
}
// Browser: extract features from a File/Blob (any image the browser decodes).
export async function extractImageFeatures(file){
  const bmp=await createImageBitmap(file);
  const c=document.createElement('canvas');c.width=IMG_DIM;c.height=IMG_DIM;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  // centre-crop to square (product usually centred)
  const side=Math.min(bmp.width,bmp.height);
  ctx.drawImage(bmp,(bmp.width-side)/2,(bmp.height-side)/2,side,side,0,0,IMG_DIM,IMG_DIM);
  const px=ctx.getImageData(0,0,IMG_DIM,IMG_DIM).data;
  return featuresFromPixels(px,IMG_DIM,IMG_DIM);
}
