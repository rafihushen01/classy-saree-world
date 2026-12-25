import productsData from '../data/products.json';
export const DEFAULT_REVIEWS=[
 {id:'r1',name:'Sajeda Islam',area:'Facebook recommendation',text:'Thank you so much — your words matched your service. I bought three sarees a few days ago and did not like one of them; when I told you, you exchanged it. Truly a trustworthy page — you can buy from here with confidence.',real:true},
 {id:'r2',name:'Customer feedback',area:'Dhaka',text:'The colour and fall of the saree arrived exactly as in the photo. Paying cash on delivery felt very reassuring.'},
 {id:'r3',name:'Customer feedback',area:'Chattogram',text:'Ordered for a family program. I confirmed the price on WhatsApp and received it with cash on delivery — hassle-free, premium quality.'},
 {id:'r4',name:'Customer feedback',area:'Sylhet',text:'I bought at wholesale price for my shop, and ordered again after seeing the new lot collection.'},
 {id:'r5',name:'Customer feedback',area:'Khulna',text:'The boutique party saree drape is beautiful in person. The exchange support was a great experience too.'},
 {id:'r6',name:'Customer feedback',area:'Rajshahi',text:'I visited the Mirpur showroom and bought in person — a very large collection and very good service.'},
 {id:'r7',name:'Customer feedback',area:'Barishal',text:'I ordered after watching the live, and when the saree arrived I understood the imported quality is truly different.'},
];
export const DEFAULT_CONTENT={heroEyebrow:'Authentic Imported Sarees · Est. with 190K+ Community',heroTitle:'The Running Collection',heroText:'Boutique party, katan gadwal & khaddi sarees — photographed from our own running lots. Retail & wholesale, cash on delivery across Bangladesh.',announcement:'Cash on Delivery across Bangladesh · Retail & Wholesale',banners:[{id:'b1',img:'/brand/hero.jpg',title:'The Running Collection',subtitle:'Authentic imported sarees · COD all over Bangladesh',link:'#shop',order:1,active:true},{id:'b2',img:'/products/saree-50.jpg',title:'Katan Gadwal',subtitle:'New running lot — retail & wholesale',link:'#shop',order:2,active:true},{id:'b3',img:'/products/saree-46.jpg',title:'Premium Imported',subtitle:'Boutique party drapes, photographed from our lots',link:'#shop',order:3,active:true},{id:'b4',img:'/products/saree-59.jpg',title:'Budget Party',subtitle:'Gorgeous look, friendly price',link:'#shop',order:4,active:true}],editorial:{img:'/products/saree-48.jpg',eyebrow:'Wedding & Festive',eyebrowBn:'বিয়ে ও উৎসব',title:'Dress for the day everyone remembers',titleBn:'স্মরণীয় দিনের সাজ',button:'Shop Festive',buttonBn:'উৎসবের শাড়ি কিনুন',collection:'Wedding & Festive'},visit:{img:'/products/saree-46.jpg',eyebrow:'Visit Us',eyebrowBn:'আসুন',title:'Mirpur 10 showroom',titleBn:'মিরপুর ১০ শোরুম',address:'Mirpur 10 Metro Station, Metro Pillar No. 242, BFC Restaurant Building, Lift 12, Dhaka',addressBn:'মিরপুর ১০ মেট্রো স্টেশন, মেট্রো পিলার নং ২৪২, বিএফসি রেস্টুরেন্ট বিল্ডিং, লিফট ১২, ঢাকা',phone:'01726-245057',whatsapp:'8801334996622',maps:'https://www.google.com/maps/search/Mirpur+10+Metro+Station+BFC+Restaurant+Building+Dhaka'},stats:[{value:'190K+',label:'Facebook followers'},{value:'60',label:'Running designs'},{value:'64',label:'Districts · COD'}]};
export const DEFAULT_SETTINGS={storeName:'Classy Saree World',tagline:'Stay stylish · Stay new',whatsapp:'8801334996622',mobile:'01726245057',address:'Mirpur 10 Metro Station, Metro Pillar 242, BFC Restaurant Building, Lift 12, Dhaka',insideDhakaCharge:80,outsideDhakaCharge:150,freeDeliveryOver:0,codNote:'Pay cash on delivery — no advance. Final price confirmed on WhatsApp before dispatch.'};
export const DEFAULT_COUPONS=[{id:'c1',code:'CLASSY10',type:'percent',value:10,minOrder:0,active:true,note:'10% off (admin demo offer)'},{id:'c2',code:'FREEDEL',type:'free_delivery',value:0,minOrder:0,active:true,note:'Free delivery'}];
export const DEFAULT_USERS=[{id:'u1',name:'Owner Admin',email:'admin@classysareeworld.com',role:'Super Admin',active:true},{id:'u2',name:'Sales Team',email:'sales@classysareeworld.com',role:'Order Manager',active:true},{id:'u3',name:'Inventory Team',email:'stock@classysareeworld.com',role:'Inventory',active:true}];
export const STATUSES=['Pending confirmation','Confirmed','Packed','Dispatched','Out for delivery','Delivered · COD paid','Cancelled'];
export const SEED_ORDERS=[
 {id:'CSW-ORD-1042',name:'Farhana Rahman',phone:'01798765432',address:'House 12, Road 5, Uttara, Dhaka',area:'Inside Dhaka',items:[{id:7,sku:'CSW-007',name:'Boutique Party Saree',color:'Sky Blue',img:'/products/saree-07.jpg',qty:1,price:null}],status:'Confirmed',at:'2026-12-24T10:20:00',source:'Website',deliveryCharge:80,discount:0,coupon:''},
 {id:'CSW-ORD-1041',name:'Nusrat Jahan',phone:'01812345678',address:'GEC Circle, Chattogram',area:'Outside Dhaka',items:[{id:12,sku:'CSW-012',name:'Wedding & Festive Saree',color:'Crimson Red',img:'/products/saree-12.jpg',qty:2,price:null}],status:'Dispatched',at:'2026-12-23T16:05:00',source:'WhatsApp',deliveryCharge:150,discount:0,coupon:''},
 {id:'CSW-ORD-1040',name:'Sharmin Akter',phone:'01912345678',address:'Zindabazar, Sylhet',area:'Outside Dhaka',items:[{id:3,sku:'CSW-003',name:'Boutique Khaddi Saree',color:'Amber Orange',img:'/products/saree-03.jpg',qty:1,price:null}],status:'Delivered · COD paid',at:'2026-12-22T12:40:00',source:'Showroom',deliveryCharge:150,discount:0,coupon:''},
];
const read=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v??f}catch{return f}};
export const save=async(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));localStorage.setItem(k+'-updated',String(Date.now()))}catch{}
  if(typeof window!=='undefined'&&['csw-products','csw-reviews','csw-content','csw-settings','csw-coupons','csw-users','csw-orders-admin'].includes(k)){
    const t=localStorage.getItem('csw-token');if(!t)throw new Error('Please sign in again to save.');
    const r=await fetch('https://classy-saree-world-api.rafikhan.workers.dev/api/state/'+k+'?t='+Date.now(),{method:'PUT',cache:'no-store',headers:{'content-type':'application/json',authorization:'Bearer '+t},body:JSON.stringify(v)});
    if(!r.ok)throw new Error(r.status===401?'Session expired — please sign out and sign in again, then save.':'Save failed ('+r.status+'). Please try again.');
    window.dispatchEvent(new Event('csw-synced'));
    if(k==='csw-products')fetch('/api/iris/sync',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({products:v})}).catch(()=>{});
  }};
