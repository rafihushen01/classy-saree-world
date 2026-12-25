'use client';
import {useEffect,useRef,useState} from 'react';
import {Sparkles,X,Send,Mic,Volume2,MessageCircle,Pause,Play,Trash2,ImagePlus} from 'lucide-react';
import {extractImageFeatures} from '../lib/iris-image-search';
import products from '../data/products.json';
import {createOrder,findOrders} from '../lib/csw-store';
import {useLang,tr,getLang,setLang,statusName} from '../lib/lang';

const IRIS_AVATAR='data:image/webp;base64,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';
const WA='8801334996622';
const waLink=(t)=>`https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const greet=(lang)=>tr(lang,'Assalamu alaikum, Mam.','আসসালামু আলাইকুম, ম্যাম।');
const defaultChips=(lang)=>tr(lang,
  ['Show best sellers','Suggest by budget','📷 Search by photo','I want a wedding look','Send wholesale catalogue','Track my order'],
  ['সেরা বিক্রিত শাড়ি দেখাও','বাজেট অনুযায়ী সাজাও','📷 ছবি দিয়ে খুঁজুন','বিয়ের লুক চাই','পাইকারি ক্যাটালগ দিন','অর্ডার ট্র্যাক করব']);
const areaLabel=(lang,a)=>a==='Inside Dhaka'?tr(lang,'Inside Dhaka','ঢাকার ভিতরে'):a==='Outside Dhaka'?tr(lang,'Outside Dhaka','ঢাকার বাইরে'):a;

// Iris recipe reuse: persona + adapter over the live catalog (Classy Saree World).
// Grounded answers only from catalog records; price/stock truth never invented.
// Output follows site language only: full English or full Bangla script.
// Input parsing below still accepts English, Bangla script and Roman Bangla.
function answer(q,ctx={},lang=getLang()){
  const T=(en,bn)=>tr(lang,en,bn);
  const s=String(q).toLowerCase().replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));
  const ACT=liveProducts().filter(p=>p.active!==false);const byCol=(c)=>ACT.filter(p=>p.collection.toLowerCase().includes(c));const priced=ACT.filter(p=>p.price!=null&&p.price!=='');const within=(amt)=>priced.filter(p=>Number(p.price)<=amt).sort((a,b)=>Number(b.price)-Number(a.price));const closestAbove=(amt)=>priced.filter(p=>Number(p.price)>amt).sort((a,b)=>Number(a.price)-Number(b.price));
  const H=ctx.honor==='Sir'?T('Sir','স্যার'):T('Mam','ম্যাম');const GUIDE=T(`\n\nTell me, ${H} — who is it for, and what is the occasion? I will suggest the perfect one. 🌸`,`\n\nবলুন তো, ${H} — কার জন্য কিনছেন, আর অনুষ্ঠানটি কী? সেই অনুযায়ী সেরাটি সাজিয়ে দিচ্ছি। 🌸`);
  const R=(text,cards,chips)=>({text:(text.includes('Tell me —')||text.includes('বলুন তো'))?text:text+GUIDE,cards:cards||[],chips:chips||defaultChips(lang).slice(0,4)});
  const parseAmt=(t)=>{const m=t.match(/(\d[\d,]*(?:\.\d+)?)\s*(k|hajar|হাজার|tk|taka|টাকা|৳|bdt)?/);if(!m)return null;let v=parseFloat(m[1].replace(/,/g,''));if(m[2]==='k'||m[2]==='hajar'||m[2]==='হাজার')v*=1000;return v>=300?Math.round(v):null};
  const budgetAmt=parseAmt(s);
  const UNAVAIL=['jamdani','muslin','tant','cotton','linen','georgette','chiffon','half silk','silk','organza','velvet','net saree','জামদানি','মসলিন','তাঁত','সুতি'];
  const TYPE_BN={jamdani:'জামদানি',muslin:'মসলিন',tant:'তাঁত',cotton:'সুতি',linen:'লিনেন',georgette:'জর্জেট',chiffon:'শিফন','half silk':'হাফ সিল্ক',silk:'সিল্ক',organza:'অর্গানজা',velvet:'ভেলভেট','net saree':'নেট শাড়ি'};
  const askedType=UNAVAIL.find(t=>s.includes(t));
  if(askedType){
    const amt0=parseAmt(s)||ctx.budget;
    let cards,tier;
    if(amt0){const w=within(amt0);cards=w.length?w:closestAbove(amt0);tier=w.length
      ?T(`within your ৳${amt0.toLocaleString()} budget, these ${w.length} available types are here`,`আপনার ৳${amt0.toLocaleString()} বাজেটের মধ্যে এই ${w.length}টি ধরন পাওয়া যাচ্ছে`)
      :T(`nothing is available at ৳${amt0.toLocaleString()} right now, but these are the closest in price`,`৳${amt0.toLocaleString()} দামে এখন কিছু নেই, তবে সবচেয়ে কাছাকাছি দামে এগুলো আছে`)}
    else{cards=[...byCol('khaddi').slice(0,4),...byCol('boutique party').slice(0,4)];tier=T('our Boutique Khaddi and Boutique Party collections are available','আমাদের বুটিক খাদ্দি ও বুটিক পার্টি সংগ্রহ পাওয়া যাচ্ছে')}
    const typeName=lang==='bn'?(TYPE_BN[askedType]||askedType):askedType;
    return R(T(`Sorry 🌸 ${typeName} sarees are not in our running collection right now. But ${tier} — pictures with prices below 👇\n\nCash on Delivery all over Bangladesh.`,
               `দুঃখিত 🌸 ${typeName} শাড়ি এখন আমাদের চলমান সংগ্রহে নেই। তবে ${tier} — দামসহ ছবি নিচে দেওয়া হলো 👇\n\nসারা বাংলাদেশে ক্যাশ অন ডেলিভারি।`),
      cards.slice(0,12),T(['Suggest by budget','Show best sellers','How do I order?'],['বাজেট অনুযায়ী সাজাও','সেরা বিক্রিত শাড়ি দেখাও','অর্ডার কীভাবে করব?']));
  }
  const isBudget=/budget|বাজেট|cheap|kom dam|কম দাম|price range|er moddhe|এর মধ্যে|under|within/.test(s)||budgetAmt||(ctx.budget&&/pic|photo|dekhao|show|all|available|ছবি|দেখাও/.test(s));
  if(isBudget){
    const amt=budgetAmt||ctx.budget;
    let cards,tier;
    if(!amt){cards=[...byCol('budget').sort((a,b)=>a.price-b.price).slice(0,6),...byCol('boutique party').slice(0,4)];tier=T('tell me your budget and I will arrange the exact price range','আপনার বাজেট বললেই আমি ঠিক দামের মধ্যে সাজিয়ে দেব')}
    else{const w=within(amt);if(w.length){const party=/party|পার্টি/.test(s)?w.filter(x=>/party/i.test(x.collection)):[];cards=party.length>=4?[...party,...w.filter(x=>!party.includes(x))]:w;tier=T(`within your ৳${amt.toLocaleString()} budget there are ${w.length} sarees — arranged with prices`,`আপনার ৳${amt.toLocaleString()} বাজেটের মধ্যে ${w.length}টি শাড়ি আছে — দামসহ সাজিয়ে দিলাম`)}else{cards=closestAbove(amt);tier=T(`nothing is available within ৳${amt.toLocaleString()} right now, so I arranged from the closest price`,`৳${amt.toLocaleString()} বাজেটে এখন কিছু নেই, তাই সবচেয়ে কাছাকাছি দাম থেকে সাজিয়ে দিলাম`)}}
    const next=amt?T([`Show more around ৳${amt.toLocaleString()}`,'Show something premium','How do I order?','Is Cash on Delivery available?'],[`আরও ৳${amt.toLocaleString()} দামের মধ্যে দেখাও`,'একটু প্রিমিয়াম দেখাও','অর্ডার কীভাবে করব?','ক্যাশ অন ডেলিভারি আছে?'])
                  :T(['Show Budget Party','Show premium collection','Send wholesale catalogue'],['বাজেট পার্টি দেখাও','প্রিমিয়াম সংগ্রহ দেখাও','পাইকারি ক্যাটালগ দিন']);
    return R(T(`Arranged for you ✨ ${tier} — pictures below 👇\n\nEvery card shows the price. Cash on Delivery all over Bangladesh. Tap a card for full details, or the Order button to order directly.`,
               `আপনার জন্য সাজিয়ে দিলাম ✨ ${tier} — ছবি নিচে দেওয়া হলো 👇\n\nপ্রতিটি কার্ডে দাম দেওয়া আছে। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি। কার্ডে চাপ দিলে পুরো বিবরণ, অর্ডার বোতামে সরাসরি অর্ডার।`),
      cards.slice(0,12),next);
  }
  if(/wholesale|পাইকারি|bulk|resell|business/.test(s)) return R(T(`Yes! Classy Saree World is an authentic imported saree retailer and wholesaler. 🤝\n\nFor wholesale rates and minimum quantity, message us on WhatsApp — we will send the latest catalogue with trade prices. Or visit our Mirpur 10 showroom.`,
    `জি! ক্লাসি শাড়ি ওয়ার্ল্ড আমদানি করা শাড়ির খুচরা ও পাইকারি বিক্রেতা। 🤝\n\nপাইকারি দাম ও সর্বনিম্ন পরিমাণ জানতে হোয়াটসঅ্যাপে বার্তা দিন — ব্যবসায়িক দামসহ সর্বশেষ ক্যাটালগ পাঠিয়ে দেব। অথবা মিরপুর ১০ শোরুমে আসুন।`),
    byCol('budget').slice(0,4),T(['Send wholesale catalogue on WhatsApp','Show best sellers','Where is the showroom?'],['হোয়াটসঅ্যাপে পাইকারি ক্যাটালগ দিন','সেরা বিক্রিত শাড়ি দেখাও','শোরুম কোথায়?']));
  if(/deliver|cod|cash|ডেলিভারি|ক্যাশ/.test(s)) return R(T(`We deliver all over Bangladesh with Cash on Delivery — pay only when the saree reaches your hand. 🚚\n\nOrder here, on WhatsApp (${WA}), or visit the Mirpur 10 showroom.`,
    `সারা বাংলাদেশে ক্যাশ অন ডেলিভারি — শাড়ি হাতে পেয়েই টাকা দিন। 🚚\n\nএখানে অর্ডার করুন, হোয়াটসঅ্যাপে (${WA}) বার্তা দিন, অথবা মিরপুর ১০ শোরুমে আসুন।`));
  if(/showroom|address|location|mirpur|ঠিকানা|শোরুম|কোথায়/.test(s)) return R(T(`Our showroom: Mirpur 10 Metro Station, Metro Pillar No. 242, BFC Restaurant Building, Lift 12, Dhaka. 📍\n\nMobile: 01726245057 · WhatsApp: +${WA}`,
    `আমাদের শোরুম: মিরপুর ১০ মেট্রো স্টেশন, মেট্রো পিলার নম্বর ২৪২, বিএফসি রেস্টুরেন্ট ভবন, লিফট ১২, ঢাকা। 📍\n\nমোবাইল: 01726245057 · হোয়াটসঅ্যাপ: +${WA}`));
  if(/katan|gadwal|কাতান|গাদোয়াল/.test(s)) return R(T(`Our Katan Gadwal collection — pictures below 👇 Prices are on the cards, Cash on Delivery available.`,`আমাদের কাতান গাদোয়াল সংগ্রহ — ছবি নিচে দেওয়া হলো 👇 দাম কার্ডেই দেওয়া আছে, ক্যাশ অন ডেলিভারি পাওয়া যাবে।`),byCol('katan'),T(['Show best sellers','Show wedding sarees','How do I order?'],['সেরা বিক্রিত শাড়ি দেখাও','বিয়ের শাড়ি দেখাও','অর্ডার কীভাবে করব?']));
  if(/khaddi|খাদ্দি/.test(s)) return R(T(`Boutique Khaddi — soft, premium, festive 🌸 Pictures below 👇 Prices are on the cards.`,`বুটিক খাদ্দি — নরম, প্রিমিয়াম, উৎসবের জন্য 🌸 ছবি নিচে দেওয়া হলো 👇 দাম কার্ডেই দেওয়া আছে।`),byCol('khaddi'),T(['Suggest by budget','Show Katan Gadwal','Is Cash on Delivery available?'],['বাজেট অনুযায়ী সাজাও','কাতান গাদোয়াল দেখাও','ক্যাশ অন ডেলিভারি আছে?']));
  if(/wedding|bridal|বিয়ে|বিয়ের|festive|eid|ঈদ/.test(s)) return R(T(`Wedding and festive looks 👑 Pictures below 👇 Prices are on the cards, Cash on Delivery available.`,`বিয়ে ও উৎসবের সাজ 👑 ছবি নিচে দেওয়া হলো 👇 দাম কার্ডেই দেওয়া আছে, ক্যাশ অন ডেলিভারি পাওয়া যাবে।`),byCol('wedding'),T(['Show party sarees','Show best sellers','How do I order?'],['পার্টি শাড়ি দেখাও','সেরা বিক্রিত শাড়ি দেখাও','অর্ডার কীভাবে করব?']));
  if(/party|পার্টি/.test(s)) return R(T(`Premium Boutique Party sarees — our signature ✨ Pictures below 👇 Budget party options are included too; prices are on the cards.`,`প্রিমিয়াম বুটিক পার্টি শাড়ি — আমাদের বিশেষত্ব ✨ ছবি নিচে দেওয়া হলো 👇 বাজেট পার্টিও আছে; দাম কার্ডেই দেওয়া আছে।`),[...byCol('boutique party'),...byCol('budget').slice(0,4)],T(['Suggest by budget','Show wedding sarees','How do I order?'],['বাজেট অনুযায়ী সাজাও','বিয়ের শাড়ি দেখাও','অর্ডার কীভাবে করব?']));
  if(/exchange|return|refund|change|বদল|ফেরত/.test(s)) return R(T(`If a saree does not feel right, talk to us — a recent customer shared that we happily exchanged her saree. That is the Classy promise. 💛 Message us on WhatsApp with your order details.`,
    `শাড়িটি মনমতো না হলে আমাদের জানান — সম্প্রতি এক ক্রেতা জানিয়েছেন, আমরা খুশি হয়ে তাঁর শাড়ি বদলে দিয়েছি। এটাই আমাদের প্রতিশ্রুতি। 💛 অর্ডারের বিবরণসহ হোয়াটসঅ্যাপে বার্তা দিন।`));
  if(/price|dam|দাম|কত|taka|টাকা|cost|pic|photo|dekhao|show|ছবি|দেখাও|saree|শাড়ি/.test(s)){
    const hits=ACT.filter(p=>(p.name+' '+p.collection+' '+p.color+' '+p.sku+' '+(p.description||'')+' '+(p.fabric||'')).toLowerCase().split(/[\s&]+/).some(w=>w.length>3&&s.includes(w)));
    const cards=hits.length?hits.slice(0,10):[...byCol('budget'),...byCol('boutique party').slice(0,4)];
    return R(T(`Product pictures below 👇 Tap a card for full details. Prices are on the cards — Cash on Delivery all over Bangladesh.`,`পণ্যের ছবি নিচে দেওয়া হলো 👇 পুরো বিবরণের জন্য কার্ডে চাপ দিন। দাম কার্ডেই দেওয়া আছে — সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।`),cards,T(['Show more sarees','Suggest by budget','How do I order?','Wholesale price?'],['আরও শাড়ি দেখাও','বাজেট অনুযায়ী সাজাও','অর্ডার কীভাবে করব?','পাইকারি দাম কত?']));
  }
  if(/hello|hi|assalamu|আসসালামু|হ্যালো|hey/.test(s)) return R(T(`${greet(lang)} 🌸 I am Iris. ${ACT.length} running imported sarees — party, katan, khaddi, budget and wedding. Tell me your budget or style, and I will show pictures directly 👇`,
    `${greet(lang)} 🌸 আমি আইরিস। ${ACT.length}টি চলমান আমদানি করা শাড়ি — পার্টি, কাতান, খাদ্দি, বাজেট ও বিয়ের। বাজেট বা পছন্দের ধরন বলুন, সরাসরি ছবি দেখাচ্ছি 👇`),byCol('boutique party').slice(0,4));
  if(/order|buy|kinbo|কিনবো|অর্ডার/.test(s)) return R(T(`Ordering is easy: tap a card for the detail page, or use the WhatsApp button to order directly. Price is confirmed on WhatsApp; pay cash on delivery 🚚`,
    `অর্ডার করা সহজ: কার্ডে চাপ দিলে বিবরণের পাতা, অথবা হোয়াটসঅ্যাপ বোতামে সরাসরি অর্ডার। দাম হোয়াটসঅ্যাপে নিশ্চিত করা হবে; টাকা ডেলিভারির সময় দিন 🚚`),byCol('budget').slice(0,4));
  if(/who are you|tumi ke|আপনি কে|তুমি কে|your name|tomar naam|iris ke|আইরিস কে/.test(s)) return R(T(`${greet(lang)} 🌸 I am Iris, the Classy Saree World AI Agent. I can find the perfect saree by budget, occasion and taste, guide you on wholesale, Cash on Delivery and the showroom, and place your order too. Prices are on the cards.`,
    `${greet(lang)} 🌸 আমি আইরিস, ক্লাসি শাড়ি ওয়ার্ল্ডের কৃত্রিম বুদ্ধিমত্তার সহকারী। বাজেট, অনুষ্ঠান ও পছন্দ অনুযায়ী সেরা শাড়ি খুঁজে দিতে পারি, পাইকারি, ক্যাশ অন ডেলিভারি ও শোরুম সম্পর্কে জানাতে পারি, অর্ডারও করে দিতে পারি। দাম কার্ডেই দেখতে পাবেন।`),byCol('boutique party').slice(0,4),T(['Show best sellers','Suggest by budget','I want a wedding look'],['সেরা বিক্রিত শাড়ি দেখাও','বাজেট অনুযায়ী সাজাও','বিয়ের লুক চাই']));
  if(/how are you|kemon acho|কেমন আছো|কেমন আছেন/.test(s)) return R(T(`Alhamdulillah, Mam, I am well 🌸 How are you? Are you looking for a saree for yourself today, or a gift for someone?`,
    `আলহামদুলিল্লাহ, ম্যাম, আমি ভালো আছি 🌸 আপনি কেমন আছেন? আজ কি নিজের জন্য শাড়ি খুঁজছেন, নাকি কারো জন্য উপহার?`),byCol('boutique party').slice(0,4));
  if(/thank|dhonnobad|ধন্যবাদ|shukriya/.test(s)) return R(T(`Thank you too, Mam 💛 for trusting Classy Saree World. Tell me if you would like to see anything else, and I will arrange it.`,
    `আপনাকেও অনেক ধন্যবাদ, ম্যাম 💛 ক্লাসি শাড়ি ওয়ার্ল্ডের ওপর আস্থা রাখার জন্য। আরও কিছু দেখতে চাইলে বলুন, সাজিয়ে দিচ্ছি।`),byCol('budget').slice(0,4));
  if(/what.*(saree|fabric)|saree.*(ki|what)|history|tradition|সংস্কৃতি|শাড়ি কী/.test(s)) return R(T(`The saree is the most beautiful sign of our heritage, Mam 🌸 One unstitched length of cloth, yet every drape reveals a different grace. At Classy we keep imported boutique, katan gadwal and khaddi collections — something for every occasion.`,
    `শাড়ি আমাদের ঐতিহ্যের সবচেয়ে সুন্দর পরিচয়, ম্যাম 🌸 সেলাইবিহীন এক টুকরো লম্বা কাপড়, তবু পরার ভঙ্গিতেই প্রতিটি নারীর আলাদা সৌন্দর্য ফুটে ওঠে। আমাদের এখানে আমদানি করা বুটিক, কাতান গাদোয়াল ও খাদ্দি সংগ্রহ আছে — প্রতিটি অনুষ্ঠানের জন্য আলাদা।`),byCol('katan').slice(0,4),T(['Show Katan Gadwal','I want a wedding look','Suggest by budget'],['কাতান গাদোয়াল দেখাও','বিয়ের লুক চাই','বাজেট অনুযায়ী সাজাও']));
  return R(T(`${greet(lang)} 🌸 I would love to help! Tell me your budget or style — I will show saree pictures directly. You can also ask about wholesale, Cash on Delivery and the showroom.`,
    `${greet(lang)} 🌸 সাহায্য করতে পেরে খুশি হব! বাজেট বা পছন্দের ধরন বলুন — সরাসরি শাড়ির ছবি দেখাচ্ছি। পাইকারি, ক্যাশ অন ডেলিভারি ও শোরুম সম্পর্কেও জানতে পারেন।`),byCol('budget').slice(0,4));
}
const bnNum=(t)=>String(t).replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));
// Input-parsing vocabularies only (never shown to the user).
const ORD={first:1,prothom:1,'1st':1,second:2,ditiyo:2,'2nd':2,third:3,tritiyo:3,'3rd':3,fourth:4,'4th':4,fifth:5,'5th':5,sixth:6,'6th':6,seventh:7,'7th':7,eighth:8,'8th':8,ninth:9,'9th':9,tenth:10,'10th':10,'প্রথম':1,'দ্বিতীয়':2,'তৃতীয়':3,'চতুর্থ':4,'পঞ্চম':5,'ষষ্ঠ':6,'সপ্তম':7,'অষ্টম':8,'নবম':9,'দশম':10};
const COLORS={lal:'Crimson Red',red:'Crimson Red',kalo:'Black',black:'Black',nil:'Royal Blue',blue:'Sky Blue',sobuj:'Emerald Green',green:'Emerald Green',holud:'Golden Yellow',yellow:'Golden Yellow',golapi:'Pink',pink:'Pink',beguni:'Royal Purple',purple:'Royal Purple',komola:'Amber Orange',orange:'Amber Orange',teal:'Teal','লাল':'Crimson Red','কালো':'Black','নীল':'Royal Blue','সবুজ':'Emerald Green','হলুদ':'Golden Yellow','গোলাপি':'Pink','বেগুনি':'Royal Purple','কমলা':'Amber Orange'};
const COL_WORDS=[['katan','katan'],['gadwal','gadwal'],['khaddi','khaddi'],['budget','budget'],['wedding','wedding'],['bridal','bridal'],['premium','premium'],['party','party'],['কাতান','katan'],['গাদোয়াল','gadwal'],['খাদ্দি','khaddi'],['বাজেট','budget'],['বিয়ে','wedding'],['প্রিমিয়াম','premium'],['পার্টি','party']];
function liveProducts(){try{const adm=JSON.parse(localStorage.getItem('csw-products')||'null');if(adm)return adm.map(a=>{const seed=products.find(x=>x.id===a.id);return{...seed,...a,price:(a.price==null||a.price==='')?(seed?seed.price:null):Number(a.price)}})}catch{}return products}
function parseOrderItems(raw,lastCards){
  const s=bnNum(raw.toLowerCase());const ACT=liveProducts().filter(p=>p.active!==false);
  const pool=lastCards&&lastCards.length?lastCards:ACT;
  let qty=1;const qm=s.match(/(\d+)\s*(pis|piece|pcs|piece kore|টি|টা)/);if(qm)qty=Math.min(20,parseInt(qm[1]));
  const skuM=s.match(/csw[-\s]?0*(\d{1,3})/);if(skuM){const p=ACT.find(x=>x.id===parseInt(skuM[1]));if(p)return[{...p,qty}]}
  const eiN=s.match(/(?:ei|egula|eigula|these|this|এই|এগুলো)\s*(\d+)\s*(ta|ti|gula|টা|টি|গুলো)?/);
  if(eiN&&pool.length){const n=Math.min(parseInt(eiN[1]),pool.length,12);if(n>=1)return pool.slice(0,n).map(p=>({...p,qty:1}))}
  for(const[w,n]of Object.entries(ORD)){if(new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`,'u').test(s)&&pool[n-1]){const q2=s.match(/(\d+)\s*(ta|ti|টা|টি)\b/u);return[{...pool[n-1],qty:qm?qty:(q2?Math.min(20,parseInt(q2[1])):1)}]}}
  const numTa=s.match(/(\d+)\s*(number|no\.?|nmbr|নম্বর)\s*(ta|ti|saree|টা|টি|শাড়ি)?/);if(numTa&&pool[parseInt(numTa[1])-1])return[{...pool[parseInt(numTa[1])-1],qty}];
  if(/(sesh|last|shesh|শেষ)/.test(s)&&pool.length)return[{...pool[pool.length-1],qty}];
  if(/(ei ta|eta|eita|this one|oi ta|oita|এইটি|এটা|ওইটা)/.test(s)&&pool.length)return[{...pool[0],qty}];
  // name / collection / colour match — shown cards first, then full catalog
  const colPair=COL_WORDS.find(([w])=>s.includes(w));const colKey=colPair?colPair[1]:null;
  const colorKey=Object.keys(COLORS).find(k=>new RegExp(`(^|[^\\p{L}])${k}([^\\p{L}]|$)`,'u').test(s));
  const match=(list)=>list.filter(p=>(!colKey||(p.collection+' '+p.name).toLowerCase().includes(colKey))&&(!colorKey||p.color.toLowerCase().includes(COLORS[colorKey].split(' ').pop().toLowerCase())||p.color===COLORS[colorKey]));
  if(colKey||colorKey){const inPool=match(pool);if(inPool.length)return[{...inPool[0],qty}];const inAll=match(ACT);if(inAll.length)return[{...inAll[0],qty}]}
  const words=s.split(/[^a-z]+/).filter(w=>w.length>3);
  const named=ACT.find(p=>words.some(w=>p.name.toLowerCase().includes(w)&&!['saree','order','diye','deyo','debo'].includes(w)));
  if(named&&(colKey||colorKey))return[{...named,qty}];
  return null;
}
const isOrderIntent=(s)=>/(order|kinbo|kinte chai|kine|nibo|nite chai|buy|book kor|confirm kor|diye deo|diye dao|diye den|pathao|pathiye|lagbe|অর্ডার|কিনতে চাই|কিনব|নিতে চাই|লাগবে|পাঠান)/.test(bnNum(s.toLowerCase()));
function extractInfo(raw,data){
  const t=bnNum(raw);const d={...data};
  const ph=t.match(/(?:\+?880|0)1[3-9]\d{8}/);if(ph)d.phone=ph[0];
  const nm=t.match(/(?:amar nam|amar naam|my name is|name|naam|nam|আমার নাম|নাম)\s*[:\-]?\s*([A-Za-z\u0980-\u09FF][A-Za-z\u0980-\u09FF .]{2,38})/i);
  if(nm&&!/saree|order|শাড়ি|অর্ডার/i.test(nm[1]))d.name=nm[1].trim().replace(/\s+(phone|mobile|address|thikana|ফোন|মোবাইল|ঠিকানা).*$/i,'');
  const ad=t.match(/(?:address|thikana|ঠিকানা)\s*[:\-]?\s*(.+)/i);if(ad)d.address=ad[1].trim();
  if(/inside dhaka|dhakar vitore|ঢাকার ভিতরে/.test(t.toLowerCase()))d.area='Inside Dhaka';
  else if(/outside dhaka|dhakar baire|ঢাকার বাইরে/.test(t.toLowerCase()))d.area='Outside Dhaka';
  else if(d.address&&/dhaka|ঢাকা/i.test(d.address))d.area='Inside Dhaka';
  else if(d.address&&/(chattogram|chittagong|sylhet|khulna|rajshahi|barishal|rangpur|mymensingh|comilla|cumilla|narayanganj|gazipur|চট্টগ্রাম|সিলেট|খুলনা|রাজশাহী|বরিশাল|রংপুর|ময়মনসিংহ|কুমিল্লা|নারায়ণগঞ্জ|গাজীপুর)/i.test(d.address))d.area='Outside Dhaka';
  return d;
}
const missingField=(d)=>!d.name?'name':!d.phone?'phone':!d.address?'address':!d.area?'area':null;
const askText=(lang,field)=>({
  name:tr(lang,'To confirm the order I need a little information, Mam 🌸\n\n1) Your full name, please?','অর্ডার নিশ্চিত করতে কিছু তথ্য লাগবে, ম্যাম 🌸\n\n১) আপনার পুরো নামটি বলুন?'),
  phone:tr(lang,'Thank you 🌸\n\n2) Your mobile / WhatsApp number (01XXXXXXXXX) — price confirmation and delivery updates will go to this number.','ধন্যবাদ 🌸\n\n২) মোবাইল / হোয়াটসঅ্যাপ নম্বরটি দিন (01XXXXXXXXX) — এই নম্বরেই দাম নিশ্চিত করা ও ডেলিভারির খবর যাবে।'),
  address:tr(lang,'Perfect 🌸\n\n3) Your full delivery address — house, road, area, district.','চমৎকার 🌸\n\n৩) পুরো ডেলিভারির ঠিকানা দিন — বাসা, সড়ক, এলাকা, জেলা।'),
  area:tr(lang,'One last thing 🌸 Which delivery zone?\n\nInside Dhaka or Outside Dhaka?','শেষ একটি বিষয় 🌸 ডেলিভারি এলাকা কোনটি?\n\nঢাকার ভিতরে নাকি ঢাকার বাইরে?'),
}[field]);
const cancelChip=(lang)=>tr(lang,'Cancel order','অর্ডার বাতিল করুন');

