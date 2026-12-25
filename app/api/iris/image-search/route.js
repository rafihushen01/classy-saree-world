import {rankImageMatches} from '../../../../lib/iris-image-search';
import embeddings from '../../../../data/image-embeddings.json';
export const runtime='nodejs';export const dynamic='force-dynamic';
const J=(o,st=200)=>Response.json(o,{status:st,headers:{'cache-control':'no-store'}});
async function catalog(){
  try{const r=await fetch('https://classy-saree-world-api.rafikhan.workers.dev/api/bootstrap',{signal:AbortSignal.timeout(15000)});
    if(r.ok){const d=await r.json();if(d.products?.length)return d.products}}catch{}
  return (await import('../../../../data/products.json')).default;
}
// Universal Iris image search: POST {vec, phash, extra?} where extra carries
// client-computed embeddings for admin-added products not yet in the seed
// index ({id: {vec, phash}}), so new products are searchable immediately.
export async function POST(req){
  try{
    const {vec,phash='',extra=null}=await req.json();
    if(!Array.isArray(vec)||vec.length<10)return J({error:'vec_required'},400);
    const products=(await catalog()).filter(p=>p.active!==false);
    const index=products.map(p=>{
      const e=(extra&&extra[String(p.id)])||embeddings[String(p.id)];
      return e?{id:p.id,vec:e.vec,phash:e.phash}:null;
    }).filter(Boolean);
    const ranked=rankImageMatches({vec,phash},index,12);
    const byId=new Map(products.map(p=>[String(p.id),p]));
    const cards=ranked.map(r=>{const p=byId.get(String(r.id));return p?{id:p.id,sku:p.sku,name:p.name,collection:p.collection,color:p.color,price:p.price??null,img:p.img,stock:p.stock??null,score:r.score,exact:r.exact}:null}).filter(Boolean);
    return J({ok:true,model:'iris-perceptual-embedding-v1',indexed:index.length,exact:!!cards[0]?.exact,cards});
  }catch(e){return J({error:'image_search_failed'},502)}
}
export async function GET(){return J({ok:true,name:'Iris image search',model:'iris-perceptual-embedding-v1',indexed:Object.keys(embeddings).length})}
