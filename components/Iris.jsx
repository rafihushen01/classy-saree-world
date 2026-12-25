'use client';
import {useEffect,useRef,useState} from 'react';
import {Sparkles,X,Send,Mic,Volume2,MessageCircle,Pause,Play,Trash2} from 'lucide-react';
import products from '../data/products.json';
import {createOrder,findOrders} from '../lib/csw-store';

const WA='8801334996622';
const waLink=(t)=>`https://wa.me/${WA}?text=${encodeURIComponent(t)}`;

// Iris recipe reuse: persona + adapter over the live catalog (Classy Saree World).
// Grounded answers only from catalog records; price/stock truth never invented.
function answer(q,ctx={}){
  const s=q.toLowerCase();
  try{const adm=JSON.parse(localStorage.getItem('csw-products')||'null');if(adm)products.forEach(p=>{const a=adm.find(x=>x.id===p.id);if(a){p.price=(a.price==null||a.price==='')?p.price:Number(a.price);p.active=a.active!==false}})}catch{}
  const ACT=products.filter(p=>p.active!==false);const byCol=(c)=>ACT.filter(p=>p.collection.toLowerCase().includes(c));const priced=ACT.filter(p=>p.price!=null&&p.price!=='');const within=(amt)=>priced.filter(p=>Number(p.price)<=amt).sort((a,b)=>Number(b.price)-Number(a.price));const closestAbove=(amt)=>priced.filter(p=>Number(p.price)>amt).sort((a,b)=>Number(a.price)-Number(b.price));
  const GUIDE='\n\nBolun to — kar jonno kinchen, ar occasion-ta ki? Shei onujayi perfect-ta sajiye dicchi 🌸';const R=(text,cards,chips)=>({text:text.includes('Bolun to')?text:text+GUIDE,cards:cards||[],chips:chips||['Best seller dekhao','Budget onujayi sajao','Wedding look chai','Wholesale catalogue dao']});
  const parseAmt=(t)=>{const m=t.match(/(\d[\d,]*(?:\.\d+)?)\s*(k|hajar|হাজার|tk|taka|৳|bdt)?/);if(!m)return null;let v=parseFloat(m[1].replace(/,/g,''));if(m[2]==='k'||m[2]==='hajar'||m[2]==='হাজার')v*=1000;return v>=300?Math.round(v):null};
  const budgetAmt=parseAmt(s);
  const UNAVAIL=['jamdani','muslin','tant','cotton','linen','georgette','chiffon','half silk','silk','organza','velvet','net saree','জামদানি','মসলিন','তাঁত','সুতি'];
  const askedType=UNAVAIL.find(t=>s.includes(t));
  if(askedType){
    const amt0=parseAmt(s)||ctx.budget;
    let cards,tier;
    if(amt0){const w=within(amt0);cards=w.length?w:closestAbove(amt0);tier=w.length?`apnar ${amt0.toLocaleString()}tk budget-er moddhe ei ${w.length}ta available type ache`:`${amt0.toLocaleString()}tk-te ekhon kichu nei, tobe shobcheye kachakachi price-e eigula ache`}
    else{cards=[...byCol('khaddi').slice(0,4),...byCol('boutique party').slice(0,4)];tier='amader Boutique Khaddi & Boutique Party available ache'}
    return R(`Dukkhito 🌸 ${askedType} saree ekhon amader running collection-e nei. Tobe ${tier} — price shoho direct pics below 👇\n\nCOD all over Bangladesh.`,cards.slice(0,12),['Budget onujayi sajao','Best seller dekhao','Order korbo kivabe?']);
  }
  const isBudget=/budget|cheap|kom dam|কম দাম|price range|er moddhe|এর মধ্যে|under|within/.test(s)||budgetAmt||(ctx.budget&&/pic|photo|dekhao|show|all|available|ছবি|দেখাও/.test(s));
  if(isBudget){
    const amt=budgetAmt||ctx.budget;
    let cards,tier;
    if(!amt){cards=[...byCol('budget').sort((a,b)=>a.price-b.price).slice(0,6),...byCol('boutique party').slice(0,4)];tier='apnar budget bollei ami exact price range-e sajiye dibo'}
    else{const w=within(amt);if(w.length){cards=w;tier=`apnar ${amt.toLocaleString()}tk budget-er moddhe ${w.length}ta saree ache — price shoho sajiye dilam`}else{cards=closestAbove(amt);tier=`${amt.toLocaleString()}tk budget-e ekhon kichu nei, tobe shobcheye kachakachi price theke sajiye dilam`}}
    const next=amt?[`Aro ${amt.toLocaleString()}tk range-e dekhao`,'Ektu premium dekhao','Order korbo kivabe?','COD ache?']:['Budget Party dekhao','Premium collection dekhao','Wholesale catalogue dao'];
    return R(`Apnar jonno sajiye dilam ✨ ${tier} — direct pics below 👇\n\nProttek card-e price deya ache, COD all over Bangladesh. Card-e tap = full detail, Order button = direct order.`,cards.slice(0,12),next);
  }
  if(/wholesale|পাইকারি|bulk|resell|business/.test(s)) return R(`Yes! Classy Saree World is an authentic imported saree retailer AND wholesaler. 🤝\n\nFor wholesale rates & minimum quantity, message us on WhatsApp — we'll send the latest catalogue with trade prices. Tap the WhatsApp button below, or visit our Mirpur 10 showroom.`,byCol('budget').slice(0,4),['Wholesale catalogue WhatsApp-e dao','Best seller dekhao','Showroom kothay?']);
  if(/deliver|cod|cash|ডেলিভারি|ক্যাশ/.test(s)) return R(`We deliver all over Bangladesh with Cash on Delivery — pay only when the saree reaches your hand. 🚚\n\nOrder here, on WhatsApp (${WA}), or visit the Mirpur 10 showroom.`);
  if(/showroom|address|location|mirpur|ঠিকানা|শোরুম|কোথায়/.test(s)) return R(`Our showroom: Mirpur 10 Metro Station, Metro Pillar No. 242, BFC Restaurant Building, Lift 12, Dhaka. 📍\n\nMobile: 01726245057 · WhatsApp: +${WA}`);
  if(/katan|gadwal/.test(s)) return R(`Our Katan Gadwal collection — direct pics 👇 Price card-ei deya ache, COD available.`,byCol('katan'),['Best seller dekhao','Wedding saree dekhao','Order korbo kivabe?']);
  if(/khaddi/.test(s)) return R(`Boutique Khaddi — soft, premium, festive 🌸 Direct pics 👇 Price card-ei deya ache.`,byCol('khaddi'),['Budget onujayi sajao','Katan Gadwal dekhao','Cash on delivery ache?']);
  if(/wedding|bridal|বিয়ে|festive|eid|ঈদ/.test(s)) return R(`Wedding & festive looks 👑 Direct pics 👇 Price card-ei deya ache, COD available.`,byCol('wedding'),['Party saree dekhao','Best seller dekhao','Order korbo kivabe?']);
  if(/party/.test(s)) return R(`Premium Boutique Party sarees — our signature ✨ Direct pics 👇 Budget party-o niche ache, price card-ei deya ache.`,[...byCol('boutique party'),...byCol('budget').slice(0,4)],['Budget onujayi sajao','Wedding saree dekhao','Order korbo kivabe?']);
  if(/exchange|return|refund|change/.test(s)) return R(`If a saree doesn't feel right, talk to us — a recent customer shared that we happily exchanged her saree. That's the Classy promise. 💛 Message us on WhatsApp with your order details.`);
  if(/price|dam|দাম|কত|taka|cost|pic|photo|dekhao|show|ছবি|দেখাও|saree|শাড়ি/.test(s)){
    const hits=ACT.filter(p=>(p.name+' '+p.collection+' '+p.color+' '+p.sku).toLowerCase().split(/[\s&]+/).some(w=>w.length>3&&s.includes(w)));
    const cards=hits.length?hits.slice(0,10):[...byCol('budget'),...byCol('boutique party').slice(0,4)];
    return R(`Direct product pics 👇 Card-e tap korlei full detail. Price card-ei deya ache — COD all over Bangladesh.`,cards,['Aro saree dekhao','Budget onujayi sajao','Order korbo kivabe?','Wholesale price?']);
  }
  if(/hello|hi|assalamu|হ্যালো|hey/.test(s)) return R(`Assalamu alaikum, Mam. 🌸 I'm Iris. ${ACT.length} running imported sarees — party, katan, khaddi, budget & wedding. Budget ba style bolun, direct pic dekhacchi 👇`,byCol('boutique party').slice(0,4));
  if(/order|buy|kinbo|কিনবো/.test(s)) return R(`Ordering easy: card-e tap → detail page, ba WhatsApp button-e direct order. Price confirm WhatsApp-e, pay cash on delivery 🚚`,byCol('budget').slice(0,4));
  if(/who are you|tumi ke|আপনি কে|your name|tomar naam|iris ke/.test(s)) return R(`Assalamu alaikum, Mam. 🌸 Ami Iris — Classy Saree World-er AI Agent. Ami apnake budget, occasion ar pochondo onujayi perfect saree khuje dite pari, wholesale/COD/showroom niyeo guide kori. Manusher motoi bujhe answer dei, price card-ei dekhte parben, order-o ami kore dite pari.`,byCol('boutique party').slice(0,4),['Best seller dekhao','Budget onujayi sajao','Wedding look chai']);
  if(/how are you|kemon acho|কেমন আছো/.test(s)) return R(`Alhamdulillah, Mam, ami bhalo achi 🌸 Apni kemon achen? Ajke ki nijer jonno saree khujchen, naki karo jonno gift?`,byCol('boutique party').slice(0,4));
  if(/thank|dhonnobad|ধন্যবাদ|shukriya/.test(s)) return R(`Apnakeo onek dhonnobad, Mam 💛 Classy Saree World-er upor astha rakhar jonno. Aro kichu dekhte chaile bolun, ami sajiye dicchi.`,byCol('budget').slice(0,4));
  if(/what.*(saree|fabric)|saree.*(ki|what)|history|tradition|সংস্কৃতি/.test(s)) return R(`Saree holo amader oitihyer shobcheye sundor porichoy, Mam 🌸 Ekta unstitched lomba kapor, kintu drape-er bhongitei prottek narir alada soundorjo fute othe. Classy-te amra imported boutique, katan gadwal ar khaddi collection rakhi — prottek occasion-er jonno alada.`,byCol('katan').slice(0,4),['Katan Gadwal dekhao','Wedding look chai','Budget onujayi sajao']);
  return R(`Assalamu alaikum, Mam. 🌸 I'd love to help! 🌸 Budget ba style bolun — direct saree pics dekhacchi. Wholesale, COD, showroom niyeo ask korte paren.`,byCol('budget').slice(0,4));
}
const CHIPS=['Best seller dekhao','Budget onujayi sajao','Wedding look chai','Wholesale catalogue dao','Order track korbo'];
const bnNum=(t)=>String(t).replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));
const ORD={first:1,prothom:1,'1st':1,second:2,ditiyo:2,'2nd':2,third:3,tritiyo:3,'3rd':3,fourth:4,'4th':4,fifth:5,'5th':5,sixth:6,'6th':6,seventh:7,'7th':7,eighth:8,'8th':8,ninth:9,'9th':9,tenth:10,'10th':10};
const COLORS={lal:'Crimson Red',red:'Crimson Red',kalo:'Black',black:'Black',nil:'Royal Blue',blue:'Sky Blue',sobuj:'Emerald Green',green:'Emerald Green',holud:'Golden Yellow',yellow:'Golden Yellow',golapi:'Pink',pink:'Pink',beguni:'Royal Purple',purple:'Royal Purple',komola:'Amber Orange',orange:'Amber Orange',teal:'Teal'};
function liveProducts(){try{const adm=JSON.parse(localStorage.getItem('csw-products')||'null');if(adm)return adm.map(a=>{const seed=products.find(x=>x.id===a.id);return{...seed,...a,price:(a.price==null||a.price==='')?(seed?seed.price:null):Number(a.price)}})}catch{}return products}
function parseOrderItems(raw,lastCards){
  const s=bnNum(raw.toLowerCase());const ACT=liveProducts().filter(p=>p.active!==false);
  const pool=lastCards&&lastCards.length?lastCards:ACT;
  let qty=1;const qm=s.match(/(\d+)\s*(pis|piece|pcs|piece kore)/);if(qm)qty=Math.min(20,parseInt(qm[1]));
  const skuM=s.match(/csw[-\s]?0*(\d{1,3})/);if(skuM){const p=ACT.find(x=>x.id===parseInt(skuM[1]));if(p)return[{...p,qty}]}
  const eiN=s.match(/(?:ei|egula|eigula|these|this)\s*(\d+)\s*(ta|ti|gula)?/);
  if(eiN&&pool.length){const n=Math.min(parseInt(eiN[1]),pool.length,12);if(n>=1)return pool.slice(0,n).map(p=>({...p,qty:1}))}
  for(const[w,n]of Object.entries(ORD)){if(new RegExp(`\\b${w}\\b`).test(s)&&pool[n-1]){const q2=s.match(/(\d+)\s*(ta|ti)\b/);return[{...pool[n-1],qty:qm?qty:(q2?Math.min(20,parseInt(q2[1])):1)}]}}
  const numTa=s.match(/(\d+)\s*(number|no\.?|nmbr)\s*(ta|ti|saree)?/);if(numTa&&pool[parseInt(numTa[1])-1])return[{...pool[parseInt(numTa[1])-1],qty}];
  if(/\b(sesh|last|shesh)\b/.test(s)&&pool.length)return[{...pool[pool.length-1],qty}];
  if(/(ei ta|eta|eita|this one|oi ta|oita)/.test(s)&&pool.length)return[{...pool[0],qty}];
  // name / collection / colour match — shown cards first, then full catalog
  const colKey=['katan','gadwal','khaddi','budget','wedding','bridal','premium','party'].find(k=>s.includes(k));
  const colorKey=Object.keys(COLORS).find(k=>new RegExp(`\\b${k}\\b`).test(s));
  const match=(list)=>list.filter(p=>(!colKey||(p.collection+' '+p.name).toLowerCase().includes(colKey))&&(!colorKey||p.color.toLowerCase().includes(COLORS[colorKey].split(' ').pop().toLowerCase())||p.color===COLORS[colorKey]));
  if(colKey||colorKey){const inPool=match(pool);if(inPool.length)return[{...inPool[0],qty}];const inAll=match(ACT);if(inAll.length)return[{...inAll[0],qty}]}
  const words=s.split(/[^a-z]+/).filter(w=>w.length>3);
  const named=ACT.find(p=>words.some(w=>p.name.toLowerCase().includes(w)&&!['saree','order','diye','deyo','debo'].includes(w)));
  if(named&&(colKey||colorKey))return[{...named,qty}];
  return null;
}
const isOrderIntent=(s)=>/(order|kinbo|kinte chai|kine|nibo|nite chai|buy|book kor|confirm kor|diye deo|diye dao|diye den|pathao|pathiye|lagbe)/.test(bnNum(s.toLowerCase()));
function extractInfo(raw,data){
  const t=bnNum(raw);const d={...data};
  const ph=t.match(/(?:\+?880|0)1[3-9]\d{8}/);if(ph)d.phone=ph[0];
  const nm=t.match(/(?:amar nam|amar naam|my name is|name|naam|nam)\s*[:\-]?\s*([A-Za-z\u0980-\u09FF][A-Za-z\u0980-\u09FF .]{2,38})/i);
  if(nm&&!/saree|order/i.test(nm[1]))d.name=nm[1].trim().replace(/\s+(phone|mobile|address|thikana).*$/i,'');
  const ad=t.match(/(?:address|thikana|ঠিকানা)\s*[:\-]?\s*(.+)/i);if(ad)d.address=ad[1].trim();
  if(/inside dhaka|dhakar vitore|ঢাকার ভিতরে/.test(t.toLowerCase()))d.area='Inside Dhaka';
  else if(/outside dhaka|dhakar baire|ঢাকার বাইরে/.test(t.toLowerCase()))d.area='Outside Dhaka';
  else if(d.address&&/dhaka|ঢাকা/i.test(d.address))d.area='Inside Dhaka';
  else if(d.address&&/(chattogram|chittagong|sylhet|khulna|rajshahi|barishal|rangpur|mymensingh|comilla|cumilla|narayanganj|gazipur)/i.test(d.address))d.area='Outside Dhaka';
  return d;
}
const missingField=(d)=>!d.name?'name':!d.phone?'phone':!d.address?'address':!d.area?'area':null;
const ASK={name:`Order confirm korte kichu info lagbe, Mam 🌸\n\n1) Apnar full name ta bolun?`,phone:`Dhonnobad 🌸\n\n2) Mobile / WhatsApp number ta din (01XXXXXXXXX) — ei number-ei price confirm + delivery update jabe.`,address:`Perfect 🌸\n\n3) Full delivery address din — house, road, area, district.`,area:`Last ekta 🌸 Delivery zone konta?\n\nInside Dhaka naki Outside Dhaka?`};