export default function Iris(){
  const lang=useLang();const T=(en,bn)=>tr(lang,en,bn);const voiceLang=lang==='bn'?'bn-BD':'en-US';
  const [open,setOpen]=useState(false);
  const greeting=(l)=>tr(l,`${greet(l)} 🌸 I am Iris, your Classy Saree World AI Agent. ${products.length} running imported sarees, Cash on Delivery all over Bangladesh. What kind of saree are you looking for? If you like one, say "order this one" — I will place the order for you.`,
    `${greet(l)} 🌸 আমি আইরিস, ক্লাসি শাড়ি ওয়ার্ল্ডে আপনার কৃত্রিম বুদ্ধিমত্তার সহকারী। ${products.length}টি চলমান আমদানি করা শাড়ি, সারা বাংলাদেশে ক্যাশ অন ডেলিভারি। কী ধরনের শাড়ি খুঁজছেন? পছন্দ হলে বলুন "এইটি অর্ডার দিন" — আমিই অর্ডার করে দেব।`);
  const [msgs,setMsgs]=useState([{from:'bot',text:greeting('en')}]);
  const [chips,setChips]=useState(()=>defaultChips('en')); const [input,setInput]=useState(''); const [typing,setTyping]=useState(false);
  const [listening,setListening]=useState(false); const [recState,setRecState]=useState('idle'); const [transcript,setTranscript]=useState(''); const [recSecs,setRecSecs]=useState(0); const [bars,setBars]=useState(()=>Array(24).fill(6)); const recStateRef=useRef('idle'); const finalRef=useRef(''); const timerRef=useRef(null); const mediaRef=useRef(null); const recModeRef=useRef('sr'); const noticeRef=useRef({key:'',at:0}); const [transcribing,setTranscribing]=useState(false); const [voiceReply,setVoiceReply]=useState(false);
  const ctxRef=useRef({}); const honorRef=useRef('Mam'); const lastCardsRef=useRef([]); const pendingRef=useRef(null); const boxRef=useRef(null); const recRef=useRef(null); const fileRef=useRef(null);
  // Universal image search: photo -> perceptual embedding -> exact/similar cards.
  const sendImage=async(file)=>{
    if(!file)return;
    const preview=URL.createObjectURL(file);
    setMsgs(m=>[...m,{from:'me',text:T('📷 Find this saree','📷 এই শাড়িটি খুঁজুন'),image:preview}]);setTyping(true);
    try{
      const feats=await extractImageFeatures(file);
      // Embeddings for admin-added products (not in seed index), cached locally.
      let extra={};try{extra=JSON.parse(localStorage.getItem('csw-img-emb')||'{}')}catch{}
      const missing=liveProducts().filter(p=>p.active!==false&&p.id>60&&!extra[String(p.id)]&&p.img);
      for(const p of missing.slice(0,30)){
        try{const b=await (await fetch(p.img)).blob();extra[String(p.id)]=await extractImageFeatures(b)}catch{}
      }
      try{localStorage.setItem('csw-img-emb',JSON.stringify(extra))}catch{}
      const r=await fetch('/api/iris/image-search',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...feats,extra})});
      const d=await r.json().catch(()=>({}));setTyping(false);
      const cards=(d.cards||[]).map(c=>liveProducts().find(p=>String(p.id)===String(c.id))||c);
      if(!cards.length){botSay(T(`Sorry Mam, I could not match that photo 🌸 Please send a clearer saree photo, or tell me the colour and budget.`,`দুঃখিত ম্যাম, ছবিটি মেলাতে পারলাম না 🌸 আরও স্পষ্ট শাড়ির ছবি পাঠান, অথবা রঙ ও বাজেট বলুন।`),{chips:defaultChips(lang)});return}
      botSay(d.exact
        ?T(`Found it, Mam! ✨ This exact saree is in our collection — first card below, with closest matches after it 👇 Prices are on the cards. Say "order the first one" and I will place the order.`,
           `পেয়েছি, ম্যাম! ✨ ঠিক এই শাড়িটিই আমাদের সংগ্রহে আছে — প্রথম কার্ডে, তারপর সবচেয়ে কাছাকাছি মিলগুলো 👇 দাম কার্ডেই দেওয়া আছে। "প্রথমটি অর্ডার দিন" বললেই অর্ডার করে দিচ্ছি।`)
        :T(`Mam, the exact one is not in our running collection 🌸 But these are the closest in colour, texture and pattern — pictures with prices below 👇`,
           `ম্যাম, ঠিক এইটি এখন আমাদের চলমান সংগ্রহে নেই 🌸 তবে রঙ, বুনন ও নকশায় সবচেয়ে কাছাকাছি এগুলো — দামসহ ছবি নিচে দেওয়া হলো 👇`),
        {cards,chips:T(['Order the first one','Show more like this','Suggest by budget'],['প্রথমটি অর্ডার দিন','এরকম আরও দেখাও','বাজেট অনুযায়ী সাজাও'])});
    }catch{setTyping(false);botSay(T(`Sorry Mam, I could not read that photo 🌸 Please try another image.`,`দুঃখিত ম্যাম, ছবিটি পড়তে পারলাম না 🌸 অন্য ছবি দিয়ে চেষ্টা করুন।`),{chips:defaultChips(lang)})}
  };
  // Follow site language: refresh greeting (if untouched) and chips on switch.
  useEffect(()=>{setChips(defaultChips(lang));setMsgs(ms=>(ms.length===1&&ms[0].from==='bot')?[{from:'bot',text:greeting(lang)}]:ms)},[lang]);
  useEffect(()=>{boxRef.current?.scrollTo({top:1e6,behavior:'smooth'})},[msgs,typing,open]);
  const speak=(text)=>{
    if(!window.speechSynthesis)return;speechSynthesis.cancel();
    const clean=text.replace(/https?:\/\/\S+/g,'').replace(/[^\p{L}\p{N} .,!?%৳\-]/gu,' ').replace(/\s+/g,' ').slice(0,600);
    const u=new SpeechSynthesisUtterance(clean);u.lang=voiceLang;u.rate=1;
    const v=speechSynthesis.getVoices().find(x=>x.lang&&x.lang.toLowerCase().startsWith(lang))||speechSynthesis.getVoices().find(x=>/female|zira|aria|samantha/i.test(x.name));
    if(v)u.voice=v;speechSynthesis.speak(u);
  };
  const botSay=(raw,extra={})=>{const h=honorRef.current;const text=h==='Sir'?String(raw).replace(/\bMam\b/g,'Sir').replace(/ম্যাম/g,'স্যার'):raw;setMsgs(ms=>(ms.length&&ms[ms.length-1].from==='bot'&&ms[ms.length-1].text===text)?ms:[...ms,{from:'bot',text,...extra}]);if(extra.cards&&extra.cards.length)lastCardsRef.current=extra.cards;if(extra.chips)setChips(extra.chips);if(voiceReply)speak(text)};
  const askNext=(pend)=>{
    const miss=missingField(pend.data);
    if(miss){botSay(askText(lang,miss),{chips:miss==='area'?T(['Inside Dhaka','Outside Dhaka'],['ঢাকার ভিতরে','ঢাকার বাইরে']):[cancelChip(lang)]});return}
    pend.step='confirm';
    const lines=pend.items.map(i=>`• ${i.name} (${i.sku} · ${i.color}) ×${i.qty} — ${i.price?'৳'+Number(i.price).toLocaleString():T('Price on request','দাম জানতে যোগাযোগ করুন')}`).join('\n');
    botSay(T(`Order summary, Mam 🌸\n\n${lines}\n\nName: ${pend.data.name}\nPhone: ${pend.data.phone}\nAddress: ${pend.data.address} (${areaLabel(lang,pend.data.area)})\nPayment: Cash on Delivery\n\nIf everything is right, say "Confirm order" — I will place the order and give you the invoice.`,
             `অর্ডারের সারসংক্ষেপ, ম্যাম 🌸\n\n${lines}\n\nনাম: ${pend.data.name}\nফোন: ${pend.data.phone}\nঠিকানা: ${pend.data.address} (${areaLabel(lang,pend.data.area)})\nপরিশোধ: ক্যাশ অন ডেলিভারি\n\nসব ঠিক থাকলে বলুন "অর্ডার নিশ্চিত করুন" — আমি অর্ডার করে ইনভয়েস দিয়ে দিচ্ছি।`),
      {cards:pend.items,chips:T(['Confirm order','Change information','Cancel order'],['অর্ডার নিশ্চিত করুন','তথ্য বদলান','অর্ডার বাতিল করুন'])});
  };
  const startOrder=(items,rawText)=>{
    const pend={items,data:extractInfo(rawText||'',{}),step:'collect'};pendingRef.current=pend;
    const lines=items.map(i=>`• ${i.name} (${i.sku}) ×${i.qty}`).join('\n');
    botSay(T(`Great choice, Mam! ✨ I am ordering ${items.length>1?'these '+items.length+' sarees':'this saree'}:\n\n${lines}`,
             `চমৎকার পছন্দ, ম্যাম! ✨ ${items.length>1?'এই '+items.length+'টি শাড়ি':'এই শাড়িটি'} অর্ডার করছি:\n\n${lines}`),{cards:items});
    setTimeout(()=>askNext(pend),350);
  };
  const handle=(raw)=>{
    const t=raw.trim();const s=bnNum(t.toLowerCase());const pend=pendingRef.current;
    if(pend&&pend.step==='track'){
      if(/cancel|batil|বাদ|বাতিল/.test(s)){pendingRef.current=null;botSay(T(`Alright, Mam 🌸 Would you like to see anything else?`,`ঠিক আছে, ম্যাম 🌸 আরও কিছু দেখবেন?`),{chips:defaultChips(lang)});return}
      pendingRef.current=null;const found=findOrders(t);
      if(!found.length){botSay(T(`Sorry Mam, I could not find any order for "${t}" 🌸 Please check the number / Order ID and tell me again, or message us on WhatsApp.`,`দুঃখিত ম্যাম, "${t}" দিয়ে কোনো অর্ডার পেলাম না 🌸 নম্বর / অর্ডার আইডি যাচাই করে আবার বলুন, অথবা হোয়াটসঅ্যাপে বার্তা দিন।`),{chips:T(['Track my order','Show best sellers'],['অর্ডার ট্র্যাক করব','সেরা বিক্রিত শাড়ি দেখাও'])});return}
      const o=found[0];
      botSay(T(`Found it, Mam 🌸\n\nOrder: ${o.id}\nStatus: ${statusName(lang,o.status)}\nItems: ${o.items.map(i=>`${i.sku} ×${i.qty}`).join(', ')}\nDeliver to: ${o.name}, ${o.address}\n\nInvoice print and full tracking links are below 👇`,
               `পেয়েছি, ম্যাম 🌸\n\nঅর্ডার: ${o.id}\nঅবস্থা: ${statusName(lang,o.status)}\nপণ্য: ${o.items.map(i=>`${i.sku} ×${i.qty}`).join(', ')}\nপৌঁছাবে: ${o.name}, ${o.address}\n\nনিচে ইনভয়েস ছাপানো ও পুরো ট্র্যাকিংয়ের লিংক দেওয়া হলো 👇`),
        {links:[{label:T('Invoice / Print','ইনভয়েস / ছাপান'),href:`/invoice/${o.id}`},{label:T('Full Tracking','পুরো ট্র্যাকিং'),href:`/track?q=${o.id}`}],chips:T(['Show best sellers','Order more'],['সেরা বিক্রিত শাড়ি দেখাও','আরও অর্ডার করব'])});
      return;
    }
    if(pend&&(pend.step==='collect'||pend.step==='confirm')){
      if(/cancel|batil|বাদ|বাতিল|thak lagbe na/.test(s)){pendingRef.current=null;botSay(T(`Alright, Mam 🌸 I have cancelled the order. Would you like to see anything else?`,`ঠিক আছে, ম্যাম 🌸 অর্ডার বাতিল করে দিলাম। আরও কিছু দেখবেন?`),{chips:defaultChips(lang)});return}
      if(pend.step==='confirm'){
        if(/change|bodla|edit|vul|bhul|বদল|ভুল/.test(s)){pend.step='collect';pend.data={};botSay(T(`Of course, Mam 🌸 Let us take the information again — first, your full name, please?`,`অবশ্যই, ম্যাম 🌸 নতুন করে তথ্য নিই — প্রথমে আপনার পুরো নামটি বলুন?`),{chips:[cancelChip(lang)]});return}
        if(/confirm|yes|ha\b|hya|ok|thik ache|place|diye deo|diye dao|order koro|নিশ্চিত|হ্যাঁ|ঠিক আছে/.test(s)){
          const o=createOrder({...pend.data,items:pend.items,source:'Iris AI Agent'});pendingRef.current=null;
          botSay(T(`Alhamdulillah, Mam! 🎉 Your order has been placed.\n\nOrder ID: ${o.id}\n${o.items.map(i=>`• ${i.name} (${i.sku}) ×${i.qty}`).join('\n')}\nDelivery charge: ৳${o.deliveryCharge} (${areaLabel(lang,o.area)})\nPayment: Cash on Delivery\n\nOur team will call / WhatsApp ${o.phone} to confirm the final price. Your invoice is ready automatically — tap below to print or download it. You can also track anytime with your phone number or Order ID 🌸`,
                   `আলহামদুলিল্লাহ, ম্যাম! 🎉 অর্ডার হয়ে গেছে।\n\nঅর্ডার আইডি: ${o.id}\n${o.items.map(i=>`• ${i.name} (${i.sku}) ×${i.qty}`).join('\n')}\nডেলিভারি খরচ: ৳${o.deliveryCharge} (${areaLabel(lang,o.area)})\nপরিশোধ: ক্যাশ অন ডেলিভারি\n\nআমাদের দল ${o.phone} নম্বরে কল / হোয়াটসঅ্যাপ করে চূড়ান্ত দাম নিশ্চিত করবে। আপনার ইনভয়েস নিজে থেকেই তৈরি — নিচে চাপ দিলেই ছাপাতে বা নামাতে পারবেন। ফোন নম্বর বা অর্ডার আইডি দিয়ে যেকোনো সময় ট্র্যাকও করতে পারবেন 🌸`),
            {cards:o.items.map(i=>({...i,id:i.id||1})),links:[{label:T('🧾 View My Invoice','🧾 আমার ইনভয়েস দেখুন'),href:`/invoice/${o.id}?new=1`},{label:T('Track My Order','আমার অর্ডার ট্র্যাক করুন'),href:`/track?q=${o.id}`},{label:T('Confirm on WhatsApp','হোয়াটসঅ্যাপে নিশ্চিত করুন'),href:waLink(T(`Assalamu alaikum! I ordered through Iris, Order ID: ${o.id}`,`আসসালামু আলাইকুম! আইরিসের মাধ্যমে অর্ডার করেছি, অর্ডার আইডি: ${o.id}`)),external:true}],chips:T(['Show more sarees','Track my order','Send wholesale catalogue'],['আরও শাড়ি দেখাও','অর্ডার ট্র্যাক করব','পাইকারি ক্যাটালগ দিন'])});
          return;
        }
        botSay(T(`Mam, just say "Confirm order" and I will place it 🌸 Or would you like to change something?`,`ম্যাম, "অর্ডার নিশ্চিত করুন" বললেই অর্ডার করে দিচ্ছি 🌸 নাকি কিছু বদলাবেন?`),{chips:T(['Confirm order','Change information','Cancel order'],['অর্ডার নিশ্চিত করুন','তথ্য বদলান','অর্ডার বাতিল করুন'])});return;
      }
      // collect step
      let d=extractInfo(t,pend.data);
      const missBefore=missingField(pend.data);
      if(missBefore==='name'&&!d.name&&t.length>=3&&!/order|saree|অর্ডার|শাড়ি/.test(s))d.name=t.replace(/^(amar nam|my name is|আমার নাম)\s*/i,'').trim();
      if(missBefore==='address'&&!d.address&&t.length>=8){d.address=t;if(/dhaka|ঢাকা/i.test(t))d.area='Inside Dhaka';else if(/(chattogram|sylhet|khulna|rajshahi|barishal|rangpur|mymensingh|cumilla|narayanganj|gazipur|চট্টগ্রাম|সিলেট|খুলনা|রাজশাহী|বরিশাল|রংপুর|ময়মনসিংহ|কুমিল্লা|নারায়ণগঞ্জ|গাজীপুর)/i.test(t))d.area='Outside Dhaka'}
      if(missBefore==='area'){if(/inside|vitore|dhaka|ভিতরে|ঢাকা/.test(s)&&!/outside|baire|বাইরে/.test(s))d.area='Inside Dhaka';else if(/outside|baire|বাইরে/.test(s))d.area='Outside Dhaka'}
      pend.data=d;
      if(missBefore==='phone'&&!d.phone){botSay(T(`Mam, that number does not look right 🌸 Please give an 11-digit mobile number — for example 017XXXXXXXX.`,`ম্যাম, নম্বরটি ঠিক মনে হচ্ছে না 🌸 ১১ অঙ্কের মোবাইল নম্বর দিন — যেমন 017XXXXXXXX।`),{chips:[cancelChip(lang)]});return}
      askNext(pend);return;
    }
    if(/(track|tracking|ট্র্যাক|order.*(kothay|status|update)|amar order|আমার অর্ডার)/.test(s)){
      const inline=t.match(/csw[-\s]?ord[-\s]?\d+/i)||t.match(/(?:\+?880|0)1[3-9]\d{8}/);
      if(inline){pendingRef.current={step:'track'};handle(inline[0]);return}
      pendingRef.current={step:'track'};
      botSay(T(`Of course, Mam 🌸 Please tell me your mobile number or Order ID — I will show the status.`,`অবশ্যই, ম্যাম 🌸 আপনার মোবাইল নম্বর অথবা অর্ডার আইডিটি বলুন — অবস্থা দেখিয়ে দিচ্ছি।`),{chips:T(['Cancel'],['বাতিল'])});return;
    }
    if(/(how.*order|order.*how|কীভাবে.*অর্ডার|অর্ডার.*কীভাবে|kivabe.*order|order.*kivabe)/.test(s)){
      const r=answer(t,ctxRef.current,lang);botSay(r.text,{cards:r.cards,chips:r.chips});return;
    }
    if(isOrderIntent(s)){
      const items=parseOrderItems(t,lastCardsRef.current);
      if(items&&items.length){startOrder(items,t);return}
      const r=answer(t,ctxRef.current,lang);botSay(T(`Which saree would you like to order, Mam? 🌸 Pictures are below — say "order the first one", "order these 2", or tell me the name / SKU 👇`,
        `কোন শাড়িটি অর্ডার করবেন, ম্যাম? 🌸 নিচে ছবি দেওয়া হলো — বলুন "প্রথমটি অর্ডার দিন", "এই ২টা অর্ডার দিন", অথবা নাম / এসকেইউ বললেই হবে 👇`),
        {cards:r.cards&&r.cards.length?r.cards:liveProducts().filter(p=>p.active!==false).slice(0,6),chips:T(['Order the first one','Order these 2','Show best sellers'],['প্রথমটি অর্ডার দিন','এই ২টা অর্ডার দিন','সেরা বিক্রিত শাড়ি দেখাও'])});return;
    }
    const r=answer(t,ctxRef.current,lang);
    // RAG semantic search (Iris core): vector-ranked cards, hard budget/party filters.
    if(/saree|শাড়ি|party|পার্টি|katan|কাতান|khaddi|খাদ্দি|budget|বাজেট|taka|টাকা|wife|স্ত্রী|gift|উপহার|wedding|বিয়ে|pic|ছবি|dekhao|দেখাও|show/.test(s)){
      fetch('/api/iris',{method:'POST',headers:{'content-type':'application/json'},
        body:JSON.stringify({q:t,budget:ctxRef.current.budget||null,party:/party|পার্টি/.test(s)})})
        .then(x=>x.ok?x.json():null).then(d=>{
          const cards=d?.cards?.length?d.cards.map(c=>liveProducts().find(p=>String(p.id)===String(c.id))||c):r.cards;
          botSay(r.text,{cards,chips:r.chips});
        }).catch(()=>botSay(r.text,{cards:r.cards,chips:r.chips}));
      return;
    }
    botSay(r.text,{cards:r.cards,chips:r.chips});
  };
  const send=(text)=>{
    const t=(text||input).trim(); if(!t)return;
    if(/search by photo|ছবি দিয়ে খুঁজুন/i.test(t)){fileRef.current?.click();return}
    // Dynamic honorific: wife/bou er jonno -> Sir; husband/jamai/nijer jonno (female buyer) -> Mam
    if(/wife|bou|বউ|স্ত্রী|girlfriend|meye bondhu|মেয়ে বন্ধু|bon er jonno|বোনের জন্য|ma er jonno|মায়ের জন্য/i.test(t)){honorRef.current='Sir';ctxRef.current.honor='Sir'}
    else if(/husband|jamai|জামাই|স্বামী|nijer jonno|নিজের জন্য|ami (meye|mohila)|আমি (মেয়ে|মহিলা)/i.test(t)){honorRef.current='Mam';ctxRef.current.honor='Mam'}
    setMsgs(m=>[...m,{from:'me',text:t}]); setInput(''); setTyping(true);
    const m=bnNum(t.toLowerCase()).match(/(\d[\d,]*(?:\.\d+)?)\s*(k|hajar|হাজার|tk|taka|টাকা|৳|bdt)?/); if(m){let v=parseFloat(m[1].replace(/,/g,'')); if(m[2]==='k'||m[2]==='hajar'||m[2]==='হাজার')v*=1000; if(v>=300)ctxRef.current.budget=Math.round(v)}
    setTimeout(()=>{setTyping(false);handle(t)},500);
  };
  const setRec=(v)=>{recStateRef.current=v;setRecState(v);setListening(v==='recording')};
  const stopTimer=()=>{if(timerRef.current){clearInterval(timerRef.current);timerRef.current=null}};
  const startTimer=()=>{stopTimer();let base=0;setRecSecs(x=>{base=x;return x});const t0=Date.now();timerRef.current=setInterval(()=>{setRecSecs(base+Math.floor((Date.now()-t0)/1000));setBars(Array.from({length:24},(_,i)=>5+Math.round(Math.abs(Math.sin(Date.now()/180+i*0.9))*16+Math.random()*7)))},140)};
  const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const notifyOnce=(key,text)=>{const now=Date.now();if(noticeRef.current.key===key&&now-noticeRef.current.at<60000)return;noticeRef.current={key,at:now};botSay(text)};
  const permissionMsg=()=>isIOS()
    ?T(`Mam, microphone permission is off 🌸 On iPhone: Settings → Safari → Microphone → Allow, or tap "aA" in the address bar → Website Settings → Microphone → Allow. Then tap the mic again. You can also type.`,
       `ম্যাম, মাইক্রোফোনের অনুমতি বন্ধ আছে 🌸 আইফোনে: সেটিংস → সাফারি → মাইক্রোফোন → অনুমতি দিন, অথবা ঠিকানার বারে "aA" → ওয়েবসাইট সেটিংস → মাইক্রোফোন → অনুমতি দিন। তারপর আবার মাইকে চাপ দিন। লিখেও বলতে পারেন।`)
    :T(`Mam, microphone permission is needed 🌸 Tap the lock / site icon in the browser address bar → Microphone → Allow, then tap the mic again. You can also type.`,
       `ম্যাম, মাইক্রোফোনের অনুমতি লাগবে 🌸 ব্রাউজারের ঠিকানার বারে তালা / সাইটের চিহ্ন → মাইক্রোফোন → অনুমতি দিন, তারপর আবার মাইকে চাপ দিন। লিখেও বলতে পারেন।`);
  const stopTracks=()=>{try{mediaRef.current?.stream?.getTracks().forEach(t=>t.stop())}catch{}};
  // iOS Safari: SpeechRecognition is unreliable (service-not-allowed loop) ->
  // record real audio with MediaRecorder, backend Whisper extracts the text.
  const startMediaRec=async()=>{
    if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){
      notifyOnce('no-voice',T(`Mam, this browser does not support voice recording 🌸 Please type, or send a voice message on WhatsApp.`,`ম্যাম, এই ব্রাউজারে কণ্ঠ রেকর্ড করা যায় না 🌸 লিখে বলুন, অথবা হোয়াটসঅ্যাপে কণ্ঠবার্তা পাঠান।`));return}
    let stream;
    try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}
    catch(e){setRec('idle');notifyOnce('mic-denied',e&&e.name==='NotFoundError'
      ?T(`Mam, no microphone was found 🌸 Please check the device mic and try again, or type instead.`,`ম্যাম, মাইক্রোফোন পাওয়া যাচ্ছে না 🌸 যন্ত্রের মাইক যাচাই করে আবার চেষ্টা করুন, অথবা লিখে বলুন।`)
      :permissionMsg());return}
    const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg'].find(m=>{try{return MediaRecorder.isTypeSupported(m)}catch{return false}})||'';
    const rec=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);
    mediaRef.current={stream,rec,chunks:[],mime:rec.mimeType||mime||'audio/mp4',discard:false};
    rec.ondataavailable=(e)=>{if(e.data&&e.data.size)mediaRef.current.chunks.push(e.data)};
    rec.onstop=async()=>{
      stopTracks();const m=mediaRef.current;mediaRef.current=null;
      if(!m||m.discard)return;
      const blob=new Blob(m.chunks,{type:m.mime});
      if(blob.size<800){notifyOnce('too-short',T(`Mam, that voice message was very short 🌸 Tap the mic and speak a little longer.`,`ম্যাম, কণ্ঠবার্তাটি খুব ছোট শুনলাম 🌸 মাইকে চাপ দিয়ে একটু লম্বা করে বলুন।`));return}
      setTranscribing(true);
      try{
        const r=await fetch('/api/transcribe',{method:'POST',headers:{'content-type':m.mime,'x-iris-lang':'bn'},body:blob});
        const d=await r.json().catch(()=>({}));
        if(r.ok&&d.text&&d.text.trim()){setTranscribing(false);send(d.text.trim());return}
        throw new Error(d.error||'transcribe failed');
      }catch{
        setTranscribing(false);
        notifyOnce('transcribe-fail',T(`Sorry Mam, I could not understand that voice message 🌸 Please say it again, or type — I am right here.`,`দুঃখিত ম্যাম, কণ্ঠবার্তাটি বুঝতে পারলাম না 🌸 আবার বলুন, অথবা লিখে বলুন — আমি এখানেই আছি।`));
      }
    };
    recModeRef.current='mr';setRec('recording');startTimer();rec.start(250);
  };
  const startRec=()=>{
    // Never use SpeechRecognition on iOS — it loops permission errors there.
    if(isIOS()||!(window.SpeechRecognition||window.webkitSpeechRecognition)){startMediaRec();return}
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    const r=new SR();recRef.current=r;r.lang='bn-BD';r.interimResults=true;r.continuous=true;r.maxAlternatives=1;
    let hadError=false;
    r.onresult=(e)=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)finalRef.current=(finalRef.current+' '+t).trim();else interim+=t}setTranscript((finalRef.current+' '+interim).trim())};
    r.onerror=(e)=>{
      hadError=true;
      if(e.error==='not-allowed'||e.error==='service-not-allowed'){cancelRec();notifyOnce('mic-denied',permissionMsg())}
      else if(e.error==='network'){cancelRec();notifyOnce('voice-network',T(`Mam, I cannot connect to the voice service 🌸 Please type, or try again a little later.`,`ম্যাম, কণ্ঠ সেবায় যুক্ত হতে পারছি না 🌸 লিখে বলুন, অথবা একটু পরে আবার চেষ্টা করুন।`))}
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
  if(!open) return(<button className="iris-launch" onClick={()=>setOpen(true)} aria-label={T('Chat with Iris','আইরিসের সঙ্গে কথা বলুন')}>
    <img src={IRIS_AVATAR} alt="Iris" style={{width:40,height:40,borderRadius:'50%',objectFit:'cover',objectPosition:'center 18%',border:'2px solid var(--gold)',flex:'none'}}/>
    {T('Ask Iris','আইরিসকে জিজ্ঞাসা করুন')}</button>);
  return(<div className="iris-panel" role="dialog" aria-label={T('Iris AI Agent','আইরিস সহকারী')}>
    <div style={{background:'var(--black)',color:'#fff',padding:'14px 16px',display:'flex',alignItems:'center',gap:10}}>
      <img src={IRIS_AVATAR} alt="Iris" style={{width:44,height:44,objectPosition:'center 18%',borderRadius:'50%',objectFit:'cover',border:'2px solid var(--gold)',flex:'none'}}/>
      <div style={{flex:1,minWidth:0}}><div className="serif" style={{fontSize:18,fontWeight:700}}>{T('Iris','আইরিস')} <span style={{color:'var(--gold2)',fontSize:12.5}}>· {T('AI Agent','সহকারী')}</span></div>
      <div style={{fontSize:12,opacity:.8,display:'flex',alignItems:'center',gap:6}}><span style={{width:8,height:8,borderRadius:'50%',background:'#2ecc71'}}/>{transcribing?T('Understanding your voice… 🎧','আপনার কণ্ঠ বুঝছি… 🎧'):listening?T('Listening… please speak 🎙️','শুনছি… বলুন 🎙️'):T('Classy Saree World · online','ক্লাসি শাড়ি ওয়ার্ল্ড · অনলাইন')}</div></div>
      <button onClick={()=>setLang(lang==='bn'?'en':'bn')} aria-label={T('Language','ভাষা')} title={T('Language: English / Bangla','ভাষা: বাংলা / ইংরেজি')} style={{background:'#2a2113',color:'#e8c766',border:'1px solid #57451c',borderRadius:999,padding:'7px 10px',fontWeight:900,fontSize:11.5,flex:'none'}}>{lang==='bn'?'বাংলা':'EN'}</button>
      <button className="iconbtn" style={{background:voiceReply?'#e8c766':'#2a2113',color:voiceReply?'#1a1405':'#e8c766',border:'1px solid #57451c',width:38,height:38}} onClick={()=>{const v=!voiceReply;setVoiceReply(v);if(!v&&window.speechSynthesis)speechSynthesis.cancel();if(v)setTimeout(()=>speak(T('Assalamu alaikum Mam, voice reply is on.','আসসালামু আলাইকুম ম্যাম, কণ্ঠে উত্তর চালু করে দিলাম।')),50)}} aria-label={T('Voice reply on/off','কণ্ঠে উত্তর চালু/বন্ধ')} title={T('Voice reply','কণ্ঠে উত্তর')}><Volume2 size={17}/></button>
      <button className="iconbtn" style={{background:'#2a2113',color:'#fff',border:'1px solid #57451c',width:38,height:38}} onClick={()=>{cancelRec();setOpen(false);if(window.speechSynthesis)speechSynthesis.cancel()}} aria-label={T('Close','বন্ধ করুন')}><X size={17}/></button>
    </div>
    <div ref={boxRef} style={{flex:1,overflowY:'auto',padding:16,display:'flex',flexDirection:'column',gap:10,background:'#fffdf7'}}>
      {msgs.map((m,i)=><div key={i} style={{display:'flex',flexDirection:'column',gap:8,alignSelf:m.from==='me'?'flex-end':'flex-start',maxWidth:m.cards&&m.cards.length?'100%':'86%',width:m.cards&&m.cards.length?'100%':'auto'}}>
        {m.image&&<img src={m.image} alt="" style={{width:150,aspectRatio:'3/4',objectFit:'cover',objectPosition:'center 18%',borderRadius:12,alignSelf:'flex-end'}}/>}
        <div className={`msg ${m.from}`} style={{maxWidth:'100%'}}>{m.text}</div>
        {m.links&&<div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{m.links.map(l=><a key={l.label} href={l.href} {...(l.external?{target:'_blank',rel:'noreferrer'}:{})} style={{background:'var(--black)',color:'var(--gold2)',fontWeight:800,fontSize:12.5,padding:'10px 15px',borderRadius:999}}>{l.label}</a>)}</div>}
        {m.cards&&m.cards.length>0&&<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,width:'100%'}}>
          {m.cards.map(p=><div key={p.sku} style={{background:'#fff',border:'1px solid var(--line)',borderRadius:12,overflow:'hidden'}}>
            <a href={`/product/${p.id}`}><img src={p.img} alt={p.name} loading="lazy" style={{width:'100%',aspectRatio:'3/4',objectFit:'cover',objectPosition:'center 18%',display:'block'}}/></a>
            <div style={{padding:'8px 10px'}}>
              <a href={`/product/${p.id}`} style={{fontWeight:800,fontSize:13,lineHeight:1.3,display:'block',color:'var(--black)'}}>{p.name}</a>
              <div style={{fontSize:11.5,opacity:.7,margin:'2px 0'}}>{p.sku} · {p.color}{p.qty>1?` · ×${p.qty}`:''}</div>
              <div style={{fontSize:12.5,fontWeight:800,margin:'0 0 7px'}}>{p.price?('৳'+Number(p.price).toLocaleString()):T('Price on request','দাম জানতে যোগাযোগ করুন')}</div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6}}>
                <a href={`/product/${p.id}`} style={{textAlign:'center',background:'#fff',border:'1px solid var(--black)',color:'var(--black)',fontSize:11.5,fontWeight:800,padding:'7px 3px',borderRadius:8}}>{T('View','দেখুন')}</a>
                <button onClick={()=>{setMsgs(ms=>[...ms,{from:'me',text:T(`Order this one (${p.sku})`,`এইটি অর্ডার দিন (${p.sku})`)}]);setTyping(true);setTimeout(()=>{setTyping(false);startOrder([{...p,qty:1}],'')},450)}} style={{background:'var(--black)',color:'var(--gold2)',fontSize:11.5,fontWeight:800,padding:'7px 3px',borderRadius:8}}>{T('Order','অর্ডার')}</button>
                <a href={waLink(T(`Assalamu alaikum! I want this saree: ${p.name} (${p.sku}, ${p.color}). Price please.`,`আসসালামু আলাইকুম! এই শাড়িটি চাই: ${p.name} (${p.sku}, ${p.color})। দাম জানাবেন।`))} target="_blank" rel="noreferrer" style={{gridColumn:'1/-1',textAlign:'center',background:'#1faa55',color:'#fff',fontSize:11.5,fontWeight:800,padding:'7px 3px',borderRadius:8}}>{T('WhatsApp','হোয়াটসঅ্যাপ')}</a>
              </div>
            </div>
          </div>)}
        </div>}
      </div>)}
      {typing&&<div className="msg bot">{T('Iris is typing…','আইরিস লিখছে…')}</div>}
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:4}}>{chips.map(c=><button key={c} className="chip" style={{fontSize:12.5,padding:'7px 13px'}} onClick={()=>send(c)}>{c}</button>)}</div>
    </div>
    {transcribing&&<div style={{padding:'8px 16px 0',fontSize:13.5,color:'#333',background:'#fff',fontWeight:700}}>🎧 {T('Turning your voice into text…','আপনার কণ্ঠ শুনে লেখা তৈরি করছি…')}</div>}
    {recState!=='idle'&&transcript&&<div style={{padding:'8px 16px 0',fontSize:13.5,color:'#333',background:'#fff'}}><span style={{opacity:.55,fontWeight:700}}>{T('Voice: ','কণ্ঠ: ')}</span>{transcript}</div>}
    <div style={{padding:12,borderTop:'1px solid var(--line)',display:'flex',gap:8,alignItems:'center',background:recState!=='idle'?'#f0f2f5':'#fff'}}>
      {recState==='idle'?<>
      <input ref={fileRef} type="file" accept="image/*" style={{display:'none'}} onChange={e=>{sendImage(e.target.files?.[0]);e.target.value=''}}/>
      <button className="iconbtn" onClick={()=>fileRef.current?.click()} aria-label={T('Search by photo','ছবি দিয়ে খুঁজুন')} title={T('Send a saree photo — Iris finds exact / similar','শাড়ির ছবি পাঠান — আইরিস ঠিক এইটি / কাছাকাছি খুঁজে দেবে')} style={{background:'#fff',color:'var(--black)',border:'1px solid var(--line)',flex:'none'}}><ImagePlus size={18}/></button>
      <button className="iconbtn" onClick={listen} aria-label={T('Voice record','কণ্ঠ রেকর্ড')} title={T('Voice record (English)','কণ্ঠ রেকর্ড (বাংলা)')} style={{background:'#00a884',color:'#fff',borderColor:'#00a884',flex:'none'}}><Mic size={18}/></button>
      <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder={T('Speak or type — saree, order, track…','বলুন বা লিখুন — শাড়ি, অর্ডার, ট্র্যাক…')} style={{borderRadius:999,minWidth:0,flex:1}}/>
      <button className="iconbtn" style={{background:input.trim()?'#00a884':'var(--black)',color:'#fff',flex:'none',opacity:input.trim()?1:.45}} onClick={()=>send()} aria-label={T('Send','পাঠান')} disabled={!input.trim()}><Send size={18}/></button>
      </>:<>
      <button className="iconbtn" onClick={cancelRec} aria-label={T('Cancel recording','রেকর্ড বাতিল করুন')} title={T('Cancel','বাতিল')} style={{background:'#fff',color:'#c0392b',borderColor:'#ddd',flex:'none'}}><Trash2 size={18}/></button>
      <div style={{flex:1,minWidth:0,display:'flex',alignItems:'center',gap:8,background:'#fff',borderRadius:999,padding:'8px 14px'}}>
        <span style={{width:10,height:10,borderRadius:'50%',background:'#e53935',flex:'none',animation:recState==='recording'?'pulseDot 1s infinite':'none'}}/>
        <span style={{fontVariantNumeric:'tabular-nums',fontWeight:800,fontSize:13.5,flex:'none'}}>{mmss(recSecs)}</span>
        <span style={{flex:1,display:'flex',alignItems:'center',gap:2,height:28,overflow:'hidden'}}>{bars.map((h,i)=><span key={i} style={{width:3,height:h,borderRadius:3,background:recState==='recording'?'#00a884':'#b9c4c0',flex:'none',transition:'height .14s'}}/>)}</span>
        <span style={{fontSize:11.5,opacity:.6,fontWeight:700,flex:'none'}}>{recState==='recording'?T('Recording…','রেকর্ড হচ্ছে…'):T('Paused','থামানো আছে')}</span>
      </div>
      {recState==='recording'
        ?<button className="iconbtn" onClick={pauseRec} aria-label={T('Pause recording','রেকর্ড থামান')} title={T('Pause','থামান')} style={{background:'#fff',color:'#111',borderColor:'#ddd',flex:'none'}}><Pause size={18}/></button>
        :<button className="iconbtn" onClick={resumeRec} aria-label={T('Resume recording','রেকর্ড আবার শুরু করুন')} title={T('Resume','আবার শুরু করুন')} style={{background:'#fff',color:'#00a884',borderColor:'#ddd',flex:'none'}}><Play size={18}/></button>}
      <button className="iconbtn" onClick={sendVoice} aria-label={T('Send voice message','কণ্ঠবার্তা পাঠান')} title={canSendVoice?T('Send','পাঠান'):T('Speak, then it can be sent','বলুন, তারপর পাঠানো যাবে')} disabled={!canSendVoice} style={{background:canSendVoice?'#00a884':'#b9c4c0',color:'#fff',borderColor:'transparent',flex:'none',opacity:canSendVoice?1:.6}}><Send size={18}/></button>
      </>}
    </div>
    <a href={waLink(T('Assalamu alaikum! I want to know about your sarees.','আসসালামু আলাইকুম! আপনাদের শাড়ি সম্পর্কে জানতে চাই।'))} target="_blank" rel="noreferrer" style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8,background:'#1faa55',color:'#fff',fontWeight:800,padding:13}}><MessageCircle size={18}/> {T('Continue on WhatsApp','হোয়াটসঅ্যাপে চালিয়ে যান')}</a>
  </div>);
}