if(typeof window!=='undefined'&&!window.__cswSync){window.__cswSync=1;
  fetch('https://classy-saree-world-api.rafikhan.workers.dev/api/bootstrap?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(!d||!d.products)return;
    const localContent=read('csw-content',null);
    const content={...(d.content||{}),...(localContent?.visit&&!d.content?.visit?{visit:localContent.visit}:{}),...(localContent?.editorial&&!d.content?.editorial?{editorial:localContent.editorial}:{})};
    const map={'csw-products':d.products,'csw-reviews':d.reviews,'csw-coupons':d.coupons,'csw-users':d.users,'csw-leads':d.leads,'csw-content':content,'csw-settings':d.settings,'csw-orders-admin':d.orders};
    for(const k in map){if(map[k]==null)continue;const v=JSON.stringify(map[k]);if(localStorage.getItem(k)!==v)localStorage.setItem(k,v)}
    window.dispatchEvent(new Event('csw-synced'));
  }).catch(()=>{});
}
export const getProducts=()=>{const list=read('csw-products',productsData);return list.map(a=>{const seed=productsData.find(x=>x.id===a.id);return{...seed,...a,badge:a.badge==='New Arrival'?'New':a.badge,price:(a.price==null||a.price==='')?(seed?seed.price:null):Number(a.price)}})};
export const getReviews=()=>read('csw-reviews',DEFAULT_REVIEWS);
export const getContent=()=>{const c=read('csw-content',{});return{...DEFAULT_CONTENT,...c,visit:{...DEFAULT_CONTENT.visit,...(c.visit||{})},editorial:{...DEFAULT_CONTENT.editorial,...(c.editorial||{})}}};
export const getSettings=()=>({...DEFAULT_SETTINGS,...read('csw-settings',{})});
export const getCoupons=()=>read('csw-coupons',DEFAULT_COUPONS);
export const getUsers=()=>read('csw-users',DEFAULT_USERS);
export const getLeads=()=>read('csw-leads',[]);
// Orders: user-placed (csw-orders) + admin-edited overrides (csw-orders-admin) + seed demo
export function getOrders(){
  const mine=read('csw-orders',[]);const edited=read('csw-orders-admin',null);
  if(edited&&edited.length){const ids=new Set(edited.map(o=>o.id));return [...mine.filter(o=>!ids.has(o.id)),...edited]}
  const ids=new Set(mine.map(o=>o.id));return [...mine,...SEED_ORDERS.filter(o=>!ids.has(o.id))];
}
export async function saveOrders(list){await save('csw-orders-admin',list);await save('csw-orders',list.filter(o=>!SEED_ORDERS.some(s=>s.id===o.id)))}
export const normPhone=(p)=>String(p||'').replace(/\D/g,'').replace(/^880/,'0');
export function findOrders(query){
  const q=String(query||'').trim().toLowerCase();if(!q)return[];
  const digits=q.replace(/\D/g,'');
  return getOrders().filter(o=>o.id.toLowerCase()===q||o.id.toLowerCase().includes(q)||(digits.length>=6&&normPhone(o.phone).includes(digits.replace(/^880/,'0'))));
}
export function orderTotals(o){
  const items=o.items||[];const allPriced=items.length&&items.every(i=>i.price!=null&&i.price!=='');
  const subtotal=allPriced?items.reduce((a,i)=>a+Number(i.price)*i.qty,0):null;
  const delivery=Number(o.deliveryCharge||0);const discount=Number(o.discount||0);
  return{subtotal,delivery,discount,total:subtotal==null?null:Math.max(0,subtotal+delivery-discount),allPriced};
}
export function createOrder({name,phone,address,area,items,source='Website',coupon=''}){ 
  const st=getSettings();const coupons=getCoupons();
  const normItems=items.map(i=>({id:i.id,sku:i.sku,name:i.name,color:i.color||'',img:i.img||'',qty:i.qty||1,price:(i.price==null||i.price==='')?null:Number(i.price)}));
  let delivery=area==='Outside Dhaka'?Number(st.outsideDhakaCharge):Number(st.insideDhakaCharge);
  const subtotal=normItems.every(i=>i.price!=null)?normItems.reduce((a,i)=>a+i.price*i.qty,0):null;
  if(st.freeDeliveryOver>0&&subtotal!=null&&subtotal>=st.freeDeliveryOver)delivery=0;
  let discount=0;const cp=coupons.find(c=>c.active&&c.code.toUpperCase()===String(coupon).trim().toUpperCase());
  if(cp){if(cp.type==='free_delivery')delivery=0;else if(subtotal!=null)discount=cp.type==='percent'?Math.round(subtotal*cp.value/100):Number(cp.value)}
  const order={id:'CSW-ORD-'+Date.now().toString().slice(-6),name,phone:normPhone(phone),address,area,items:normItems,status:'Pending confirmation',at:new Date().toISOString(),source,coupon:cp?cp.code:'',deliveryCharge:delivery,discount};
  const mine=read('csw-orders',[]);mine.unshift(order);save('csw-orders',mine);
  if(typeof window!=='undefined')fetch('https://classy-saree-world-api.rafikhan.workers.dev/api/orders',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(order)}).catch(()=>{});
  const edited=read('csw-orders-admin',null);if(edited)save('csw-orders-admin',[order,...edited]).catch(()=>{});
  return order;
}
export const fmtTk=(v)=>v==null?'Price on request':'৳'+Number(v).toLocaleString();
