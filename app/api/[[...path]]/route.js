import {MongoClient} from 'mongodb';
import crypto from 'crypto';
import productsData from '../../../data/products.json';
import {DEFAULT_REVIEWS,DEFAULT_CONTENT,DEFAULT_SETTINGS,DEFAULT_COUPONS,DEFAULT_USERS,SEED_ORDERS} from '../../../lib/csw-defaults';

export const runtime='nodejs';export const dynamic='force-dynamic';
const ADMIN_EMAIL=process.env.ADMIN_EMAIL||'admin@classysareeworld.com';
const ADMIN_PASS=process.env.ADMIN_PASSWORD||'Classy@2026';
const SECRET=process.env.JWT_SECRET||'csw-secret-change-me';
const token=()=>crypto.createHmac('sha256',SECRET).update(ADMIN_EMAIL+':'+ADMIN_PASS).digest('hex');
let clientP;
async function db(){
  const uri=process.env.MONGODB_URI||process.env.MONGO_URL;
  if(!uri)throw new Error('MONGO_URL not set');
  if(!clientP)clientP=new MongoClient(uri,{maxPoolSize:5}).connect();
  const c=await clientP;return c.db(process.env.MONGO_DB||'classysareeworld');
}
const COLS={'csw-products':'products','csw-reviews':'reviews','csw-coupons':'coupons','csw-users':'users','csw-leads':'leads','csw-orders-admin':'orders'};
async function seed(d){
  if(await d.collection('products').countDocuments()===0){
    await d.collection('products').insertMany(productsData.map(p=>({...p,active:p.active!==false})));
    await d.collection('reviews').insertMany(DEFAULT_REVIEWS);
    await d.collection('coupons').insertMany(DEFAULT_COUPONS);
    await d.collection('users').insertMany(DEFAULT_USERS);
    await d.collection('orders').insertMany(SEED_ORDERS);
    await d.collection('meta').insertMany([{_id:'content',...DEFAULT_CONTENT},{_id:'settings',...DEFAULT_SETTINGS}]);
  }
}
const strip=a=>a.map(({_id,...r})=>r);
async function bootstrap(d){
  await seed(d);
  const [products,reviews,coupons,users,orders,leads,content,settings]=await Promise.all([
    d.collection('products').find({}).sort({id:1}).toArray(),
    d.collection('reviews').find({}).toArray(),
    d.collection('coupons').find({}).toArray(),
    d.collection('users').find({}).toArray(),
    d.collection('orders').find({}).sort({at:-1}).toArray(),
    d.collection('leads').find({}).sort({at:-1}).toArray(),
    d.collection('meta').findOne({_id:'content'}),
    d.collection('meta').findOne({_id:'settings'}),
  ]);
  const {_id:ci,...c}=content||DEFAULT_CONTENT;const {_id:si,...s}=settings||DEFAULT_SETTINGS;
  return{products:strip(products),reviews:strip(reviews),coupons:strip(coupons),users:strip(users),orders:strip(orders),leads:strip(leads),content:c,settings:s};
}
const J=(o,st=200)=>Response.json(o,{status:st,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type,authorization','Access-Control-Allow-Methods':'GET,POST,PUT,DELETE,OPTIONS'}});
export async function OPTIONS(){return J({ok:true})}
const authed=req=>{const t=(req.headers.get('authorization')||'').replace(/^Bearer /,'');
 if(t===token())return true;
 try{const[h,b,sig]=t.split('.');if(!h||!b||!sig)return false;
  const secrets=[...new Set([SECRET,'csw-secret-change-me'])];
  const ok=secrets.some(sec=>crypto.timingSafeEqual(Buffer.from(sig),Buffer.from(crypto.createHmac('sha256',sec).update(h+'.'+b).digest('base64url'))));
  if(!ok)return false;const c=JSON.parse(Buffer.from(b,'base64url').toString());
  return c.role==='admin'&&c.exp*1000>Date.now()}catch{return false}};

export async function GET(req,{params}){
  const p=(params.path||[]).join('/');
  try{
    const d=await db();
    if(p==='health'){await d.command({ping:1});return J({ok:true,db:process.env.MONGO_DB||'classysareeworld',products:await d.collection('products').countDocuments()})}
    if(p==='bootstrap')return J(await bootstrap(d));
    if(p==='products'){await seed(d);return J(strip(await d.collection('products').find({}).sort({id:1}).toArray()))}
    if(p==='track'){
      const q=(new URL(req.url).searchParams.get('q')||'').trim().toLowerCase();const digits=q.replace(/\D/g,'').replace(/^880/,'0');
      const all=strip(await d.collection('orders').find({}).sort({at:-1}).toArray());
      return J(all.filter(o=>o.id.toLowerCase().includes(q)||(digits.length>=6&&String(o.phone).replace(/\D/g,'').replace(/^880/,'0').includes(digits))));
    }
    if(['reviews','coupons','users','leads','orders'].includes(p))return J(strip(await d.collection(p).find({}).toArray()));
    if(p==='content'||p==='settings'){const m=await d.collection('meta').findOne({_id:p});const {_id,...r}=m||{};return J(r)}
    return J({error:'not found'},404);
  }catch(e){return J({error:String(e.message||e)},500)}
}

const sha256=b=>crypto.createHash('sha256').update(b).digest('hex');
const hmac=(k,m)=>crypto.createHmac('sha256',k).update(m).digest();
async function uploadR2(req){
  if(!authed(req))return J({error:'unauthorized'},401);
  const account=process.env.R2_ACCOUNT_ID,ak=process.env.R2_ACCESS_KEY||process.env.R2_ACCESS_KEY_ID,
        sk=process.env.R2_SECRET_KEY||process.env.R2_SECRET_ACCESS_KEY,bucket=process.env.R2_BUCKET,
        pub=(process.env.R2_PUBLIC_URL||'').replace(/\/$/,'');
  if(!account||!ak||!sk||!bucket||!pub)return J({error:'R2 env not set on server'},500);
  const fd=await req.formData();const file=fd.get('file');
  if(!file||typeof file==='string')return J({error:'no file'},400);
  const isVid=String(file.type||'').startsWith('video/');
  if(!isVid&&!String(file.type||'').startsWith('image/'))return J({error:'image or video only'},400);
  if(file.size>(isVid?50:10)*1024*1024)return J({error:isVid?'video max 50MB':'image max 10MB'},400);
  const folder=String(fd.get('folder')||'classy-saree-world').replace(/[^a-z0-9/_-]/gi,'');
  const ext=(String(file.name||'img.jpg').split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
  const key=`${folder}/${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
  const body=Buffer.from(await file.arrayBuffer());
  const host=`${account}.r2.cloudflarestorage.com`;
  const now=new Date(),amz=now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),date=amz.slice(0,8);
  const payloadHash=sha256(body);
  const headers={'content-type':file.type||'image/jpeg','host':host,'x-amz-content-sha256':payloadHash,'x-amz-date':amz};
  const signed=Object.keys(headers).sort().join(';');
  const canon=['PUT','/'+bucket+'/'+key,'',Object.keys(headers).sort().map(k=>k+':'+headers[k]).join('\n')+'\n',signed,payloadHash].join('\n');
  const scope=`${date}/auto/s3/aws4_request`;
  const sts=['AWS4-HMAC-SHA256',amz,scope,sha256(canon)].join('\n');
  let k=hmac('AWS4'+sk,date);k=hmac(k,'auto');k=hmac(k,'s3');k=hmac(k,'aws4_request');
  const sig=crypto.createHmac('sha256',k).update(sts).digest('hex');
  const r=await fetch(`https://${host}/${bucket}/${key}`,{method:'PUT',headers:{...headers,authorization:`AWS4-HMAC-SHA256 Credential=${ak}/${scope}, SignedHeaders=${signed}, Signature=${sig}`},body});
  if(!r.ok)return J({error:'R2 upload failed '+r.status+' '+(await r.text()).slice(0,200)},502);
  return J({ok:true,url:pub+'/'+key,key,storage:'cloudflare-r2'});
}

export async function POST(req,{params}){
  const p=(params.path||[]).join('/');
  if(p==='upload'){try{return await uploadR2(req)}catch(e){return J({error:String(e.message||e)},500)}}
  const body=await req.json().catch(()=>({}));
  try{
    if(p==='auth/login'){
      if(String(body.email||'').trim().toLowerCase()===ADMIN_EMAIL&&body.password===ADMIN_PASS)return J({ok:true,token:token()});
      return J({error:'Wrong email or password'},401);
    }
    const d=await db();await seed(d);
    if(p==='orders'){
      if(!body.id||!body.phone||!body.items?.length)return J({error:'invalid order'},400);
      await d.collection('orders').updateOne({id:body.id},{$set:body},{upsert:true});
      return J({ok:true,order:body});
    }
    if(p==='leads'){const lead={...body,at:body.at||new Date().toISOString()};await d.collection('leads').insertOne(lead);return J({ok:true,lead})}
    if(p==='reviews'&&body.name&&body.text){const r={id:'r'+Date.now(),...body};await d.collection('reviews').insertOne(r);return J({ok:true,review:r})}
    return J({error:'not found'},404);
  }catch(e){return J({error:String(e.message||e)},500)}
}
export async function PUT(req,{params}){
  const p=(params.path||[]).join('/');
  if(!authed(req))return J({error:'unauthorized'},401);
  const body=await req.json().catch(()=>null);
  try{
    const d=await db();await seed(d);
    if(p.startsWith('state/')){
      const key=p.slice(6);
      if(key==='csw-content'||key==='csw-settings'){
        await d.collection('meta').updateOne({_id:key.slice(4)},{$set:body},{upsert:true});return J({ok:true});
      }
      const col=COLS[key];if(!col||!Array.isArray(body))return J({error:'bad state'},400);
      await d.collection(col).deleteMany({});
      if(body.length)await d.collection(col).insertMany(body.map(({_id,...r})=>r));
      return J({ok:true,count:body.length});
    }
    return J({error:'not found'},404);
  }catch(e){return J({error:String(e.message||e)},500)}
}
