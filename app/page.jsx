'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {Search,MessageCircle,Play,Star,Check,MapPin,Phone,PackageCheck,ArrowRight,Truck,RefreshCcw,Store,ShieldCheck} from 'lucide-react';
import {products as seedProducts,wa,COLLECTIONS} from '../lib/catalog';
import {getProducts,getReviews,getContent} from '../lib/csw-store';
import {ProductCard,prodName} from '../components/Chrome';
import {useLang,tr,colName} from '../lib/lang';

const REELS=[
 {id:'1850062006238471',title:'Premium Quality Boutique Party Saree',titleBn:'প্রিমিয়াম মানের বুটিক পার্টি শাড়ি',views:'From our Facebook page',viewsBn:'আমাদের ফেসবুক পেজ থেকে',poster:'/products/saree-41.jpg'},
 {id:'1177243838355912',title:'Katan Gadwal Saree',titleBn:'কাতান গাদোয়াল শাড়ি',views:'From our Facebook page',viewsBn:'আমাদের ফেসবুক পেজ থেকে',poster:'/products/saree-42.jpg'},
 {id:'1951765529149996',title:'Party Saree Collection',titleBn:'পার্টি শাড়ির কালেকশন',views:'From our Facebook page',viewsBn:'আমাদের ফেসবুক পেজ থেকে',poster:'/products/saree-43.jpg'},
 {id:'29440221675647692',title:'Boutique Party Saree — Live Collection',titleBn:'বুটিক পার্টি শাড়ি — লাইভ কালেকশন',views:'5.7K views on Facebook',viewsBn:'ফেসবুকে ৫.৭ হাজার ভিউ',poster:'/products/saree-44.jpg'},
];
// Bilingual reviews: Bangla originals + English translations (r1 = real Facebook review)
const REVIEWS_I18N={
 r1:{name:'Sajeda Islam',nameBn:'সাজেদা ইসলাম',area:'Facebook',areaBn:'ফেসবুক',real:true,
   bn:'অনেক অনেক ধন্যবাদ, আপনাদের কথা কাজে মিল রয়েছে। কয়দিন আগে আমি ৩টা শাড়ি নিয়েছিলাম, এর মধ্যে একটা শাড়ি আমার ভালো লাগেনি — আপনাদেরকে জানানোর পরে এক্সচেঞ্জ করে দিয়েছেন। সত্যি, এই পেজ থেকে আপনারাও নিতে পারেন, বিশ্বস্ত একটা পেজ।',
   en:'Thank you so much — you truly keep your word. A few days ago I took 3 sarees; I did not like one of them, and after I told you, you exchanged it. Truly, you can buy from this page too — it is a trustworthy page.'},
 r2:{area:'Dhaka',areaBn:'ঢাকা',
   bn:'শাড়ির কালার আর ফল দুটোই ছবির মতোই এসেছে। ক্যাশ অন ডেলিভারিতে পেয়ে খুব নিশ্চিন্ত লেগেছে।',
   en:'The colour and fall came exactly as in the photo. Paying cash on delivery felt completely worry-free.'},
 r3:{area:'Chattogram',areaBn:'চট্টগ্রাম',
   bn:'পারিবারিক অনুষ্ঠানের জন্য অর্ডার করেছিলাম। হোয়াটসঅ্যাপে দাম নিশ্চিত করে ক্যাশ অন ডেলিভারিতে পেয়েছি — ঝামেলাহীন, মানও প্রিমিয়াম।',
   en:'Ordered for a family programme. Confirmed the price on WhatsApp and received it cash on delivery — hassle-free, premium quality.'},
 r4:{area:'Sylhet',areaBn:'সিলেট',
   bn:'পাইকারি দামে দোকানের জন্য নিয়েছি, নতুন লটের কালেকশন দেখে আবার অর্ডার করেছি।',
   en:'Bought at wholesale price for my shop; seeing the new lot, I ordered again.'},
 r5:{area:'Khulna',areaBn:'খুলনা',
   bn:'বুটিক পার্টি শাড়ির ড্রেপ সামনে থেকে সত্যিই সুন্দর। এক্সচেঞ্জ সাপোর্ট নিয়েও অভিজ্ঞতা ভালো।',
   en:'The boutique party saree drape is beautiful in person. Exchange support was a good experience too.'},
 r6:{area:'Rajshahi',areaBn:'রাজশাহী',
   bn:'মিরপুর শোরুমে গিয়ে দেখে কিনেছি — কালেকশন অনেক বড়, ব্যবহারও খুব ভালো।',
   en:'Visited the Mirpur showroom and bought after seeing it — a very large collection, and lovely service.'},
 r7:{area:'Barishal',areaBn:'বরিশাল',
   bn:'লাইভে দেখে অর্ডার করেছিলাম, শাড়ি হাতে পেয়ে বুঝলাম ইমপোর্টেড মান সত্যিই আলাদা।',
   en:'I ordered after watching the live; once the saree was in hand, I understood imported quality really is different.'},
};
const STAT_BN={'Facebook followers':'ফেসবুক অনুসারী','Running designs':'চলতি ডিজাইন','Districts · COD':'জেলায় ক্যাশ অন ডেলিভারি'};

