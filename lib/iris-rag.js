// Iris RAG core reuse (Shukran Iris recipe): chunk -> embed -> vector DB -> semantic search.
// Persona/adapter only changes per business; mechanism identical.
// Qdrant collection per business when QDRANT_URL+QDRANT_API_KEY env set;
// otherwise hashing-embedding vector search over the live catalog (same pipeline, no keys).
const COLLECTION='classy-saree-world';
const DIM=384;
const BN={'boutique party':'বুটিক পার্টি','katan gadwal':'কাতান গাদোয়াল','boutique khaddi':'বুটিক খাদ্দি','budget party':'বাজেট পার্টি','wedding':'বিয়ে','premium imported':'প্রিমিয়াম ইমপোর্টেড',party:'পার্টি',wife:'স্ত্রী বউ',gift:'উপহার'};
export function chunkProduct(p){
  const text=[p.name,p.collection,BN[(p.collection||'').toLowerCase()]||'',p.color,p.sku,
    p.price?`price ${p.price} taka ৳${p.price}`:'price on request',
    p.stock!=null?`stock ${p.stock}`:'',p.badge||'',p.description||'',p.fabric||'',
    'saree শাড়ি imported retail wholesale cash on delivery COD Mirpur Classy Saree World'].join('. ');
  return {id:String(p.id),text,payload:{id:p.id,sku:p.sku,name:p.name,collection:p.collection,color:p.color,price:p.price??null,stock:p.stock??null,img:p.img,active:p.active!==false}};
}
function hashEmbed(text){
  const v=new Array(DIM).fill(0);
  const toks=String(text).toLowerCase().replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)).split(/[^a-z0-9\u0980-\u09FF]+/).filter(Boolean);
  for(const t of toks){let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))>>>0;v[h%DIM]+=1;v[(h>>8)%DIM]+=0.5}
  const n=Math.sqrt(v.reduce((a,x)=>a+x*x,0))||1;return v.map(x=>x/n);
}
async function embed(texts){
  if(process.env.GEMINI_API_KEY){
    try{
      const out=[];
      for(const text of texts){
        const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key=${process.env.GEMINI_API_KEY}`,
          {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({content:{parts:[{text}]},outputDimensionality:DIM}),signal:AbortSignal.timeout(20000)});
        if(!r.ok)throw new Error('embed '+r.status);
        out.push((await r.json()).embedding.values);
      }
      return {vectors:out,model:'gemini-embedding-001'};
    }catch{}
  }
  return {vectors:texts.map(hashEmbed),model:'hashing-fallback'};
}
const qdrant=()=>process.env.QDRANT_URL&&process.env.QDRANT_API_KEY;
async function q(path,method='GET',body){
  const r=await fetch(process.env.QDRANT_URL.replace(/\/$/,'')+path,{method,
    headers:{'content-type':'application/json','api-key':process.env.QDRANT_API_KEY},
    body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(30000)});
  if(!r.ok)throw new Error('qdrant '+r.status);
  return r.json();
}
export async function syncProducts(products){
  const chunks=products.map(chunkProduct);
  if(!qdrant())return {store:'hashing-fallback',chunks:chunks.length,note:'Set QDRANT_URL+QDRANT_API_KEY env to persist in Qdrant'};
  try{await q(`/collections/${COLLECTION}`)}catch{
    await q(`/collections/${COLLECTION}`,'PUT',{vectors:{size:DIM,distance:'Cosine'}});
  }
  const {vectors,model}=await embed(chunks.map(c=>c.text));
  await q(`/collections/${COLLECTION}/points?wait=true`,'PUT',{points:chunks.map((c,i)=>({
    id:/^\d+$/.test(c.id)?Number(c.id):Math.abs([...c.id].reduce((a,ch)=>a*31+ch.charCodeAt(0),7))%2147483647,
    vector:vectors[i],payload:{...c.payload,text:c.text}}))});
  // reconcile deletes: remove points whose product no longer exists
  const keep=new Set(chunks.map(c=>String(c.payload.id)));
  const scroll=await q(`/collections/${COLLECTION}/points/scroll`,'POST',{limit:1000,with_payload:['id']});
  const stale=(scroll.result?.points||[]).filter(pt=>!keep.has(String(pt.payload?.id))).map(pt=>pt.id);
  if(stale.length)await q(`/collections/${COLLECTION}/points/delete?wait=true`,'POST',{points:stale});
  return {store:'qdrant',collection:COLLECTION,chunks:chunks.length,embeddings:model,deleted:stale.length};
}
export async function searchProducts(query,products,{budget=null,party=false,limit=12}={}){
  const active=products.filter(p=>p.active!==false);
  let ranked;
  if(qdrant()){
    try{
      const {vectors}=await embed([query]);
      const r=await q(`/collections/${COLLECTION}/points/search`,'POST',{vector:vectors[0],limit:60,with_payload:true});
      const byId=new Map(active.map(p=>[String(p.id),p]));
      ranked=(r.result||[]).map(pt=>({p:byId.get(String(pt.payload?.id)),score:pt.score})).filter(x=>x.p);
      if(!ranked.length)throw new Error('empty');
    }catch{ranked=null}
  }
  if(!ranked){
    const chunks=active.map(chunkProduct);
    const {vectors}=await embed([query,...chunks.map(c=>c.text)]);
    const qv=vectors[0];
    ranked=chunks.map((c,i)=>({p:active[i],score:vectors[i+1].reduce((a,x,j)=>a+x*qv[j],0)}))
      .sort((a,b)=>b.score-a.score);
  }
  let list=ranked.map(x=>x.p);
  if(budget){const within=list.filter(p=>p.price!=null&&Number(p.price)<=budget);
    const partyFirst=party?within.filter(p=>/party/i.test(p.collection)):[] ;
    list=within.length?[...partyFirst,...within.filter(p=>!partyFirst.includes(p))]:list.filter(p=>p.price!=null).sort((a,b)=>a.price-b.price);}
  else if(party){const pf=list.filter(p=>/party/i.test(p.collection));list=[...pf,...list.filter(p=>!pf.includes(p))];}
  return list.slice(0,limit);
}
export const ragStatus=()=>({store:qdrant()?'qdrant':'hashing-fallback',collection:COLLECTION,
  embeddings:process.env.GEMINI_API_KEY?'gemini-embedding-001':'hashing-fallback',
  llm:process.env.GROQ_API_KEY?'groq':'extractive'});
