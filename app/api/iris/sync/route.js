import {syncProducts} from '../../../../lib/iris-rag';
export const runtime='nodejs';export const dynamic='force-dynamic';export const maxDuration=60;
export async function POST(req){
  try{
    const body=await req.json().catch(()=>({}));
    let products=body.products;
    if(!products?.length){
      const r=await fetch('https://classy-saree-world-api.rafikhan.workers.dev/api/bootstrap');
      products=(await r.json()).products;
    }
    return Response.json({ok:true,...await syncProducts(products)});
  }catch(e){return Response.json({error:'sync_failed'},502)}
}