function FlipNum({value}){ // Shukran-style smooth count-up: 0 -> value, easeOutExpo ~2s, suffix kept
  const m=String(value).match(/^([\d,]+(?:\.\d+)?)(.*)$/);const target=m?parseFloat(m[1].replace(/,/g,'')):0;const suffix=m?m[2]:'';const comma=m&&m[1].includes(',');
  const [n,setN]=useState(0);const ref=useRef(null);
  useEffect(()=>{const el=ref.current;if(!el)return;let raf;const io=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;io.disconnect();
    const t0=performance.now(),dur=2000;const tick=t=>{const p=Math.min(1,(t-t0)/dur);const eased=1-Math.pow(2,-10*p);setN(Math.round(target*(p===1?1:eased)));if(p<1)raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)},{threshold:.4});
    io.observe(el);return()=>{io.disconnect();cancelAnimationFrame(raf)}},[target]);
  return(<span ref={ref} className="countnum" aria-label={value}>{comma?n.toLocaleString('en-US'):n}{suffix}</span>);
}

export default function Home(){
  const lang=useLang();
  const [products,setProducts]=useState(seedProducts);const [reviews,setReviews]=useState(null);const [content,setContent]=useState(null);
  useEffect(()=>{const load=()=>{setProducts(getProducts().filter(p=>p.active!==false));setReviews(getReviews());setContent(getContent())};load();window.addEventListener('csw-synced',load);return()=>window.removeEventListener('csw-synced',load)},[]);
  const [q,setQ]=useState('');const [col,setCol]=useState('All');const [sort,setSort]=useState('new');
  const [showAll,setShowAll]=useState(false);const [playing,setPlaying]=useState(null);const [heroIdx,setHeroIdx]=useState(0);const [heroPrev,setHeroPrev]=useState(-1);const goHero=(n)=>{setHeroPrev(heroIdx%heroList.length);setHeroIdx(((n%heroList.length)+heroList.length)%heroList.length)};
  const touchX=useRef(null);const [lead,setLead]=useState({name:'',phone:'',shop:'',qty:''});const [leadDone,setLeadDone]=useState(false);
  const banners=((content?.banners?.length?content.banners:[]).filter(b=>b.active!==false&&b.img).sort((a,b)=>(a.order||0)-(b.order||0)));const heroList=banners.length?banners:[{img:'/brand/hero.jpg',title:'',subtitle:''}];
  useEffect(()=>{const t=setInterval(()=>{setHeroIdx(i=>{setHeroPrev(i%heroList.length);return i+1})},4500);return()=>clearInterval(t)},[heroList.length]);
  const filtered=useMemo(()=>{let a=products.filter(p=>(col==='All'||p.collection===col)&&(p.name+' '+p.sku+' '+p.collection+' '+p.color).toLowerCase().includes(q.toLowerCase()));
    if(sort==='stock')a=[...a].sort((x,y)=>y.stock-x.stock);if(sort==='name')a=[...a].sort((x,y)=>x.collection.localeCompare(y.collection));
    return a},[q,col,sort]);
  const shown=showAll?filtered:filtered.slice(0,24);
  // Admin-set hero copy is English-only: use it in EN, translated defaults in BN
  const heroEyebrow=lang==='bn'?'আসল ইমপোর্টেড শাড়ি · ১৯০ হাজার সদস্যের পরিবার':(content?.heroEyebrow||'Authentic Imported Sarees · 190K+ Community');
  const heroText=lang==='bn'?'বুটিক পার্টি, কাতান গাদোয়াল ও খাদ্দি। খুচরা ও পাইকারি, সারা দেশে ক্যাশ অন ডেলিভারি।':(content?.heroText||'Boutique party, katan gadwal & khaddi. Retail & wholesale, cash on delivery nationwide.');
  const banner=heroList[heroIdx%heroList.length];
  const visit=content?.visit||{};const visitImg=visit.img||'/products/saree-46.jpg';
  const bannerTitle=banner?.title&&(lang==='en'||/[\u0980-\u09FF]/.test(banner.title))?banner.title:'';
  const bannerSub=bannerTitle&&banner?.subtitle&&(lang==='en'||/[\u0980-\u09FF]/.test(banner.subtitle))?banner.subtitle:'';
  // Known reviews render bilingually; unknown admin reviews show as entered
  const reviewList=(reviews?.length?reviews:Object.keys(REVIEWS_I18N).map(id=>({id}))).map(r=>{
    const t=REVIEWS_I18N[r.id];
    if(!t)return{name:r.name,area:r.area,text:r.text,real:r.real};
    return{name:lang==='bn'?(t.nameBn||'ক্রেতার মতামত'):(t.name||'Customer feedback'),
      area:lang==='bn'?t.areaBn:t.area,text:lang==='bn'?t.bn:t.en,real:t.real||r.real};
  });

  const submitLead=(e)=>{e.preventDefault();
    try{const all=JSON.parse(localStorage.getItem('csw-leads')||'[]');all.unshift({...lead,at:new Date().toISOString()});localStorage.setItem('csw-leads',JSON.stringify(all));fetch('https://classy-saree-world-api.rafikhan.workers.dev/api/leads',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(all[0])}).catch(()=>{})}catch{}
    setLeadDone(true);};
  const pickCol=(c)=>{setCol(c);setShowAll(false);document.getElementById('shop')?.scrollIntoView({behavior:'smooth'})};

  return(<main>
  {/* HERO — editorial split, big-brand */}
  <section className="hero">
    <div className="hero-copy">
      <div className="eyebrow">{heroEyebrow}</div>
      <h1 style={{fontSize:'clamp(42px,5.6vw,72px)',lineHeight:1.04,margin:'20px 0'}}>{lang==='bn'?<>চলতি<br/><em style={{color:'var(--maroon)'}}>কালেকশন</em></>:<>The Running<br/><em style={{color:'var(--maroon)'}}>Collection</em></>}</h1>
      <p style={{fontSize:17,lineHeight:1.7,maxWidth:480,color:'var(--muted)'}}>{heroText}</p>
      <div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:32}}>
        <a href="#shop" className="btn btn-black">{tr(lang,`Shop ${products.length} Sarees`,`${products.length}টি শাড়ি দেখুন`)}</a>
        <a href="#wholesale" className="btn btn-line">{tr(lang,'Wholesale','পাইকারি')}</a>
      </div>

    </div>
    <div className="hero-img" onTouchStart={e=>touchX.current=e.touches[0].clientX} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-(touchX.current??0);if(Math.abs(dx)>40)goHero(heroIdx+(dx<0?1:-1))}}>
      {heroList.map((b,i)=><img key={b.id||i} src={b.img} alt={tr(lang,'Classy Saree World imported saree','ক্লাসি শাড়ি ওয়ার্ল্ডের ইমপোর্টেড শাড়ি')} className={i===heroIdx%heroList.length?'on':i===heroPrev?'prev':''} draggable={false} loading={i===0?'eager':'lazy'} fetchPriority={i===0?'high':'low'} decoding="async"/>)}{bannerTitle&&<a href={banner.link||'#shop'} style={{position:'absolute',left:0,right:0,bottom:0,zIndex:2,padding:'54px 22px 38px',color:'#fff',background:'linear-gradient(transparent,rgba(16,13,10,.82))'}}><span className="serif" style={{display:'block',fontSize:'clamp(24px,3.4vw,38px)',fontWeight:700,lineHeight:1.15}}>{bannerTitle}</span>{bannerSub&&<span style={{display:'block',marginTop:6,fontSize:14,opacity:.88}}>{bannerSub}</span>}</a>}
      <button aria-label={tr(lang,'Previous banner','আগের ব্যানার')} onClick={()=>goHero(heroIdx-1)} style={{position:'absolute',left:14,top:'50%',transform:'translateY(-50%)',width:40,height:40,borderRadius:'50%',border:'1px solid rgba(255,255,255,.5)',background:'rgba(0,0,0,.45)',color:'#fff',fontSize:20,display:'grid',placeItems:'center',zIndex:3}}>‹</button>
      <button aria-label={tr(lang,'Next banner','পরের ব্যানার')} onClick={()=>goHero(heroIdx+1)} style={{position:'absolute',right:14,top:'50%',transform:'translateY(-50%)',width:40,height:40,borderRadius:'50%',border:'1px solid rgba(255,255,255,.5)',background:'rgba(0,0,0,.45)',color:'#fff',fontSize:20,display:'grid',placeItems:'center',zIndex:3}}>›</button>
      <div className="hero-dots">{heroList.map((_,i)=><button key={i} aria-label={`${tr(lang,'Banner','ব্যানার')} ${i+1}`} className={i===heroIdx%heroList.length?'on':''} onClick={()=>goHero(i)}/>)}</div>
    </div>
  </section>

  <section style={{background:'#fff',borderBottom:'1px solid var(--line)'}}>
    <div className="wrap promise"><span>{tr(lang,'Cash on Delivery — Nationwide','সারা দেশে ক্যাশ অন ডেলিভারি')}</span><span>{tr(lang,'Authentic Imported','আসল ইমপোর্টেড')}</span><span>{tr(lang,'Retail & Wholesale','খুচরা ও পাইকারি')}</span><span>{tr(lang,'Mirpur 10 Showroom','মিরপুর ১০ শোরুম')}</span></div>
  </section>

  <section style={{background:'#14100c',color:'#fff'}}>
    <div className="wrap" style={{display:'flex',gap:34,flexWrap:'wrap',justifyContent:'space-between',padding:'44px 20px'}}>
      {(content?.stats?.length?content.stats:[{value:'190K+',label:'Facebook followers'},{value:'60',label:'Running designs'},{value:'64',label:'Districts · COD'}]).map((s,i)=>(
        <div key={i}><div className="serif" style={{fontSize:'clamp(36px,5vw,54px)',fontWeight:700,color:'var(--gold2,#d8b36a)',lineHeight:1.1}}><FlipNum value={String(s.value)}/></div>
        <div style={{fontSize:11.5,letterSpacing:'.16em',textTransform:'uppercase',color:'rgba(255,255,255,.65)',fontWeight:700,marginTop:6}}>{lang==='bn'?(STAT_BN[s.label]||s.label):s.label}</div></div>))}
    </div>
  </section>

  {/* COLLECTIONS */}
  <section id="collections" className="wrap" style={{padding:'68px 24px 8px'}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'end',gap:18,flexWrap:'wrap',marginBottom:28}}>
      <div><div className="eyebrow">{tr(lang,'Collections','কালেকশন')}</div><h2 style={{fontSize:'clamp(30px,4vw,46px)',marginTop:10}}>{tr(lang,'Shop by collection','কালেকশন অনুযায়ী কিনুন')}</h2></div>
      <a href="#shop" style={{fontWeight:800,fontSize:13,letterSpacing:'.12em',textTransform:'uppercase',display:'inline-flex',gap:8,alignItems:'center'}}>{tr(lang,'View all','সব দেখুন')} <ArrowRight size={16}/></a>
    </div>
    <div className="colgrid">
      {COLLECTIONS.slice(1).map(c=>{const BEST={'Boutique Party':49,'Katan Gadwal':50,'Boutique Khaddi':45,'Premium Imported':46,'Budget Party':59,'Wedding & Festive':60};const p=products.find(x=>x.id===BEST[c])||products.find(x=>x.collection===c);return(
        <button key={c} className="coltile" onClick={()=>pickCol(c)}>
          <img src={p.img} alt={colName(lang,c)} loading="lazy"/>
          <span className="cap"><span className="serif" style={{display:'block',fontSize:19,fontWeight:700,lineHeight:1.2}}>{colName(lang,c)}</span>
          <span style={{fontSize:12,color:'var(--gold2)',fontWeight:800,letterSpacing:'.08em',textTransform:'uppercase'}}>{tr(lang,`${products.filter(x=>x.collection===c).length} designs →`,`${products.filter(x=>x.collection===c).length}টি ডিজাইন →`)}</span></span>
        </button>)})}
    </div>
  </section>

  {/* BEST POSE EDIT — drag showcase */}
  <section style={{padding:'68px 0 8px',background:'#fffdf7'}}>
    <div className="wrap" style={{padding:'0 24px',display:'flex',justifyContent:'space-between',alignItems:'end',gap:18,flexWrap:'wrap',marginBottom:26}}>
      <div><div className="eyebrow">{tr(lang,'The Best Pose Edit','সেরা পোজের সংগ্রহ')}</div><h2 style={{fontSize:'clamp(30px,4vw,46px)',marginTop:10}}>{tr(lang,'Our finest drapes','আমাদের সেরা ড্রেপ')}</h2></div>
      <span style={{fontWeight:800,fontSize:13,letterSpacing:'.12em',textTransform:'uppercase',color:'var(--muted)'}}>{tr(lang,'← Drag / swipe →','← টানুন / সোয়াইপ করুন →')}</span>
    </div>
    <div className="dragrail wrap" style={{paddingLeft:24}}>
      {[49,50,46,59,60,45,43,52,55,53].map(id=>{const p=products.find(x=>x.id===id);return(
        <a key={id} href={`/product/${id}`} className="dragcard">
          <img src={p.img} alt={prodName(lang,p)} loading="lazy" draggable={false}/>
          <span style={{display:'block',padding:'14px 16px'}}><span className="serif" style={{display:'block',fontSize:18,fontWeight:700}}>{prodName(lang,p)}</span>
          <span style={{fontSize:12.5,color:'var(--muted)',fontWeight:700}}>{p.sku} · {colName(lang,p.collection)} · {p.price?'৳'+Number(p.price).toLocaleString():tr(lang,'Price on request','দাম জানতে যোগাযোগ করুন')}</span></span>
        </a>)})}
    </div>
  </section>

  {/* SHOP */}
  <section id="shop" className="wrap" style={{padding:'68px 24px'}}>
    <div style={{display:'flex',alignItems:'end',justifyContent:'space-between',gap:18,flexWrap:'wrap',marginBottom:26}}>
      <div><div className="eyebrow">{tr(lang,'Running Collection','চলতি কালেকশন')}</div>
      <h2 style={{fontSize:'clamp(30px,4vw,46px)',marginTop:10}}>{tr(lang,"This week's sarees",'এই সপ্তাহের শাড়ি')}</h2></div>
      <p style={{color:'var(--muted)',maxWidth:430,lineHeight:1.65}}>{tr(lang,'Tap a saree for details. No advance.','বিস্তারিত জানতে শাড়িতে ট্যাপ করুন। অগ্রিম লাগবে না।')}</p>
    </div>
    <div style={{display:'flex',gap:12,flexWrap:'wrap',alignItems:'center',marginBottom:16}}>
      <div style={{position:'relative',flex:'1 1 260px'}}><Search size={18} style={{position:'absolute',left:15,top:15,color:'var(--muted)'}}/>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder={tr(lang,'Search saree, colour, collection or SKU…','শাড়ি, রঙ, কালেকশন বা কোড খুঁজুন…')} style={{paddingLeft:44,borderRadius:999}}/></div>
      <select value={sort} onChange={e=>setSort(e.target.value)} style={{width:'auto',borderRadius:999,fontWeight:700}}>
        <option value="new">{tr(lang,'Sort: Newest','সাজান: নতুন আগে')}</option><option value="stock">{tr(lang,'Sort: In stock','সাজান: স্টক অনুযায়ী')}</option><option value="name">{tr(lang,'Sort: Collection','সাজান: কালেকশন')}</option></select>
    </div>
    <div className="no-scrollbar" style={{display:'flex',gap:10,overflowX:'auto',paddingBottom:6,marginBottom:30}}>
      {COLLECTIONS.map(c=><button key={c} className={`chip ${col===c?'on':''}`} onClick={()=>{setCol(c);setShowAll(false)}}>{colName(lang,c)}</button>)}
    </div>
    {filtered.length===0?<p style={{textAlign:'center',color:'var(--muted)',padding:50}}>{tr(lang,'No saree matches — ask Iris.','কোনো শাড়ি মেলেনি — আইরিসকে জিজ্ঞেস করুন।')}</p>:
    <div className="pgrid">{shown.map(p=><ProductCard key={p.id} p={p}/>)}</div>}
    {!showAll&&filtered.length>24&&<div style={{textAlign:'center',marginTop:44}}>
      <button className="btn btn-line" onClick={()=>setShowAll(true)}>{tr(lang,`Show All ${filtered.length} Sarees`,`সব ${filtered.length}টি শাড়ি দেখুন`)}</button></div>}
  </section>

  {/* EDITORIAL BANNER */}
  <section style={{position:'relative',overflow:'hidden'}}>
    <img loading="lazy" decoding="async" src="/products/saree-48.jpg" alt={tr(lang,'Classy Saree World festive collection','ক্লাসি শাড়ি ওয়ার্ল্ডের উৎসবের কালেকশন')} style={{width:'100%',height:'min(62vh,560px)',minHeight:380,objectFit:'cover',objectPosition:'top center'}}/>
    <div style={{position:'absolute',inset:0,background:'linear-gradient(90deg,rgba(16,13,10,.78),rgba(16,13,10,.15) 60%,transparent)',display:'flex',alignItems:'center'}}>
      <div className="wrap" style={{color:'#fff',width:'100%'}}>
        <div className="eyebrow" style={{color:'var(--gold2)'}}>{colName(lang,'Wedding & Festive')}</div>
        <h2 style={{fontSize:'clamp(34px,5vw,58px)',lineHeight:1.08,margin:'16px 0',maxWidth:560}}>{lang==='bn'?<>স্মরণীয় দিনের<br/>সাজ</>:<>Dress for the day<br/>everyone remembers</>}</h2>
        <button className="btn btn-white" onClick={()=>pickCol('Wedding & Festive')}>{tr(lang,'Shop Festive','উৎসবের শাড়ি কিনুন')}</button>
      </div>
    </div>
  </section>

  {/* WHY CLASSY */}
  <section className="wrap" style={{padding:'68px 24px'}}>
    <div style={{textAlign:'center',marginBottom:40}}><div className="eyebrow">{tr(lang,'The Classy Promise','ক্লাসির প্রতিশ্রুতি')}</div>
      <h2 style={{fontSize:'clamp(30px,4vw,46px)',marginTop:10}}>{lang==='bn'?<><FlipNum value="190,000+"/> নারীর আস্থা</>:<>Why <FlipNum value="190,000+"/> women shop with us</>}</h2></div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:18}}>
      {[[Truck,tr(lang,'Cash on Delivery','ক্যাশ অন ডেলিভারি'),tr(lang,'Pay at your door. No advance.','দরজায় পেয়ে টাকা দিন। অগ্রিম লাগবে না।')],
        [ShieldCheck,tr(lang,'Authentic Imported','আসল ইমপোর্টেড'),tr(lang,'Real imported lots, honest quality.','আসল ইমপোর্টেড লট, সৎ মান।')],
        [RefreshCcw,tr(lang,'Exchange Support','এক্সচেঞ্জ সাপোর্ট'),tr(lang,'Not right? Message us.','পছন্দ না হলে জানান।')],
        [Store,tr(lang,'Real Showroom','আসল শোরুম'),tr(lang,'Mirpur 10, Lift 12. Come and drape.','মিরপুর ১০, লিফট ১২। এসে পরে দেখুন।')]].map(([Icon,t,s])=>(
        <div key={t} style={{border:'1px solid var(--line)',padding:'30px 26px',background:'#fff'}}>
          <Icon size={30} color="var(--gold)"/><h3 style={{fontSize:21,margin:'16px 0 8px'}}>{t}</h3>
          <p style={{color:'var(--muted)',lineHeight:1.7,fontSize:15}}>{s}</p></div>))}
    </div>
  </section>

  {/* VIDEOS */}
  <section id="videos" style={{background:'var(--black)',color:'#fff',padding:'68px 0'}}>
    <div className="wrap">
      <div className="eyebrow" style={{color:'var(--gold2)'}}>{tr(lang,'Live From Our Page','আমাদের পেজ থেকে লাইভ')}</div>
      <h2 style={{fontSize:'clamp(30px,4vw,46px)',margin:'12px 0 32px'}}>{tr(lang,'See it drape','ড্রেপ দেখে সিদ্ধান্ত নিন')}</h2>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))',gap:16}}>
        {REELS.map(r=>(
        <div key={r.id} style={{background:'#1a150d',border:'1px solid #33291a',overflow:'hidden'}}>
          {playing===r.id?
            <iframe title={tr(lang,r.title,r.titleBn)} src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent('https://www.facebook.com/reel/'+r.id)}&show_text=false&autoplay=true`}
              style={{width:'100%',aspectRatio:'9/13',border:'none',display:'block'}} allow="autoplay; encrypted-media" allowFullScreen/>:
            <button onClick={()=>setPlaying(r.id)} style={{position:'relative',display:'block',width:'100%',padding:0}}>
              <img src={r.poster} alt={tr(lang,r.title,r.titleBn)} loading="lazy" style={{width:'100%',aspectRatio:'9/13',objectFit:'cover',objectPosition:'top'}}/>
              <span style={{position:'absolute',inset:0,display:'grid',placeItems:'center',background:'linear-gradient(transparent 55%,rgba(0,0,0,.7))'}}>
                <span style={{width:62,height:62,borderRadius:'50%',background:'#fff',display:'grid',placeItems:'center',color:'#000'}}><Play size={26} fill="#000"/></span></span>
            </button>}
          <div style={{padding:16}}><div style={{fontWeight:800,lineHeight:1.4,fontSize:15}}>{tr(lang,r.title,r.titleBn)}</div>
          <div style={{fontSize:13,opacity:.65,marginTop:4}}>{tr(lang,r.views,r.viewsBn)}</div></div>
        </div>))}
      </div>
      <div style={{textAlign:'center',marginTop:34}}><a className="btn btn-white" href="https://www.facebook.com/Classysareeworld/reels" target="_blank" rel="noreferrer">{tr(lang,'Watch All Reels on Facebook','ফেসবুকে সব রিল দেখুন')}</a></div>
    </div>
  </section>

  {/* REVIEWS — scrollable rail, equal cards */}
  <section id="reviews" style={{background:'var(--ivory)',padding:'68px 0'}}>
    <div className="wrap" style={{display:'flex',justifyContent:'space-between',alignItems:'end',gap:18,flexWrap:'wrap',marginBottom:30}}>
      <div><div className="eyebrow">{tr(lang,'Customer Love','ক্রেতাদের ভালোবাসা')}</div><h2 style={{fontSize:'clamp(30px,4vw,46px)',marginTop:10}}>{tr(lang,'What our customers say','ক্রেতারা যা বলেন')}</h2></div>
      <span style={{fontWeight:800,fontSize:13,letterSpacing:'.12em',textTransform:'uppercase',color:'var(--muted)'}}>{tr(lang,'← Scroll reviews →','← রিভিউ স্ক্রল করুন →')}</span>
    </div>
    <div className="dragrail wrap">
      {reviewList.map((r,i)=>(
        <figure key={i} className="dragcard" style={{padding:26,display:'flex',flexDirection:'column'}}>
          <div style={{display:'flex',gap:3,color:'var(--gold)'}}>{Array(5).fill(0).map((_,j)=><Star key={j} size={15} fill="var(--gold)"/>)}</div>
          <blockquote style={{lineHeight:1.75,margin:'14px 0',fontSize:15,flex:1}}>{r.text}</blockquote>
          <figcaption style={{fontSize:13,color:'var(--muted)',fontWeight:700}}>{r.name} · {r.area}{r.real?' · '+tr(lang,'Real Facebook review · English translation','ফেসবুকের আসল রিভিউ'):''}</figcaption>
        </figure>))}
    </div>
    <p style={{textAlign:'center',color:'var(--muted)',fontSize:13.5,marginTop:10}}>{lang==='bn'?<>আমাদের <a href="https://www.facebook.com/Classysareeworld" target="_blank" rel="noreferrer" style={{fontWeight:800,color:'var(--gold)'}}>ফেসবুক পেজে</a> রিভিউ পড়ুন ও লিখুন।</>:<>Read &amp; write reviews on our <a href="https://www.facebook.com/Classysareeworld" target="_blank" rel="noreferrer" style={{fontWeight:800,color:'var(--gold)'}}>Facebook page</a>.</>}</p>
  </section>

  {/* WHOLESALE */}
  <section id="wholesale" className="wrap" style={{padding:'68px 24px',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))',gap:44,alignItems:'center'}}>
    <div>
      <div className="eyebrow">{tr(lang,'Wholesale','পাইকারি')}</div>
      <h2 style={{fontSize:'clamp(30px,4vw,46px)',margin:'12px 0 14px'}}>{lang==='bn'?<>দোকান আছে?<br/>ক্লাসি রাখুন।</>:<>Run a shop?<br/>Stock Classy.</>}</h2>
      <p style={{color:'var(--muted)',lineHeight:1.75,fontSize:16.5}}>{tr(lang,'Imported sarees for retailers, nationwide.','সারা দেশের খুচরা বিক্রেতাদের জন্য ইমপোর্টেড শাড়ি।')}</p>
      <ul style={{listStyle:'none',marginTop:22,display:'grid',gap:13,fontWeight:700}}>
        {[tr(lang,'Weekly new lots','প্রতি সপ্তাহে নতুন লট'),tr(lang,'Trade price on WhatsApp','হোয়াটসঅ্যাপে পাইকারি দাম'),tr(lang,'Nationwide dispatch','সারা দেশে পাঠানো হয়'),tr(lang,'Showroom pickup','শোরুম থেকে সংগ্রহ')].map(t=>
        <li key={t} style={{display:'flex',gap:11,alignItems:'center'}}><Check color="var(--gold)" size={19}/>{t}</li>)}
      </ul>
    </div>
    <div style={{background:'#fff',border:'1px solid var(--line)',padding:30}}>
      {leadDone?<div style={{textAlign:'center',padding:20}}><PackageCheck size={46} color="var(--gold)" style={{margin:'0 auto'}}/>
        <h3 style={{fontSize:24,margin:'14px 0 8px'}}>{tr(lang,'Request received!','অনুরোধ পেয়েছি!')}</h3>
        <p style={{color:'var(--muted)',lineHeight:1.65}}>{tr(lang,'We will WhatsApp the catalogue shortly.','শীঘ্রই হোয়াটসঅ্যাপে ক্যাটালগ পাঠাব।')}</p>
        <a className="btn btn-wa" style={{marginTop:18}} target="_blank" rel="noreferrer" href={wa(lang==='bn'?`আসসালামু আলাইকুম! পাইকারি অনুসন্ধান: ${lead.shop||lead.name}। পরিমাণ: ${lead.qty}`:`Assalamu alaikum! Wholesale enquiry from ${lead.shop||lead.name}. Quantity: ${lead.qty}`)}><MessageCircle size={17}/> {tr(lang,'Message on WhatsApp','হোয়াটসঅ্যাপে বার্তা পাঠান')}</a></div>:
      <form onSubmit={submitLead} style={{display:'grid',gap:15}}>
        <h3 style={{fontSize:23}}>{tr(lang,'Wholesale enquiry','পাইকারি অনুসন্ধান')}</h3>
        <div><label>{tr(lang,'Your name','আপনার নাম')}</label><input required value={lead.name} onChange={e=>setLead({...lead,name:e.target.value})} placeholder={tr(lang,'Full name','পুরো নাম')}/></div>
        <div><label>{tr(lang,'WhatsApp number','হোয়াটসঅ্যাপ নম্বর')}</label><input required value={lead.phone} onChange={e=>setLead({...lead,phone:e.target.value})} placeholder="01XXXXXXXXX"/></div>
        <div><label>{tr(lang,'Shop name & district','দোকানের নাম ও জেলা')}</label><input required value={lead.shop} onChange={e=>setLead({...lead,shop:e.target.value})} placeholder={tr(lang,'e.g. Rahman Fashion, Chattogram','যেমন: রহমান ফ্যাশন, চট্টগ্রাম')}/></div>
        <div><label>{tr(lang,'Approx. quantity','আনুমানিক পরিমাণ')}</label><select value={lead.qty} onChange={e=>setLead({...lead,qty:e.target.value})}><option value="">{tr(lang,'Select','নির্বাচন করুন')}</option><option value="10–30">10–30 {tr(lang,'pcs','টি')}</option><option value="30–100">30–100 {tr(lang,'pcs','টি')}</option><option value="100+">100+ {tr(lang,'pcs','টি')}</option></select></div>
        <button className="btn btn-black" style={{width:'100%'}}>{tr(lang,'Request Wholesale Catalogue','পাইকারি ক্যাটালগ চাই')}</button>
      </form>}
    </div>
  </section>

  {/* SHOWROOM */}
  <section id="showroom" style={{background:'var(--cream)',padding:'68px 0'}}>
    <div className="wrap" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))',gap:44,alignItems:'center'}}>
      {/\.(mp4|webm|mov)(\?|$)/i.test(visitImg)?<video src={visitImg} controls playsInline style={{aspectRatio:'4/5',objectFit:'cover',objectPosition:'top',width:'100%'}}/>:<img src={visitImg} alt={tr(lang,visit.title||'Classy Saree World collection',visit.titleBn||'ক্লাসি শাড়ি ওয়ার্ল্ডের কালেকশন')} loading="lazy" style={{aspectRatio:'4/5',objectFit:'cover',objectPosition:'top',width:'100%'}}/>}
      <div>
        <div className="eyebrow">{tr(lang,visit.eyebrow||'Visit Us',visit.eyebrowBn||visit.eyebrow||'আসুন')}</div>
        <h2 style={{fontSize:'clamp(30px,4vw,46px)',margin:'12px 0 16px'}}>{tr(lang,visit.title||'Mirpur 10 showroom',visit.titleBn||visit.title||'মিরপুর ১০ শোরুম')}</h2>
        <p style={{color:'var(--muted)',lineHeight:1.8,fontSize:16.5,whiteSpace:'pre-line'}}>{tr(lang,visit.address||'Mirpur 10 Metro Station, Metro Pillar No. 242, BFC Restaurant Building, Lift 12, Dhaka',visit.addressBn||visit.address||'মিরপুর ১০ মেট্রো স্টেশন, মেট্রো পিলার নং ২৪২, বিএফসি রেস্টুরেন্ট বিল্ডিং, লিফট ১২, ঢাকা')}</p>
        <div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:28}}>
          <a className="btn btn-black" href={'tel:+'+String(visit.phone||'01726-245057').replace(/\D/g,'').replace(/^0/,'880')}><Phone size={16}/> {visit.phone||'01726-245057'}</a>
          <a className="btn btn-wa" target="_blank" rel="noreferrer" href={'https://wa.me/'+String(visit.whatsapp||'8801334996622').replace(/\D/g,'')+'?text='+encodeURIComponent(tr(lang,'Assalamu alaikum! I want to visit your showroom.','আসসালামু আলাইকুম! আমি আপনাদের শোরুমে আসতে চাই।'))}><MessageCircle size={16}/> {tr(lang,'WhatsApp Us','হোয়াটসঅ্যাপ করুন')}</a>
          <a className="btn btn-line" target="_blank" rel="noreferrer" href={visit.maps||'https://www.google.com/maps/search/Mirpur+10+Metro+Station+BFC+Restaurant+Building+Dhaka'}><MapPin size={16}/> {tr(lang,'Directions','দিকনির্দেশনা')}</a>
        </div>
        <div style={{marginTop:30,background:'#fff',border:'1px solid var(--line)',padding:22,display:'flex',gap:14,alignItems:'center'}}>
          <img src="/brand/logo.jpg" alt="" style={{width:52,height:52,borderRadius:'50%',objectFit:'cover',flex:'none'}}/>
          <p style={{lineHeight:1.65,fontSize:15}}>{lang==='bn'?<><b>আইরিস</b> — আমাদের এআই এজেন্ট। সাহায্যের জন্য <b>আইরিসকে জিজ্ঞেস করুন</b> চাপুন।</>:<><b>Meet Iris</b>, our AI Agent — tap <b>Ask Iris</b> for instant help.</>}</p>
        </div>
      </div>
    </div>
  </section>
  </main>);
}