export default function Iris(){
  const [open,setOpen]=useState(false);
  const [msgs,setMsgs]=useState([{from:'bot',text:`Assalamu alaikum, Mam. 🌸 I'm Iris, your Classy Saree World AI Agent. ${products.length} running imported sarees, COD all over Bangladesh. Ki dhoroner saree khujchen? Pochondo hole bolben "ei ta order diye deo" — ami-i order kore dibo.`}]);
  const [chips,setChips]=useState(CHIPS); const [input,setInput]=useState(''); const [typing,setTyping]=useState(false);
  const [listening,setListening]=useState(false); const [recState,setRecState]=useState('idle'); const [transcript,setTranscript]=useState(''); const [recSecs,setRecSecs]=useState(0); const [bars,setBars]=useState(()=>Array(24).fill(6)); const recStateRef=useRef('idle'); const finalRef=useRef(''); const timerRef=useRef(null); const mediaRef=useRef(null); const recModeRef=useRef('sr'); const noticeRef=useRef({key:'',at:0}); const [transcribing,setTranscribing]=useState(false); const [voiceReply,setVoiceReply]=useState(false); const [lang,setLang]=useState('bn-BD');
  const ctxRef=useRef({}); const lastCardsRef=useRef([]); const pendingRef=useRef(null); const boxRef=useRef(null); const recRef=useRef(null);
  useEffect(()=>{boxRef.current?.scrollTo({top:1e6,behavior:'smooth'})},[msgs,typing,open]);
  const speak=(text)=>{
    if(!window.speechSynthesis)return;speechSynthesis.cancel();
    const clean=text.replace(/https?:\/\/\S+/g,'').replace(/[^\p{L}\p{N} .,!?%৳\-]/gu,' ').replace(/\s+/g,' ').slice(0,600);
    const u=new SpeechSynthesisUtterance(clean);u.lang=lang;u.rate=1;
    const v=speechSynthesis.getVoices().find(x=>x.lang&&x.lang.toLowerCase().startsWith(lang.slice(0,2)))||speechSynthesis.getVoices().find(x=>/female|zira|aria|samantha/i.test(x.name));
    if(v)u.voice=v;speechSynthesis.speak(u);
  };
  const botSay=(text,extra={})=>{setMsgs(ms=>(ms.length&&ms[ms.length-1].from==='bot'&&ms[ms.length-1].text===text)?ms:[...ms,{from:'bot',text,...extra}]);if(extra.cards&&extra.cards.length)lastCardsRef.current=extra.cards;if(extra.chips)setChips(extra.chips);if(voiceReply)speak(text)};
  const askNext=(pend)=>{
    const miss=missingField(pend.data);
    if(miss){botSay(ASK[miss],{chips:miss==='area'?['Inside Dhaka','Outside Dhaka']:['Cancel order']});return}
    pend.step='confirm';
    const lines=pend.items.map(i=>`• ${i.name} (${i.sku} · ${i.color}) ×${i.qty} — ${i.price?'৳'+Number(i.price).toLocaleString():'Price on request'}`).join('\n');
    botSay(`Order summary, Mam 🌸\n\n${lines}\n\nName: ${pend.data.name}\nPhone: ${pend.data.phone}\nAddress: ${pend.data.address} (${pend.data.area})\nPayment: Cash on Delivery\n\nShob thik thakle "Confirm order" bolun — ami order place kore invoice diye dicchi.`,{cards:pend.items,chips:['Confirm order','Change info','Cancel order']});
  };
  const startOrder=(items,rawText)=>{
    const pend={items,data:extractInfo(rawText||'',{}),step:'collect'};pendingRef.current=pend;
    const lines=items.map(i=>`• ${i.name} (${i.sku}) ×${i.qty}`).join('\n');
    botSay(`Great choice, Mam! ✨ Ei ${items.length>1?items.length+'ta':'saree-ta'} order korchi:\n\n${lines}`,{cards:items});
    setTimeout(()=>askNext(pend),350);
  };
  const handle=(raw)=>{
    const t=raw.trim();const s=bnNum(t.toLowerCase());const pend=pendingRef.current;
    if(pend&&pend.step==='track'){
      pendingRef.current=null;const found=findOrders(t);
      if(!found.length){botSay(`Dukkhito Mam, "${t}" diye kono order pelam na 🌸 Number/Order ID check kore abar bolun, othoba WhatsApp-e message korun.`,{chips:['Order track korbo','Best seller dekhao']});return}
      const o=found[0];
      botSay(`Peyechi, Mam 🌸\n\nOrder: ${o.id}\nStatus: ${o.status}\nItems: ${o.items.map(i=>`${i.sku} ×${i.qty}`).join(', ')}\nDeliver to: ${o.name}, ${o.address}\n\nNiche invoice print + full tracking link dilam 👇`,{links:[{label:'Invoice / Print',href:`/invoice/${o.id}`},{label:'Full Tracking',href:`/track?q=${o.id}`}],chips:['Best seller dekhao','Aro order korbo']});
      return;
    }
    if(pend&&(pend.step==='collect'||pend.step==='confirm')){
      if(/cancel|batil|বাদ|thak lagbe na/.test(s)){pendingRef.current=null;botSay(`Thik ache, Mam 🌸 Order cancel kore dilam. Aro kichu dekhben?`,{chips:CHIPS});return}
      if(pend.step==='confirm'){
        if(/change|bodla|edit|vul|bhul/.test(s)){pend.step='collect';pend.data={};botSay(`Obosshoi, Mam 🌸 Notun kore info nin — prothome full name ta bolun?`,{chips:['Cancel order']});return}
        if(/confirm|yes|ha\b|hya|ok|thik ache|place|diye deo|diye dao|order koro/.test(s)){
          const o=createOrder({...pend.data,items:pend.items,source:'Iris AI Agent'});pendingRef.current=null;
          botSay(`Alhamdulillah, Mam! 🎉 Order place hoye geche.\n\nOrder ID: ${o.id}\n${o.items.map(i=>`• ${i.name} (${i.sku}) ×${i.qty}`).join('\n')}\nDelivery charge: ৳${o.deliveryCharge} (${o.area})\nPayment: Cash on Delivery\n\nAmader team ${o.phone} number-e call/WhatsApp kore final price confirm korbe. Apnar invoice automatically ready kore dilam — niche tap korei print/download korte parben. Phone number ba Order ID diye jekono somoy track-o korte parben 🌸`,
            {cards:o.items.map(i=>({...i,id:i.id||1})),links:[{label:'🧾 View My Invoice',href:`/invoice/${o.id}?new=1`},{label:'Track My Order',href:`/track?q=${o.id}`},{label:'Confirm on WhatsApp',href:waLink(`Assalamu alaikum! Iris diye order korechi, Order ID: ${o.id}`),external:true}],chips:['Aro saree dekhao','Order track korbo','Wholesale catalogue dao']});
          return;
        }
        botSay(`Mam, "Confirm order" bollei place kore dicchi 🌸 Naki kichu change korben?`,{chips:['Confirm order','Change info','Cancel order']});return;
      }
      // collect step
      let d=extractInfo(t,pend.data);
      const missBefore=missingField(pend.data);
      if(missBefore==='name'&&!d.name&&t.length>=3&&!/order|saree/.test(s))d.name=t.replace(/^(amar nam|my name is)\s*/i,'').trim();
      if(missBefore==='address'&&!d.address&&t.length>=8){d.address=t;if(/dhaka|ঢাকা/i.test(t))d.area='Inside Dhaka';else if(/(chattogram|sylhet|khulna|rajshahi|barishal|rangpur|mymensingh|cumilla|narayanganj|gazipur)/i.test(t))d.area='Outside Dhaka'}
      if(missBefore==='area'){if(/inside|vitore|dhaka/.test(s)&&!/outside|baire/.test(s))d.area='Inside Dhaka';else if(/outside|baire/.test(s))d.area='Outside Dhaka'}
      pend.data=d;
      if(missBefore==='phone'&&!d.phone){botSay(`Mam, number-ta thik mone hocche na 🌸 11 digit-er mobile number din — jemon 017XXXXXXXX.`,{chips:['Cancel order']});return}
      askNext(pend);return;
    }
    if(/(track|tracking|order.*(kothay|status|update)|amar order)/.test(s)){
      const inline=t.match(/csw[-\s]?ord[-\s]?\d+/i)||t.match(/(?:\+?880|0)1[3-9]\d{8}/);
      if(inline){pendingRef.current={step:'track'};handle(inline[0]);return}
      pendingRef.current={step:'track'};
      botSay(`Obosshoi, Mam 🌸 Apnar mobile number othoba Order ID ta bolun — ami status dekhiye dicchi.`,{chips:['Cancel']});return;
    }
    if(isOrderIntent(s)){
      const items=parseOrderItems(t,lastCardsRef.current);
      if(items&&items.length){startOrder(items,t);return}
      const r=answer(t,ctxRef.current);botSay(`Kon saree-ta order korben, Mam? 🌸 Niche pics dilam — "first ta order diye deo", "ei 2ta order diye deo" ba naam/SKU bollei hobe 👇`,{cards:r.cards&&r.cards.length?r.cards:liveProducts().filter(p=>p.active!==false).slice(0,6),chips:['First ta order diye deo','Ei 2ta order diye deo','Best seller dekhao']});return;
    }
    const r=answer(t,ctxRef.current);botSay(r.text,{cards:r.cards,chips:r.chips});
  };
  const send=(text)=>{
    const t=(text||input).trim(); if(!t)return;
    setMsgs(m=>[...m,{from:'me',text:t}]); setInput(''); setTyping(true);
    const m=bnNum(t.toLowerCase()).match(/(\d[\d,]*(?:\.\d+)?)\s*(k|hajar|tk|taka|৳|bdt)?/); if(m){let v=parseFloat(m[1].replace(/,/g,'')); if(m[2]==='k'||m[2]==='hajar')v*=1000; if(v>=300)ctxRef.current.budget=Math.round(v)}
    setTimeout(()=>{setTyping(false);handle(t)},500);
  };
  const setRec=(v)=>{recStateRef.current=v;setRecState(v);setListening(v==='recording')};
  const stopTimer=()=>{if(timerRef.current){clearInterval(timerRef.current);timerRef.current=null}};
  const startTimer=()=>{stopTimer();let base=0;setRecSecs(x=>{base=x;return x});const t0=Date.now();timerRef.current=setInterval(()=>{setRecSecs(base+Math.floor((Date.now()-t0)/1000));setBars(Array.from({length:24},(_,i)=>5+Math.round(Math.abs(Math.sin(Date.now()/180+i*0.9))*16+Math.random()*7)))},140)};
  const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const notifyOnce=(key,text)=>{const now=Date.now();if(noticeRef.current.key===key&&now-noticeRef.current.at<60000)return;noticeRef.current={key,at:now};botSay(text)};
  const permissionMsg=()=>isIOS()
    ?`Mam, microphone permission off ache 🌸 iPhone-e: Settings → Safari → Microphone → Allow korun, othoba address bar-er "aA" → Website Settings → Microphone → Allow. Tarpor mic-e abar tap korun. Chaile likheo bolte paren.`
    :`Mam, microphone permission lagbe 🌸 Browser-er address bar-e lock/site icon → Microphone → Allow kore mic-e abar tap korun. Chaile likheo bolte paren.`;
  const stopTracks=()=>{try{mediaRef.current?.stream?.getTracks().forEach(t=>t.stop())}catch{}};
  // iOS Safari: SpeechRecognition is unreliable (service-not-allowed loop) ->
  // record real audio with MediaRecorder, backend Whisper extracts the text.
  const startMediaRec=async()=>{
    if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){
      notifyOnce('no-voice',`Mam, ei browser-e voice record support kore na 🌸 Likhe bolun, othoba WhatsApp-e voice pathan.`);return}
    let stream;
    try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}
    catch(e){setRec('idle');notifyOnce('mic-denied',e&&e.name==='NotFoundError'?`Mam, microphone pawa jacche na 🌸 Device-e mic check kore abar try korun, othoba likhe bolun.`:permissionMsg());return}
    const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg'].find(m=>{try{return MediaRecorder.isTypeSupported(m)}catch{return false}})||'';
    const rec=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);
    mediaRef.current={stream,rec,chunks:[],mime:rec.mimeType||mime||'audio/mp4',discard:false};
    rec.ondataavailable=(e)=>{if(e.data&&e.data.size)mediaRef.current.chunks.push(e.data)};
    rec.onstop=async()=>{
      stopTracks();const m=mediaRef.current;mediaRef.current=null;
      if(!m||m.discard)return;
      const blob=new Blob(m.chunks,{type:m.mime});
      if(blob.size<800){notifyOnce('too-short',`Mam, voice-ta khub choto shunlam 🌸 Mic-e tap kore ektu lomba kore bolun.`);return}
      setTranscribing(true);
      try{
        const r=await fetch('/api/transcribe',{method:'POST',headers:{'content-type':m.mime,'x-iris-lang':lang.slice(0,2)},body:blob});
        const d=await r.json().catch(()=>({}));
        if(r.ok&&d.text&&d.text.trim()){setTranscribing(false);send(d.text.trim());return}
        throw new Error(d.error||'transcribe failed');
      }catch{
        setTranscribing(false);
        notifyOnce('transcribe-fail',`Dukkhito Mam, voice-ta bujhte parlam na 🌸 Abar bolun, othoba likhe bolun — ami ekhanei achi.`);
      }
    };
    recModeRef.current='mr';setRec('recording');startTimer();rec.start(250);
  };
  const startRec=()=>{
    // Never use SpeechRecognition on iOS — it loops permission errors there.
    if(isIOS()||!(window.SpeechRecognition||window.webkitSpeechRecognition)){startMediaRec();return}
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    const r=new SR();recRef.current=r;r.lang=lang;r.interimResults=true;r.continuous=true;r.maxAlternatives=1;
    let hadError=false;
    r.onresult=(e)=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)finalRef.current=(finalRef.current+' '+t).trim();else interim+=t}setTranscript((finalRef.current+' '+interim).trim())};
    r.onerror=(e)=>{
      hadError=true;
      if(e.error==='not-allowed'||e.error==='service-not-allowed'){cancelRec();notifyOnce('mic-denied',permissionMsg())}
      else if(e.error==='network'){cancelRec();notifyOnce('voice-network',`Mam, voice service-e connect hocche na 🌸 Likhe bolun, othoba ektu pore abar try korun.`)}
      else if(recStateRef.current==='recording'){stopTimer();setRec('paused')}
    };
    // No auto-restart: restarting on end is what looped the permission message.
    r.onend=()=>{if(!hadError&&recStateRef.current==='recording'){stopTimer();setRec('paused')}};
    recModeRef.current='sr';setRec('recording');startTimer();
    try{r.start()}catch{stopTimer();setRec('paused')}
  };
  const listen=()=>{if(recStateRef.current!=='idle'||transcribing)return;finalRef.current='';setTranscript('');setRecSecs(0);startRec()};
  const pauseRec=()=>{
    if(recModeRef.current==='mr'){try{mediaRef.current?.rec?.pause()}catch{}}
    else{try{recRef.current?.stop()}catch{}}
    stopTimer();setRec('paused')};
  const resumeRec=()=>{
    if(recModeRef.current==='mr'&&mediaRef.current?.rec?.state==='paused'){
      try{mediaRef.current.rec.resume()}catch{}setRec('recording');startTimer();return}
    startRec()};
  const cancelRec=()=>{
    if(mediaRef.current){mediaRef.current.discard=true;try{mediaRef.current.rec.stop()}catch{}stopTracks();mediaRef.current=null}
    try{recRef.current?.stop()}catch{}
    stopTimer();finalRef.current='';setTranscript('');setRecSecs(0);setBars(Array(24).fill(6));setRec('idle')};
  const canSendVoice=recModeRef.current==='mr'?recSecs>=1:!!transcript.trim();
  const sendVoice=()=>{
    if(recModeRef.current==='mr'){
      const m=mediaRef.current;if(!m||recSecs<1)return;
      stopTimer();setRec('idle');setRecSecs(0);setBars(Array(24).fill(6));
      try{m.rec.stop()}catch{stopTracks();mediaRef.current=null}
      return}
    const t=transcript.trim();if(!t)return;cancelRec();send(t)};
  const mmss=(x)=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0');
  if(!open) return(<button className="iris-launch" onClick={()=>setOpen(true)} aria-label="Chat with Iris">
    <span style={{width:38,height:38,borderRadius:'50%',background:'linear-gradient(135deg,#e8c766,#a8841a)',display:'grid',placeItems:'center',color:'#1a1405'}}><Sparkles size={20}/></span>
    Ask Iris</button>);
  return(<div className="iris-panel" role="dialog" aria-label="Iris AI Agent">
    <div style={{background:'var(--black)',color:'#fff',padding:'14px 16px',display:'flex',alignItems:'center',gap:10}}>
      <img src="/brand/logo.jpg" alt="Classy Saree World" style={{width:42,height:42,borderRadius:'50%',objectFit:'cover',border:'2px solid var(--gold)',flex:'none'}}/>
      <div style={{flex:1,minWidth:0}}><div className="serif" style={{fontSize:18,fontWeight:700}}>Iris <span style={{color:'var(--gold2)',fontSize:12.5}}>· AI Agent</span></div>
      <div style={{fontSize:12,opacity:.8,display:'flex',alignItems:'center',gap:6}}><span style={{width:8,height:8,borderRadius:'50%',background:'#2ecc71'}}/>{transcribing?'Voice bujhchi… 🎧':listening?'Shunchi… bolun 🎙️':'Classy Saree World · online'}</div></div>
      <button onClick={()=>setLang(lang==='bn-BD'?'en-US':'bn-BD')} aria-label="Voice language" title="Voice language Bangla/English" style={{background:'#2a2113',color:'#e8c766',border:'1px solid #57451c',borderRadius:999,padding:'7px 10px',fontWeight:900,fontSize:11.5,flex:'none'}}>{lang==='bn-BD'?'বাংলা':'EN'}</button>
      <button className="iconbtn" style={{background:voiceReply?'#e8c766':'#2a2113',color:voiceReply?'#1a1405':'#e8c766',border:'1px solid #57451c',width:38,height:38}} onClick={()=>{const v=!voiceReply;setVoiceReply(v);if(!v&&window.speechSynthesis)speechSynthesis.cancel();if(v)setTimeout(()=>speak('Assalamu alaikum Mam, voice reply on kore dilam.'),50)}} aria-label="Voice reply on/off" title="Voice reply"><Volume2 size={17}/></button>
      <button className="iconbtn" style={{background:'#2a2113',color:'#fff',border:'1px solid #57451c',width:38,height:38}} onClick={()=>{cancelRec();setOpen(false);if(window.speechSynthesis)speechSynthesis.cancel()}} aria-label="Close"><X size={17}/></button>
    </div>
    <div ref={boxRef} style={{flex:1,overflowY:'auto',padding:16,display:'flex',flexDirection:'column',gap:10,background:'#fffdf7'}}>
      {msgs.map((m,i)=><div key={i} style={{display:'flex',flexDirection:'column',gap:8,alignSelf:m.from==='me'?'flex-end':'flex-start',maxWidth:m.cards&&m.cards.length?'100%':'86%',width:m.cards&&m.cards.length?'100%':'auto'}}>
        <div className={`msg ${m.from}`} style={{maxWidth:'100%'}}>{m.text}</div>
        {m.links&&<div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{m.links.map(l=><a key={l.label} href={l.href} {...(l.external?{target:'_blank',rel:'noreferrer'}:{})} style={{background:'var(--black)',color:'var(--gold2)',fontWeight:800,fontSize:12.5,padding:'10px 15px',borderRadius:999}}>{l.label}</a>)}</div>}
        {m.cards&&m.cards.length>0&&<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,width:'100%'}}>
          {m.cards.map(p=><div key={p.sku} style={{background:'#fff',border:'1px solid var(--line)',borderRadius:12,overflow:'hidden'}}>
            <a href={`/product/${p.id}`}><img src={p.img} alt={p.name} loading="lazy" style={{width:'100%',aspectRatio:'3/4',objectFit:'cover',display:'block'}}/></a>
            <div style={{padding:'8px 10px'}}>
              <a href={`/product/${p.id}`} style={{fontWeight:800,fontSize:13,lineHeight:1.3,display:'block',color:'var(--black)'}}>{p.name}</a>
              <div style={{fontSize:11.5,opacity:.7,margin:'2px 0'}}>{p.sku} · {p.color}{p.qty>1?` · ×${p.qty}`:''}</div>
              <div style={{fontSize:12.5,fontWeight:800,margin:'0 0 7px'}}>{p.price?('৳'+Number(p.price).toLocaleString()):'Price on request'}</div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6}}>
                <a href={`/product/${p.id}`} style={{textAlign:'center',background:'#fff',border:'1px solid var(--black)',color:'var(--black)',fontSize:11.5,fontWeight:800,padding:'7px 3px',borderRadius:8}}>View</a>
                <button onClick={()=>{setMsgs(ms=>[...ms,{from:'me',text:`Ei ta order diye deo (${p.sku})`}]);setTyping(true);setTimeout(()=>{setTyping(false);startOrder([{...p,qty:1}],'')},450)}} style={{background:'var(--black)',color:'var(--gold2)',fontSize:11.5,fontWeight:800,padding:'7px 3px',borderRadius:8}}>Order</button>
                <a href={waLink(`Assalamu alaikum! I want this saree: ${p.name} (${p.sku}, ${p.color}). Price please.`)} target="_blank" rel="noreferrer" style={{gridColumn:'1/-1',textAlign:'center',background:'#1faa55',color:'#fff',fontSize:11.5,fontWeight:800,padding:'7px 3px',borderRadius:8}}>WhatsApp</a>
              </div>
            </div>
          </div>)}
        </div>}
      </div>)}
      {typing&&<div className="msg bot">Iris is typing…</div>}
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:4}}>{chips.map(c=><button key={c} className="chip" style={{fontSize:12.5,padding:'7px 13px'}} onClick={()=>send(c)}>{c}</button>)}</div>
    </div>
    {transcribing&&<div style={{padding:'8px 16px 0',fontSize:13.5,color:'#333',background:'#fff',fontWeight:700}}>🎧 Voice shune text banacchi…</div>}
    {recState!=='idle'&&transcript&&<div style={{padding:'8px 16px 0',fontSize:13.5,color:'#333',background:'#fff'}}><span style={{opacity:.55,fontWeight:700}}>Voice: </span>{transcript}</div>}
    <div style={{padding:12,borderTop:'1px solid var(--line)',display:'flex',gap:8,alignItems:'center',background:recState!=='idle'?'#f0f2f5':'#fff'}}>
      {recState==='idle'?<>
      <button className="iconbtn" onClick={listen} aria-label="Voice record" title={`Voice record (${lang==='bn-BD'?'Bangla':'English'})`} style={{background:'#00a884',color:'#fff',borderColor:'#00a884',flex:'none'}}><Mic size={18}/></button>
      <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Bolun ba likhun — saree, order, track…" style={{borderRadius:999,minWidth:0,flex:1}}/>
      <button className="iconbtn" style={{background:input.trim()?'#00a884':'var(--black)',color:'#fff',flex:'none',opacity:input.trim()?1:.45}} onClick={()=>send()} aria-label="Send" disabled={!input.trim()}><Send size={18}/></button>
      </>:<>
      <button className="iconbtn" onClick={cancelRec} aria-label="Cancel recording" title="Cancel" style={{background:'#fff',color:'#c0392b',borderColor:'#ddd',flex:'none'}}><Trash2 size={18}/></button>
      <div style={{flex:1,minWidth:0,display:'flex',alignItems:'center',gap:8,background:'#fff',borderRadius:999,padding:'8px 14px'}}>
        <span style={{width:10,height:10,borderRadius:'50%',background:'#e53935',flex:'none',animation:recState==='recording'?'pulseDot 1s infinite':'none'}}/>
        <span style={{fontVariantNumeric:'tabular-nums',fontWeight:800,fontSize:13.5,flex:'none'}}>{mmss(recSecs)}</span>
        <span style={{flex:1,display:'flex',alignItems:'center',gap:2,height:28,overflow:'hidden'}}>{bars.map((h,i)=><span key={i} style={{width:3,height:h,borderRadius:3,background:recState==='recording'?'#00a884':'#b9c4c0',flex:'none',transition:'height .14s'}}/>)}</span>
        <span style={{fontSize:11.5,opacity:.6,fontWeight:700,flex:'none'}}>{recState==='recording'?'Recording…':'Paused'}</span>
      </div>
      {recState==='recording'
        ?<button className="iconbtn" onClick={pauseRec} aria-label="Pause recording" title="Pause" style={{background:'#fff',color:'#111',borderColor:'#ddd',flex:'none'}}><Pause size={18}/></button>
        :<button className="iconbtn" onClick={resumeRec} aria-label="Resume recording" title="Resume" style={{background:'#fff',color:'#00a884',borderColor:'#ddd',flex:'none'}}><Play size={18}/></button>}
      <button className="iconbtn" onClick={sendVoice} aria-label="Send voice message" title={canSendVoice?'Send':'Bolun, tarpor send hobe'} disabled={!canSendVoice} style={{background:canSendVoice?'#00a884':'#b9c4c0',color:'#fff',borderColor:'transparent',flex:'none',opacity:canSendVoice?1:.6}}><Send size={18}/></button>
      </>}
    </div>
    <a href={waLink('Assalamu alaikum! I want to know about your sarees.')} target="_blank" rel="noreferrer" style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8,background:'#1faa55',color:'#fff',fontWeight:800,padding:13}}><MessageCircle size={18}/> Continue on WhatsApp</a>
  </div>);
}
