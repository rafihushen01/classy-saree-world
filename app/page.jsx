'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {Search,MessageCircle,Play,Star,Check,MapPin,Phone,PackageCheck,ArrowRight,Truck,RefreshCcw,Store,ShieldCheck} from 'lucide-react';
import {products as seedProducts,wa,COLLECTIONS} from '../lib/catalog';
import {getProducts,getReviews,getContent} from '../lib/csw-store';
import {ProductCard} from '../components/Chrome';

const REELS=[
 {id:'1850062006238471',title:'Premium Quality Boutique Party Saree',views:'From our Facebook page',poster:'/products/saree-41.jpg'},
 {id:'1177243838355912',title:'Katan Gadwal Saree',views:'From our Facebook page',poster:'/products/saree-42.jpg'},
 {id:'1951765529149996',title:'Party Saree Collection',views:'From our Facebook page',poster:'/products/saree-43.jpg'},
 {id:'29440221675647692',title:'Boutique Party Saree — Live Collection',views:'5.7K views on Facebook',poster:'/products/saree-44.jpg'},
];
const REAL_REVIEW={name:'Sajeda Islam',when:'13 August 2026 · Facebook recommendation',text:'অনেক অনেক ধন্যবাদ, আপনাদের কথা কাজে মিল রয়েছে। কয়দিন আগে আমি ৩টা শাড়ি নিয়েছিলাম, এর মধ্যে একটা শাড়ি আমার ভালো লাগেনি — আপনাদেরকে জানানোর পরে এক্সচেঞ্জ করে দিয়েছেন। সত্যি, এই পেজ থেকে আপনারাও নিতে পারেন, বিশ্বস্ত একটা পেজ।'};
const FEEDBACK=[
 {area:'Dhaka',text:'শাড়ির কালার আর ফল দুটোই ছবির মতোই এসেছে। ক্যাশ অন ডেলিভারিতে পেয়ে খুব নিশ্চিন্ত লেগেছে।'},
 {area:'Chattogram',text:'Ordered for a family program. WhatsApp-e price confirm kore COD-te peyechi — hassle-free, quality premium.'},
 {area:'Sylhet',text:'পাইকারি দামে দোকানের জন্য নিয়েছি, নতুন লটের কালেকশন দেখে আবার অর্ডার করেছি।'},
 {area:'Khulna',text:'The boutique party saree drape is beautiful in person. Exchange support niyeo bhalo experience.'},
 {area:'Rajshahi',text:'মিরপুর শোরুমে গিয়ে দেখে কিনেছি — কালেকশন অনেক বড়, ব্যবহারও খুব ভালো।'},
 {area:'Barishal',text:'Live-e dekhe order korechilam, saree hate peye bujhlam imported quality sotti-i alada.'},
];

function FlipNum({value}){ // Shukran-style smooth count-up: 0 -> value, easeOutExpo ~2s, suffix kept
  const m=String(value).match(/^([\d,]+(?:\.\d+)?)(.*)$/);const target=m?parseFloat(m[1].replace(/,/g,'')):0;const suffix=m?m[2]:'';const comma=m&&m[1].includes(',');
  const [n,setN]=useState(0);const ref=useRef(null);
  useEffect(()=>{const el=ref.current;if(!el)return;let raf;const io=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;io.disconnect();
    const t0=performance.now(),dur=2000;const tick=t=>{const p=Math.min(1,(t-t0)/dur);const eased=1-Math.pow(2,-10*p);setN(Math.round(target*(p===1?1:eased)));if(p<1)raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)},{threshold:.4});
    io.observe(el);return()=>{io.disconnect();cancelAnimationFrame(raf)}},[target]);
  return(<span ref={ref} className="countnum" aria-label={value}>{comma?n.toLocaleString('en-US'):n}{suffix}</span>);
}

