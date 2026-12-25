import {searchProducts,ragStatus} from '../../../lib/iris-rag';
export const runtime='nodejs';export const dynamic='force-dynamic';export const maxDuration=60;
const J=(o,st=200)=>Response.json(o,{status:st,headers:{'cache-control':'no-store'}});
async function catalog(){
  try{const r=await fetch('https://classy-saree-world-api.rafikhan.workers.dev/api/bootstrap',{signal:AbortSignal.timeout(15000)});
    if(r.ok){const d=await r.json();if(d.products?.length)return d.products}}catch{}
  return (await import('../../../data/products.json')).default;
}
export async function GET(){return J({ok:true,name:'Iris',business:'Classy Saree World',...ragStatus()})}
export async function POST(req){
  try{
    const {q='',budget=null,party=false}=await req.json();
    const products=await catalog();
    const cards=await searchProducts(String(q),products,{budget:budget?Number(budget):null,party:!!party});
    return J({ok:true,...ragStatus(),cards:cards.map(p=>({id:p.id,sku:p.sku,name:p.name,collection:p.collection,color:p.color,price:p.price??null,img:p.img,stock:p.stock??null}))});
  }catch(e){return J({error:'iris_search_failed'},502)}
}