export default function Home(){
  const [products,setProducts]=useState(seedProducts);const [reviews,setReviews]=useState(null);const [content,setContent]=useState(null);
  useEffect(()=>{const load=()=>{setProducts(getProducts().filter(p=>p.active!==false));setReviews(getReviews());setContent(getContent())};load();window.addEventListener('csw-synced',load);return()=>window.removeEventListener('csw-synced',load)},[]);
  const [q,setQ]=useState('');const [col,setCol]=useState('All');const [sort,setSort]=useState('new');
  const [showAll,setShowAll]=useState(false);const [playing,setPlaying]=useState(null);const [heroIdx,setHeroIdx]=useState(0);
  const touchX=useRef(null);const [lead,setLead]=useState({name:'',phone:'',shop:'',qty:''});const [leadDone,setLeadDone]=useState(false);
  const banners=((content?.banners?.length?content.banners:[]).filter(b=>b.active!==false&&b.img).sort((a,b)=>(a.order||0)-(b.order||0)));const heroList=banners.length?banners:[{img:'/brand/hero.jpg',title:'',subtitle:''}];
  useEffect(()=>{const t=setInterval(()=>setHeroIdx(i=>(i+1)%heroList.length),4500);return()=>clearInterval(t)},[heroList.length]);
  const filtered=useMemo(()=>{let a=products.filter(p=>(col==='All'||p.collection===col)&&(p.name+' '+p.sku+' '+p.collection+' '+p.color).toLowerCase().includes(q.toLowerCase()));
    if(sort==='stock')a=[...a].sort((x,y)=>y.stock-x.stock);if(sort==='name')a=[...a].sort((x,y)=>x.collection.localeCompare(y.collection));
    return a},[q,col,sort]);
  const shown=showAll?filtered:filtered.slice(0,24);
  
  const submitLead=(e)=>{e.preventDefault();
    try{const all=JSON.parse(localStorage.getItem('csw-leads')||'[]');all.unshift({...lead,at:new Date().toISOString()});localStorage.setItem('csw-leads',JSON.stringify(all));fetch('https://classy-saree-world-api.rafikhan.workers.dev/api/leads',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(all[0])}).catch(()=>{})}catch{}
    setLeadDone(true);};
  const pickCol=(c)=>{setCol(c);setShowAll(false);document.getElementById('shop')?.scrollIntoView({behavior:'smooth'})};

  return(<main>
  {/* HERO — editorial split, big-brand */}
  <section className="hero">
    <div className="hero-copy">
      <div className="eyebrow">{content?.heroEyebrow||'Authentic Imported Sarees · Est. with 190K+ Community'}</div>
      <h1 style={{fontSize:'clamp(42px,5.6vw,72px)',lineHeight:1.04,margin:'20px 0'}}>The Running<br/><em style={{color:'var(--maroon)'}}>Collection</em></h1>
      <p style={{fontSize:17,lineHeight:1.7,maxWidth:480,color:'var(--muted)'}}>{content?.heroText||'Boutique party, katan gadwal & khaddi sarees — photographed from our own running lots. Retail & wholesale, cash on delivery across Bangladesh.'}</p>
      <div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:32}}>
        <a href="#shop" className="btn btn-black">Shop {products.length} Sarees</a>
        <a href="#wholesale" className="btn btn-line">Wholesale</a>
      </div>

    </div>
    <div className="hero-img" onTouchStart={e=>touchX.current=e.touches[0].clientX} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-(touchX.current??0);if(Math.abs(dx)>40)setHeroIdx(i=>(i+(dx<0?1:heroList.length-1))%heroList.length)}}>
      {heroList.map((b,i)=><img key={b.id||i} src={b.img} alt={b.title||'Classy Saree World imported saree'} className={i===heroIdx%heroList.length?'on':''} draggable={false}/>)}{(heroList[heroIdx%heroList.length]?.title)&&<a href={heroList[heroIdx%heroList.length].link||'#shop'} style={{position:'absolute',left:0,right:0,bottom:0,zIndex:2,padding:'54px 22px 38px',color:'#fff',background:'linear-gradient(transparent,rgba(16,13,10,.82))'}}><span className="serif" style={{display:'block',fontSize:'clamp(24px,3.4vw,38px)',fontWeight:700,lineHeight:1.15}}>{heroList[heroIdx%heroList.length].title}</span>{heroList[heroIdx%heroList.length].subtitle&&<span style={{display:'block',marginTop:6,fontSize:14,opacity:.88}}>{heroList[heroIdx%heroList.length].subtitle}</span>}</a>}
      <button aria-label="Previous banner" onClick={()=>setHeroIdx(i=>(i+heroList.length-1)%heroList.length)} style={{position:'absolute',left:14,top:'50%',transform:'translateY(-50%)',width:40,height:40,borderRadius:'50%',border:'1px solid rgba(255,255,255,.5)',background:'rgba(0,0,0,.45)',color:'#fff',fontSize:20,display:'grid',placeItems:'center',zIndex:3}}>‹</button>
      <button aria-label="Next banner" onClick={()=>setHeroIdx(i=>(i+1)%heroList.length)} style={{position:'absolute',right:14,top:'50%',transform:'translateY(-50%)',width:40,height:40,borderRadius:'50%',border:'1px solid rgba(255,255,255,.5)',background:'rgba(0,0,0,.45)',color:'#fff',fontSize:20,display:'grid',placeItems:'center',zIndex:3}}>›</button>
      <div className="hero-dots">{heroList.map((_,i)=><button key={i} aria-label={`Banner ${i+1}`} className={i===heroIdx%heroList.length?'on':''} onClick={()=>setHeroIdx(i)}/>)}</div>
    </div>
  </section>

  <section style={{background:'#fff',borderBottom:'1px solid var(--line)'}}>
    <div className="wrap promise"><span>Cash on Delivery — সারা দেশে</span><span>Authentic Imported</span><span>Retail &amp; Wholesale</span><span>Mirpur 10 Showroom</span></div>
  </section>

  <section style={{background:'#14100c',color:'#fff'}}>
    <div className="wrap" style={{display:'flex',gap:34,flexWrap:'wrap',justifyContent:'space-between',padding:'44px 20px'}}>
      {(content?.stats?.length?content.stats:[{value:'190K+',label:'Facebook followers'},{value:'60',label:'Running designs'},{value:'64',label:'Districts · COD'}]).map((s,i)=>(
        <div key={i}><div className="serif" style={{fontSize:'clamp(36px,5vw,54px)',fontWeight:700,color:'var(--gold2,#d8b36a)',lineHeight:1.1}}><FlipNum value={String(s.value)}/></div>
        <div style={{fontSize:11.5,letterSpacing:'.16em',textTransform:'uppercase',color:'rgba(255,255,255,.65)',fontWeight:700,marginTop:6}}>{s.label}</div></div>))}
    </div>
  </section>

  {/* COLLECTIONS */}
  <section id="collections" className="wrap" style={{padding:'68px 24px 8px'}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'end',gap:18,flexWrap:'wrap',marginBottom:28}}>
      <div><div className="eyebrow">Collections</div><h2 style={{fontSize:'clamp(30px,4vw,46px)',marginTop:10}}>Shop by collection</h2></div>
      <a href="#shop" style={{fontWeight:800,fontSize:13,letterSpacing:'.12em',textTransform:'uppercase',display:'inline-flex',gap:8,alignItems:'center'}}>View all <ArrowRight size={16}/></a>
    </div>
    <div className="colgrid">
      {COLLECTIONS.slice(1).map(c=>{const BEST={'Boutique Party':49,'Katan Gadwal':50,'Boutique Khaddi':45,'Premium Imported':46,'Budget Party':59,'Wedding & Festive':60};const p=products.find(x=>x.id===BEST[c])||products.find(x=>x.collection===c);return(
        <button key={c} className="coltile" onClick={()=>pickCol(c)}>
          <img src={p.img} alt={c} loading="lazy"/>
          <span className="cap"><span className="serif" style={{display:'block',fontSize:19,fontWeight:700,lineHeight:1.2}}>{c}</span>
          <span style={{fontSize:12,color:'var(--gold2)',fontWeight:800,letterSpacing:'.08em',textTransform:'uppercase'}}>{products.filter(x=>x.collection===c).length} designs →</span></span>
        </button>)})}
    </div>
  </section>

  {/* BEST POSE EDIT — drag showcase */}
  <section style={{padding:'68px 0 8px',background:'#fffdf7'}}>
    <div className="wrap" style={{padding:'0 24px',display:'flex',justifyContent:'space-between',alignItems:'end',gap:18,flexWrap:'wrap',marginBottom:26}}>
      <div><div className="eyebrow">The Best Pose Edit</div><h2 style={{fontSize:'clamp(30px,4vw,46px)',marginTop:10}}>Drag through our finest drapes</h2></div>
      <span style={{fontWeight:800,fontSize:13,letterSpacing:'.12em',textTransform:'uppercase',color:'var(--muted)'}}>← Drag / swipe →</span>
    </div>
    <div className="dragrail wrap" style={{paddingLeft:24}}>
      {[49,50,46,59,60,45,43,52,55,53].map(id=>{const p=products.find(x=>x.id===id);return(
        <a key={id} href={`/product/${id}`} className="dragcard">
          <img src={p.img} alt={p.name} loading="lazy" draggable={false}/>
          <span style={{display:'block',padding:'14px 16px'}}><span className="serif" style={{display:'block',fontSize:18,fontWeight:700}}>{p.name}</span>
          <span style={{fontSize:12.5,color:'var(--muted)',fontWeight:700}}>{p.sku} · {p.collection} · {p.price?'৳'+Number(p.price).toLocaleString():'Price on request'}</span></span>
        </a>)})}
    </div>
  </section>

  {/* SHOP */}
  <section id="shop" className="wrap" style={{padding:'68px 24px'}}>
    <div style={{display:'flex',alignItems:'end',justifyContent:'space-between',gap:18,flexWrap:'wrap',marginBottom:26}}>
      <div><div className="eyebrow">Running Collection</div>
      <h2 style={{fontSize:'clamp(30px,4vw,46px)',marginTop:10}}>This week's sarees</h2></div>
      <p style={{color:'var(--muted)',maxWidth:430,lineHeight:1.65}}>Tap any saree for full details. Every price shown upfront — COD, no advance.</p>
    </div>
    <div style={{display:'flex',gap:12,flexWrap:'wrap',alignItems:'center',marginBottom:16}}>
      <div style={{position:'relative',flex:'1 1 260px'}}><Search size={18} style={{position:'absolute',left:15,top:15,color:'var(--muted)'}}/>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search saree, colour, collection or SKU…" style={{paddingLeft:44,borderRadius:999}}/></div>
      <select value={sort} onChange={e=>setSort(e.target.value)} style={{width:'auto',borderRadius:999,fontWeight:700}}>
        <option value="new">Sort: Newest</option><option value="stock">Sort: In stock</option><option value="name">Sort: Collection</option></select>
    </div>
    <div className="no-scrollbar" style={{display:'flex',gap:10,overflowX:'auto',paddingBottom:6,marginBottom:30}}>
      {COLLECTIONS.map(c=><button key={c} className={`chip ${col===c?'on':''}`} onClick={()=>{setCol(c);setShowAll(false)}}>{c}</button>)}
    </div>
    {filtered.length===0?<p style={{textAlign:'center',color:'var(--muted)',padding:50}}>No saree matches — ask Iris, new lots arrive every week.</p>:
    <div className="pgrid">{shown.map(p=><ProductCard key={p.id} p={p}/>)}</div>}
    {!showAll&&filtered.length>24&&<div style={{textAlign:'center',marginTop:44}}>
      <button className="btn btn-line" onClick={()=>setShowAll(true)}>Show All {filtered.length} Sarees</button></div>}
  </section>

  {/* EDITORIAL BANNER */}
  <section style={{position:'relative',overflow:'hidden'}}>
    <img src="/products/saree-48.jpg" alt="Classy Saree World festive collection" style={{width:'100%',height:'min(62vh,560px)',minHeight:380,objectFit:'cover',objectPosition:'top center'}}/>
    <div style={{position:'absolute',inset:0,background:'linear-gradient(90deg,rgba(16,13,10,.78),rgba(16,13,10,.15) 60%,transparent)',display:'flex',alignItems:'center'}}>
      <div className="wrap" style={{color:'#fff',width:'100%'}}>
        <div className="eyebrow" style={{color:'var(--gold2)'}}>Wedding &amp; Festive</div>
        <h2 style={{fontSize:'clamp(34px,5vw,58px)',lineHeight:1.08,margin:'16px 0',maxWidth:560}}>Dress for the day<br/>everyone remembers</h2>
        <button className="btn btn-white" onClick={()=>pickCol('Wedding & Festive')}>Shop Festive</button>
      </div>
    </div>
  </section>

  {/* WHY CLASSY */}
  <section className="wrap" style={{padding:'68px 24px'}}>
    <div style={{textAlign:'center',marginBottom:40}}><div className="eyebrow">The Classy Promise</div>
      <h2 style={{fontSize:'clamp(30px,4vw,46px)',marginTop:10}}>Why <FlipNum value="190,000+"/> women shop with us</h2></div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:18}}>
      {[[Truck,'Cash on Delivery','সারা দেশে ক্যাশ অন ডেলিভারি — pay at your door, no advance, no risk.'],
        [ShieldCheck,'Authentic Imported','Sister concern of Classy Fashion. Real imported lots, honest quality.'],
        [RefreshCcw,'Exchange Support','Does not feel right? Message us — exchange is part of our promise.'],
        [Store,'Real Showroom','Mirpur 10 Metro, Pillar 242, BFC Building Lift 12. Come, touch, drape.']].map(([Icon,t,s])=>(
        <div key={t} style={{border:'1px solid var(--line)',padding:'30px 26px',background:'#fff'}}>
          <Icon size={30} color="var(--gold)"/><h3 style={{fontSize:21,margin:'16px 0 8px'}}>{t}</h3>
          <p style={{color:'var(--muted)',lineHeight:1.7,fontSize:15}}>{s}</p></div>))}
    </div>
  </section>

  {/* VIDEOS */}
  <section id="videos" style={{background:'var(--black)',color:'#fff',padding:'68px 0'}}>
    <div className="wrap">
      <div className="eyebrow" style={{color:'var(--gold2)'}}>Live From Our Page</div>
      <h2 style={{fontSize:'clamp(30px,4vw,46px)',margin:'12px 0 8px'}}>See it drape, then decide</h2>
      <p style={{opacity:.78,marginBottom:32}}>Real videos from Classy Saree World — tap to play.</p>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))',gap:16}}>
        {REELS.map(r=>(
        <div key={r.id} style={{background:'#1a150d',border:'1px solid #33291a',overflow:'hidden'}}>
          {playing===r.id?
            <iframe title={r.title} src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent('https://www.facebook.com/reel/'+r.id)}&show_text=false&autoplay=true`}
              style={{width:'100%',aspectRatio:'9/13',border:'none',display:'block'}} allow="autoplay; encrypted-media" allowFullScreen/>:
            <button onClick={()=>setPlaying(r.id)} style={{position:'relative',display:'block',width:'100%',padding:0}}>
              <img src={r.poster} alt={r.title} loading="lazy" style={{width:'100%',aspectRatio:'9/13',objectFit:'cover',objectPosition:'top'}}/>
              <span style={{position:'absolute',inset:0,display:'grid',placeItems:'center',background:'linear-gradient(transparent 55%,rgba(0,0,0,.7))'}}>
                <span style={{width:62,height:62,borderRadius:'50%',background:'#fff',display:'grid',placeItems:'center',color:'#000'}}><Play size={26} fill="#000"/></span></span>
            </button>}
          <div style={{padding:16}}><div style={{fontWeight:800,lineHeight:1.4,fontSize:15}}>{r.title}</div>
          <div style={{fontSize:13,opacity:.65,marginTop:4}}>{r.views}</div></div>
        </div>))}
      </div>
      <div style={{textAlign:'center',marginTop:34}}><a className="btn btn-white" href="https://www.facebook.com/Classysareeworld/reels" target="_blank" rel="noreferrer">Watch All Reels on Facebook</a></div>
    </div>
  </section>

  {/* REVIEWS — scrollable rail, equal cards */}
  <section id="reviews" style={{background:'var(--ivory)',padding:'68px 0'}}>
    <div className="wrap" style={{display:'flex',justifyContent:'space-between',alignItems:'end',gap:18,flexWrap:'wrap',marginBottom:30}}>
      <div><div className="eyebrow">Customer Love</div><h2 style={{fontSize:'clamp(30px,4vw,46px)',marginTop:10}}>What our customers say</h2></div>
      <span style={{fontWeight:800,fontSize:13,letterSpacing:'.12em',textTransform:'uppercase',color:'var(--muted)'}}>← Scroll reviews →</span>
    </div>
    <div className="dragrail wrap">
      {(reviews||[{name:REAL_REVIEW.name,area:'Facebook',text:REAL_REVIEW.text,real:true},...FEEDBACK.map(f=>({name:'Customer feedback',...f}))]).map((r,i)=>(
        <figure key={r.id||i} className="dragcard" style={{padding:26,display:'flex',flexDirection:'column'}}>
          <div style={{display:'flex',gap:3,color:'var(--gold)'}}>{Array(5).fill(0).map((_,j)=><Star key={j} size={15} fill="var(--gold)"/>)}</div>
          <blockquote style={{lineHeight:1.75,margin:'14px 0',fontSize:15,flex:1}}>{r.text}</blockquote>
          <figcaption style={{fontSize:13,color:'var(--muted)',fontWeight:700}}>{r.name} · {r.area}{r.real?' · Real Facebook review':''}</figcaption>
        </figure>))}
    </div>
    <p style={{textAlign:'center',color:'var(--muted)',fontSize:13.5,marginTop:10}}>Read &amp; write reviews on our <a href="https://www.facebook.com/Classysareeworld" target="_blank" rel="noreferrer" style={{fontWeight:800,color:'var(--gold)'}}>Facebook page</a> — 190K+ community.</p>
  </section>

  {/* WHOLESALE */}
  <section id="wholesale" className="wrap" style={{padding:'68px 24px',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))',gap:44,alignItems:'center'}}>
    <div>
      <div className="eyebrow">Wholesale · পাইকারি</div>
      <h2 style={{fontSize:'clamp(30px,4vw,46px)',margin:'12px 0 14px'}}>Run a shop?<br/>Stock Classy.</h2>
      <p style={{color:'var(--muted)',lineHeight:1.75,fontSize:16.5}}>We supply imported sarees to retailers across Bangladesh. New lots every week, honest trade pricing, dispatch from Mirpur 10.</p>
      <ul style={{listStyle:'none',marginTop:22,display:'grid',gap:13,fontWeight:700}}>
        {['Weekly new imported lots','Trade price on WhatsApp catalogue','Nationwide dispatch','Showroom pickup available'].map(t=>
        <li key={t} style={{display:'flex',gap:11,alignItems:'center'}}><Check color="var(--gold)" size={19}/>{t}</li>)}
      </ul>
    </div>
    <div style={{background:'#fff',border:'1px solid var(--line)',padding:30}}>
      {leadDone?<div style={{textAlign:'center',padding:20}}><PackageCheck size={46} color="var(--gold)" style={{margin:'0 auto'}}/>
        <h3 style={{fontSize:24,margin:'14px 0 8px'}}>Request received!</h3>
        <p style={{color:'var(--muted)',lineHeight:1.65}}>We will WhatsApp you the wholesale catalogue shortly.</p>
        <a className="btn btn-wa" style={{marginTop:18}} target="_blank" rel="noreferrer" href={wa(`Assalamu alaikum! Wholesale enquiry from ${lead.shop||lead.name}. Quantity: ${lead.qty}`)}><MessageCircle size={17}/> Message on WhatsApp</a></div>:
      <form onSubmit={submitLead} style={{display:'grid',gap:15}}>
        <h3 style={{fontSize:23}}>Wholesale enquiry</h3>
        <div><label>Your name</label><input required value={lead.name} onChange={e=>setLead({...lead,name:e.target.value})} placeholder="Full name"/></div>
        <div><label>WhatsApp number</label><input required value={lead.phone} onChange={e=>setLead({...lead,phone:e.target.value})} placeholder="01XXXXXXXXX"/></div>
        <div><label>Shop name &amp; district</label><input required value={lead.shop} onChange={e=>setLead({...lead,shop:e.target.value})} placeholder="e.g. Rahman Fashion, Chattogram"/></div>
        <div><label>Approx. quantity</label><select value={lead.qty} onChange={e=>setLead({...lead,qty:e.target.value})}><option value="">Select</option><option>10–30 pcs</option><option>30–100 pcs</option><option>100+ pcs</option></select></div>
        <button className="btn btn-black" style={{width:'100%'}}>Request Wholesale Catalogue</button>
      </form>}
    </div>
  </section>

  {/* SHOWROOM */}
  <section id="showroom" style={{background:'var(--cream)',padding:'68px 0'}}>
    <div className="wrap" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))',gap:44,alignItems:'center'}}>
      <img src="/products/saree-46.jpg" alt="Classy Saree World collection" loading="lazy" style={{aspectRatio:'4/5',objectFit:'cover',objectPosition:'top',width:'100%'}}/>
      <div>
        <div className="eyebrow">Visit Us</div>
        <h2 style={{fontSize:'clamp(30px,4vw,46px)',margin:'12px 0 16px'}}>Mirpur 10 showroom</h2>
        <p style={{color:'var(--muted)',lineHeight:1.8,fontSize:16.5}}>Mirpur 10 Metro Station, Metro Pillar No. 242,<br/>BFC Restaurant Building, Lift 12, Dhaka.<br/><br/>Sister concern of <b style={{color:'var(--ink)'}}>Classy Fashion</b>. Authentic imported saree retailer &amp; wholesaler.</p>
        <div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:28}}>
          <a className="btn btn-black" href="tel:+8801726245057"><Phone size={16}/> 01726-245057</a>
          <a className="btn btn-wa" target="_blank" rel="noreferrer" href={wa('Assalamu alaikum! I want to visit your showroom.')}><MessageCircle size={16}/> WhatsApp Us</a>
          <a className="btn btn-line" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/Mirpur+10+Metro+Station+BFC+Restaurant+Building+Dhaka"><MapPin size={16}/> Directions</a>
        </div>
        <div style={{marginTop:30,background:'#fff',border:'1px solid var(--line)',padding:22,display:'flex',gap:14,alignItems:'center'}}>
          <img src="/brand/logo.jpg" alt="" style={{width:52,height:52,borderRadius:'50%',objectFit:'cover',flex:'none'}}/>
          <p style={{lineHeight:1.65,fontSize:15}}><b>Meet Iris</b>, our AI Agent — tap <b>Ask Iris</b> for instant help in Bangla &amp; English, day or night.</p>
        </div>
      </div>
    </div>
  </section>
  </main>);
}
