'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Search,ShoppingBag,Heart,X,Plus,Minus,Trash2,MapPin,Phone,MessageCircle,Play,Star,Truck,ShieldCheck,Store,Users,ChevronRight,Check,Sparkles,Menu,ArrowRight,PackageCheck} from 'lucide-react';
import products from '../data/products.json';
import Iris from '../components/Iris';

const WA='8801334996622';
const wa=(t)=>`https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const COLLECTIONS=['All','Boutique Party','Katan Gadwal','Boutique Khaddi','Premium Imported','Budget Party','Wedding & Festive'];
const REELS=[
 {id:'1850062006238471',title:'Premium Quality Boutique Party Saree',views:'272 views · 3 hours ago',poster:'/products/saree-41.jpg'},
 {id:'1177243838355912',title:'Katan Gadwal Saree',views:'897 views · 7 hours ago',poster:'/products/saree-42.jpg'},
 {id:'1951765529149996',title:'Party Saree',views:'905 views · 9 hours ago',poster:'/products/saree-43.jpg'},
 {id:'29440221675647692',title:'Boutique Party Saree — Live Collection',views:'5.7K views',poster:'/products/saree-44.jpg'},
];
const REVIEWS=[
 {name:'Sajeda Islam',when:'13 August 2026 · Facebook recommendation',real:true,text:'অনেক অনেক ধন্যবাদ, আপনাদের কথা কাজে মিল রয়েছে। কয়দিন আগে আমি ৩টা শাড়ি নিয়েছিলাম, এর মধ্যে একটা শাড়ি আমার ভালো লাগেনি — আপনাদেরকে জানানোর পরে এক্সচেঞ্জ করে দিয়েছেন। সত্যি, এই পেজ থেকে আপনারাও নিতে পারেন, বিশ্বস্ত একটা পেজ।'},
];

function useReveal(){
  useEffect(()=>{const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{threshold:.12});
    document.querySelectorAll('.rv').forEach(el=>io.observe(el));return()=>io.disconnect()},[]);
}

export default function Home(){
  const [q,setQ]=useState('');const [col,setCol]=useState('All');const [sort,setSort]=useState('new');
  const [cart,setCart]=useState([]);const [wish,setWish]=useState([]);
  const [cartOpen,setCartOpen]=useState(false);const [quick,setQuick]=useState(null);
  const [checkout,setCheckout]=useState(false);const [placed,setPlaced]=useState(null);
  const [form,setForm]=useState({name:'',phone:'',address:'',area:'Inside Dhaka',note:''});
  const [lead,setLead]=useState({name:'',phone:'',shop:'',qty:''});const [leadDone,setLeadDone]=useState(false);
  const [playing,setPlaying]=useState(null);const [heroIdx,setHeroIdx]=useState(0);const [showAll,setShowAll]=useState(false);
  useReveal();
  useEffect(()=>{try{setCart(JSON.parse(localStorage.getItem('csw-cart')||'[]'));setWish(JSON.parse(localStorage.getItem('csw-wish')||'[]'))}catch{}},[]);
  useEffect(()=>{localStorage.setItem('csw-cart',JSON.stringify(cart))},[cart]);
  useEffect(()=>{localStorage.setItem('csw-wish',JSON.stringify(wish))},[wish]);
  useEffect(()=>{const t=setInterval(()=>setHeroIdx(i=>(i+1)%4),4200);return()=>clearInterval(t)},[]);

  const filtered=useMemo(()=>{let a=products.filter(p=>(col==='All'||p.collection===col)&&(p.name+' '+p.sku+' '+p.collection).toLowerCase().includes(q.toLowerCase()));
    if(sort==='stock')a=[...a].sort((x,y)=>y.stock-x.stock); if(sort==='name')a=[...a].sort((x,y)=>x.collection.localeCompare(y.collection));
    return a},[q,col,sort]);
  const shown=showAll?filtered:filtered.slice(0,24);
  const addCart=(p)=>{setCart(c=>{const f=c.find(x=>x.id===p.id);return f?c.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x):[...c,{...p,qty:1}]});setCartOpen(true)};
  const toggleWish=(id)=>setWish(w=>w.includes(id)?w.filter(x=>x!==id):[...w,id]);
  const placeOrder=(e)=>{e.preventDefault();
    const order={id:'CSW-ORD-'+Date.now().toString().slice(-6),...form,items:cart.map(i=>({sku:i.sku,name:i.name,qty:i.qty})),status:'Pending confirmation',at:new Date().toISOString()};
    try{const all=JSON.parse(localStorage.getItem('csw-orders')||'[]');all.unshift(order);localStorage.setItem('csw-orders',JSON.stringify(all))}catch{}
    setPlaced(order);setCart([]);setCheckout(false);setCartOpen(false);};
  const submitLead=(e)=>{e.preventDefault();
    try{const all=JSON.parse(localStorage.getItem('csw-leads')||'[]');all.unshift({...lead,at:new Date().toISOString()});localStorage.setItem('csw-leads',JSON.stringify(all))}catch{}
    setLeadDone(true);};
  const heroImgs=['/products/saree-07.jpg','/products/saree-41.jpg','/products/saree-01.jpg','/products/saree-46.jpg'];

  return(<main>
  {/* header */}
  <header style={{position:'sticky',top:0,zIndex:60,background:'rgba(11,9,6,.94)',backdropFilter:'blur(10px)',color:'#fff',borderBottom:'1px solid #3a2f16'}}>
    <div className="wrap" style={{display:'flex',alignItems:'center',gap:16,padding:'10px 20px'}}>
      <a href="#" style={{display:'flex',alignItems:'center',gap:12,minWidth:0}}>
        <img src="/brand/logo.jpg" alt="Classy Saree World logo" style={{width:52,height:52,borderRadius:'50%',objectFit:'cover',border:'2px solid var(--gold)',flex:'none'}}/>
        <span><span className="serif brandname" style={{display:'block',fontSize:21,whiteSpace:'nowrap',fontWeight:800,lineHeight:1.05}}>Classy <span style={{color:'var(--gold2)'}}>Saree World</span></span>
        <span className="brandtag" style={{fontSize:11,letterSpacing:'.24em',whiteSpace:'nowrap',textTransform:'uppercase',opacity:.75}}>Stay stylish · Stay new</span></span></a>
      <nav style={{marginLeft:'auto',display:'flex',gap:22,fontWeight:700,fontSize:14.5}} className="mainnav">
        <a href="#shop">Shop</a><a href="#videos">Videos</a><a href="#wholesale">Wholesale</a><a href="#reviews">Reviews</a><a href="#showroom">Showroom</a>
      </nav>
      <button className="iconbtn" style={{background:'transparent',color:'#fff',borderColor:'#3a2f16',position:'relative'}} onClick={()=>setCartOpen(true)} aria-label="Cart">
        <ShoppingBag size={19}/>{cart.length>0&&<span style={{position:'absolute',top:-5,right:-5,background:'var(--gold)',color:'#000',fontSize:11,fontWeight:900,width:20,height:20,borderRadius:'50%',display:'grid',placeItems:'center'}}>{cart.reduce((a,c)=>a+c.qty,0)}</span>}</button>
      <a className="btn btn-gold ordernow" style={{padding:'11px 20px',whiteSpace:'nowrap',flex:'none'}} href={wa('Assalamu alaikum! I want to order a saree.')} target="_blank" rel="noreferrer"><MessageCircle size={17}/> Order Now</a>
    </div>
    <style>{`@media(max-width:900px){.mainnav{display:none!important}}@media(max-width:560px){.brandtag{display:none!important}.brandname{font-size:15px!important}.ordernow{display:none!important}header img{width:40px!important;height:40px!important}}`}</style>
  </header>

  {/* hero — editorial, one image, one message (Aarong/Indya pattern) */}
  <section style={{background:'#fff'}}>
    <div style={{position:'relative',height:'min(78vh,720px)',minHeight:480,overflow:'hidden'}}>
      {heroImgs.map((src,i)=><img key={src} src={src} alt="Classy Saree World imported saree" style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover',objectPosition:'center 18%',opacity:i===heroIdx?1:0,transition:'opacity 1.2s'}}/>)}
      <div style={{position:'absolute',inset:0,background:'linear-gradient(90deg,rgba(11,9,6,.72),rgba(11,9,6,.18) 55%,transparent)'}}/>
      <div className="wrap" style={{position:'relative',height:'100%',display:'flex',flexDirection:'column',justifyContent:'center',color:'#fff'}}>
        <div className="eyebrow" style={{color:'var(--gold2)'}}>Authentic Imported Sarees</div>
        <h1 style={{fontSize:'clamp(40px,6vw,68px)',lineHeight:1.05,margin:'16px 0',fontWeight:600}}>The Running<br/>Collection</h1>
        <p style={{fontSize:17,lineHeight:1.6,maxWidth:440,opacity:.92}}>Boutique party, katan gadwal & khaddi sarees. Retail & wholesale, cash on delivery across Bangladesh.</p>
        <div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:28}}>
          <a href="#shop" className="btn btn-gold">Shop {products.length} Sarees</a>
          <a href="#wholesale" className="btn" style={{background:'transparent',color:'#fff',border:'1px solid #fff'}}>Wholesale</a>
        </div>
      </div>
    </div>
  </section>

  {/* promise strip */}
  <section style={{borderBottom:'1px solid var(--line)',background:'#fff'}}>
    <div className="wrap" style={{display:'flex',justifyContent:'space-between',gap:18,flexWrap:'wrap',padding:'18px 20px',fontSize:13.5,fontWeight:700,letterSpacing:'.04em'}}>
      <span>Cash on Delivery — সারা দেশে</span><span>Authentic Imported · Retail & Wholesale</span><span>Mirpur 10 Showroom</span><span>190K+ Facebook Community</span>
    </div>
  </section>

  {/* collections */}
  <section className="wrap" style={{padding:'52px 20px 6px'}}>
    <div className="eyebrow rv">Collections</div>
    <h2 className="rv" style={{fontSize:'clamp(30px,4vw,44px)',margin:'10px 0 26px'}}>Shop by collection</h2>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:16}}>
      {COLLECTIONS.slice(1).map((c,i)=>{const p=products.find(x=>x.collection===c);return(
        <button key={c} className="rv" onClick={()=>{setCol(c);document.getElementById('shop')?.scrollIntoView({behavior:'smooth'})}}
          style={{position:'relative',border:'none',borderRadius:20,overflow:'hidden',aspectRatio:'3/4',padding:0,transitionDelay:`${i*60}ms`}}>
          <img src={p.img} alt={c} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'top'}}/>
          <span style={{position:'absolute',inset:0,background:'linear-gradient(transparent 45%,rgba(11,9,6,.88))'}}/>
          <span style={{position:'absolute',left:16,right:16,bottom:14,color:'#fff',textAlign:'left'}}>
            <span className="serif" style={{display:'block',fontSize:20,fontWeight:700}}>{c}</span>
            <span style={{fontSize:13,color:'var(--gold2)',fontWeight:700}}>{products.filter(x=>x.collection===c).length} running designs →</span></span>
        </button>)})}
    </div>
  </section>

  {/* shop */}
  <section id="shop" className="wrap" style={{padding:'58px 20px'}}>
    <div className="eyebrow rv">Running Collection</div>
    <div style={{display:'flex',alignItems:'end',justifyContent:'space-between',gap:18,flexWrap:'wrap',margin:'10px 0 24px'}}>
      <h2 className="rv" style={{fontSize:'clamp(30px,4vw,44px)'}}>This week's sarees</h2>
      <p style={{color:'var(--muted)',maxWidth:420,lineHeight:1.6}}>Real photos from our page. Prices confirmed on WhatsApp before order — COD, no advance needed.</p>
    </div>
    <div style={{display:'flex',gap:12,flexWrap:'wrap',alignItems:'center',marginBottom:18}}>
      <div style={{position:'relative',flex:'1 1 260px'}}><Search size={18} style={{position:'absolute',left:15,top:15,color:'var(--muted)'}}/>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search saree, collection or SKU (CSW-001)…" style={{paddingLeft:44,borderRadius:999}}/></div>
      <select value={sort} onChange={e=>setSort(e.target.value)} style={{width:'auto',borderRadius:999,fontWeight:700}}>
        <option value="new">Sort: Newest</option><option value="stock">Sort: In stock</option><option value="name">Sort: Collection</option></select>
    </div>
    <div className="no-scrollbar" style={{display:'flex',gap:10,overflowX:'auto',paddingBottom:6,marginBottom:24}}>
      {COLLECTIONS.map(c=><button key={c} className={`chip ${col===c?'on':''}`} onClick={()=>setCol(c)}>{c}</button>)}
    </div>
    {filtered.length===0?<p style={{textAlign:'center',color:'var(--muted)',padding:50}}>No saree matches — ask Iris below, new lots arrive every week.</p>:
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))',gap:20}}>
      {shown.map(p=>(
      <article key={p.id} className="pcard">
        <div className="ph" onClick={()=>setQuick(p)} style={{cursor:'pointer'}}>
          <img src={p.img} alt={`${p.name} ${p.sku}`} loading="lazy"/>
          {p.badge&&<span className="badge">{p.badge}</span>}
          <button className="iconbtn" aria-label="Wishlist" onClick={e=>{e.stopPropagation();toggleWish(p.id)}}
            style={{position:'absolute',top:12,right:12,color:wish.includes(p.id)?'#c0392b':'inherit'}}><Heart size={18} fill={wish.includes(p.id)?'#c0392b':'none'}/></button>
        </div>
        <div style={{padding:18}}>
          <div style={{fontSize:12,fontWeight:800,letterSpacing:'.1em',textTransform:'uppercase',color:'var(--gold)'}}>{p.collection} · {p.sku}</div>
          <h3 style={{fontSize:19,margin:'6px 0 4px'}}>{p.name}</h3>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <span style={{fontWeight:800}}>Price on request</span>
            <span style={{fontSize:12.5,fontWeight:700,color:p.stock<=5?'#c0392b':'#1faa55'}}>{p.stock<=5?`Only ${p.stock} left`:'In stock'}</span></div>
          <div style={{display:'flex',gap:9,marginTop:15}}>
            <button className="btn btn-dark" style={{flex:1,justifyContent:'center',padding:'12px 10px',fontSize:14}} onClick={()=>addCart(p)}><ShoppingBag size={16}/> Add to Cart</button>
            <a className="btn btn-wa" style={{flex:1,justifyContent:'center',padding:'12px 10px',fontSize:14}} target="_blank" rel="noreferrer"
              href={wa(`Assalamu alaikum! I want this saree: ${p.name} (${p.sku}). Please tell me the price.`)}><MessageCircle size={16}/> WhatsApp</a>
          </div>
        </div>
      </article>))}
    </div>}
    {!showAll&&filtered.length>24&&<div style={{textAlign:'center',marginTop:34}}><button className="btn btn-ghost" onClick={()=>setShowAll(true)}>Show all {filtered.length} sarees <ChevronRight size={17}/></button></div>}
  </section>

  {/* videos */}
  <section id="videos" style={{background:'var(--black)',color:'#fff',padding:'64px 0'}}>
    <div className="wrap">
      <div className="eyebrow rv">Live From Our Page</div>
      <h2 className="rv" style={{fontSize:'clamp(30px,4vw,44px)',margin:'10px 0 8px'}}>See it drape, then decide</h2>
      <p style={{opacity:.82,marginBottom:30}}>Real videos from Classy Saree World — tap to play.</p>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))',gap:18}}>
        {REELS.map(r=>(
        <div key={r.id} className="rv" style={{borderRadius:20,overflow:'hidden',background:'#1a150d',border:'1px solid #3a2f16'}}>
          {playing===r.id?
            <iframe title={r.title} src={`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent('https://www.facebook.com/reel/'+r.id)}&show_text=false&autoplay=true`}
              style={{width:'100%',aspectRatio:'9/14',border:'none'}} allow="autoplay; encrypted-media" allowFullScreen/>:
            <button onClick={()=>setPlaying(r.id)} style={{position:'relative',display:'block',width:'100%',padding:0,border:'none',background:'none'}}>
              <img src={r.poster} alt={r.title} style={{width:'100%',aspectRatio:'9/14',objectFit:'cover',objectPosition:'top'}}/>
              <span style={{position:'absolute',inset:0,display:'grid',placeItems:'center',background:'linear-gradient(transparent 55%,rgba(0,0,0,.75))'}}>
                <span style={{width:66,height:66,borderRadius:'50%',background:'var(--gold)',display:'grid',placeItems:'center',color:'#000',boxShadow:'0 14px 34px rgba(0,0,0,.45)'}}><Play size={28} fill="#000"/></span></span>
            </button>}
          <div style={{padding:16}}><div style={{fontWeight:800,lineHeight:1.4}}>{r.title}</div><div style={{fontSize:13,opacity:.7,marginTop:4}}>{r.views}</div></div>
        </div>))}
      </div>
      <div style={{textAlign:'center',marginTop:32}}><a className="btn btn-gold" href="https://www.facebook.com/Classysareeworld/reels" target="_blank" rel="noreferrer">Watch all reels on Facebook</a></div>
    </div>
  </section>

  {/* wholesale */}
  <section id="wholesale" className="wrap" style={{padding:'64px 20px',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))',gap:36,alignItems:'center'}}>
    <div className="rv">
      <div className="eyebrow">Wholesale · পাইকারি</div>
      <h2 style={{fontSize:'clamp(30px,4vw,44px)',margin:'12px 0 14px'}}>Run a shop? Stock Classy.</h2>
      <p style={{color:'var(--muted)',lineHeight:1.7,fontSize:16.5}}>We supply imported sarees to retailers across Bangladesh. New lots every week, honest trade pricing, dispatch from Mirpur 10.</p>
      <ul style={{listStyle:'none',marginTop:20,display:'grid',gap:12,fontWeight:700}}>
        {['Weekly new imported lots','Trade price on WhatsApp catalogue','Nationwide dispatch','Showroom pickup available'].map(t=><li key={t} style={{display:'flex',gap:10}}><Check color="var(--gold)"/>{t}</li>)}
      </ul>
    </div>
    <div className="rv" style={{background:'#fff',border:'1px solid var(--line)',borderRadius:24,padding:28,boxShadow:'0 24px 50px rgba(20,16,10,.08)'}}>
      {leadDone?<div style={{textAlign:'center',padding:24}}><PackageCheck size={46} color="var(--gold)" style={{margin:'0 auto'}}/>
        <h3 style={{fontSize:24,margin:'14px 0 8px'}}>Request received!</h3><p style={{color:'var(--muted)',lineHeight:1.6}}>We'll WhatsApp you the wholesale catalogue shortly. For faster reply:</p>
        <a className="btn btn-wa" style={{marginTop:18}} target="_blank" rel="noreferrer" href={wa(`Assalamu alaikum! Wholesale enquiry from ${lead.shop||lead.name}. Quantity: ${lead.qty}`)}><MessageCircle size={17}/> Message on WhatsApp</a></div>:
      <form onSubmit={submitLead} style={{display:'grid',gap:15}}>
        <h3 style={{fontSize:23}}>Wholesale enquiry</h3>
        <div><label>Your name</label><input required value={lead.name} onChange={e=>setLead({...lead,name:e.target.value})} placeholder="Full name"/></div>
        <div><label>WhatsApp number</label><input required value={lead.phone} onChange={e=>setLead({...lead,phone:e.target.value})} placeholder="01XXXXXXXXX"/></div>
        <div><label>Shop name & district</label><input required value={lead.shop} onChange={e=>setLead({...lead,shop:e.target.value})} placeholder="e.g. Rahman Fashion, Chattogram"/></div>
        <div><label>Approx. quantity</label><select value={lead.qty} onChange={e=>setLead({...lead,qty:e.target.value})}><option value="">Select</option><option>10–30 pcs</option><option>30–100 pcs</option><option>100+ pcs</option></select></div>
        <button className="btn btn-gold" style={{justifyContent:'center'}}>Request Wholesale Catalogue</button>
      </form>}
    </div>
  </section>

  {/* reviews */}
  <section id="reviews" style={{background:'var(--cream)',padding:'64px 0'}}>
    <div className="wrap">
      <div className="eyebrow rv">Customer Love</div>
      <h2 className="rv" style={{fontSize:'clamp(30px,4vw,44px)',margin:'10px 0 30px'}}>What our customers say</h2>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(290px,1fr))',gap:18}}>
        {REVIEWS.map(r=>(
        <figure key={r.name} className="rv" style={{background:'#fff',borderRadius:22,padding:26,border:'1px solid var(--line)'}}>
          <div style={{display:'flex',gap:3,color:'var(--gold)'}}>{Array(5).fill(0).map((_,i)=><Star key={i} size={17} fill="var(--gold)"/>)}</div>
          <blockquote style={{lineHeight:1.75,margin:'15px 0',fontSize:15.5}}>{r.text}</blockquote>
          <figcaption><b>{r.name}</b>{r.real&&<span style={{marginLeft:8,background:'#e9f7ee',color:'#157347',fontSize:11.5,fontWeight:800,padding:'3px 9px',borderRadius:99}}>REAL FACEBOOK REVIEW</span>}
          <div style={{fontSize:13,color:'var(--muted)',marginTop:3}}>{r.when}</div></figcaption>
        </figure>))}
      </div>
    </div>
  </section>

  {/* showroom */}
  <section id="showroom" className="wrap" style={{padding:'64px 20px',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(320px,1fr))',gap:36,alignItems:'center'}}>
    <img className="rv" src="/products/saree-48.jpg" alt="Classy Saree World showroom collection" style={{borderRadius:4,aspectRatio:'4/5',objectFit:'cover',objectPosition:'top',width:'100%'}}/>
    <div className="rv">
      <div className="eyebrow">Visit Us</div>
      <h2 style={{fontSize:'clamp(30px,4vw,44px)',margin:'12px 0 16px'}}>Mirpur 10 showroom</h2>
      <p style={{color:'var(--muted)',lineHeight:1.75,fontSize:16.5}}>Mirpur 10 Metro Station, Metro Pillar No. 242,<br/>BFC Restaurant Building, Lift 12, Dhaka.<br/><br/>Sister concern of <b>Classy Fashion</b>. Authentic imported saree retailer & wholesaler.</p>
      <div style={{display:'flex',gap:13,flexWrap:'wrap',marginTop:26}}>
        <a className="btn btn-dark" href="tel:+8801726245057"><Phone size={17}/> 01726-245057</a>
        <a className="btn btn-wa" target="_blank" rel="noreferrer" href={wa('Assalamu alaikum! I want to visit your showroom.')}><MessageCircle size={17}/> WhatsApp Us</a>
        <a className="btn btn-ghost" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/Mirpur+10+Metro+Station+BFC+Restaurant+Building+Dhaka"><MapPin size={17}/> Get Directions</a>
      </div>
      <div style={{marginTop:28,background:'#fff',border:'1px solid var(--line)',borderRadius:18,padding:20,display:'flex',gap:14,alignItems:'center'}}>
        <Sparkles color="var(--gold)" size={28}/><p style={{lineHeight:1.6}}><b>Meet Iris</b>, our AI sales assistant — tap <b>Ask Iris</b> below for instant help in Bangla & English, day or night.</p>
      </div>
    </div>
  </section>

  <footer style={{background:'var(--black)',color:'#fff',padding:'52px 0 30px'}}>
    <div className="wrap" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:32}}>
      <div><img src="/brand/logo.jpg" alt="Classy Saree World" style={{width:74,height:74,borderRadius:'50%',objectFit:'cover',border:'2px solid var(--gold)'}}/>
        <div className="serif" style={{fontSize:23,fontWeight:800,marginTop:14}}>Classy Saree World</div>
        <p style={{opacity:.75,lineHeight:1.65,marginTop:8}}>Stay stylish, stay new.<br/>Authentic imported sarees — retail & wholesale.</p></div>
      <div><h4 style={{color:'var(--gold2)',marginBottom:14}}>Shop</h4>{COLLECTIONS.slice(1).map(c=><a key={c} href="#shop" onClick={()=>setCol(c)} style={{display:'block',opacity:.85,marginBottom:9}}>{c}</a>)}</div>
      <div><h4 style={{color:'var(--gold2)',marginBottom:14}}>Help</h4>
        <a href="#wholesale" style={{display:'block',opacity:.85,marginBottom:9}}>Wholesale</a>
        <a href="#reviews" style={{display:'block',opacity:.85,marginBottom:9}}>Customer reviews</a>
        <a href="#showroom" style={{display:'block',opacity:.85,marginBottom:9}}>Showroom & contact</a>
        <a href="/admin" style={{display:'block',opacity:.85}}>Seller admin</a></div>
      <div><h4 style={{color:'var(--gold2)',marginBottom:14}}>Contact</h4>
        <p style={{opacity:.85,lineHeight:1.8}}>Mirpur 10 Metro Station, Pillar 242,<br/>BFC Restaurant Building, Lift 12, Dhaka<br/>Mobile: 01726-245057<br/>WhatsApp: +880 1334-996622</p>
        <a href="https://www.facebook.com/Classysareeworld" target="_blank" rel="noreferrer" style={{color:'var(--gold2)',fontWeight:800}}>Facebook · 190K followers →</a></div>
    </div>
    <div className="wrap" style={{borderTop:'1px solid #3a2f16',marginTop:36,paddingTop:20,fontSize:13,opacity:.65,display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:10}}>
      <span>© {new Date().getFullYear()} Classy Saree World · Sister concern of Classy Fashion</span><span>Cash on Delivery · সারা দেশে</span></div>
  </footer>

  {/* quick view */}
  {quick&&<><div className="overlay" onClick={()=>setQuick(null)}/><div className="modal"><div className="modal-card">
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(290px,1fr))'}}>
      <img src={quick.img} alt={quick.name} style={{width:'100%',height:'100%',minHeight:420,objectFit:'cover',objectPosition:'top'}}/>
      <div style={{padding:30}}>
        <button className="iconbtn" style={{float:'right'}} onClick={()=>setQuick(null)} aria-label="Close"><X size={18}/></button>
        <div className="eyebrow">{quick.collection} · {quick.sku}</div>
        <h3 className="serif" style={{fontSize:32,margin:'12px 0'}}>{quick.name}</h3>
        <p style={{color:'var(--muted)',lineHeight:1.75}}>Authentic imported saree from Classy Saree World's running collection. Exact price confirmed on WhatsApp before order — cash on delivery all over Bangladesh, exchange support if it doesn't feel right.</p>
        <div style={{display:'grid',gap:10,margin:'22px 0',fontWeight:700}}>
          <span>✦ Price: <b>On request</b></span><span>✦ Stock: {quick.stock} pcs (showroom + online)</span>
          <span>✦ Delivery: Cash on Delivery, nationwide</span><span>✦ Wholesale: Available for shops</span></div>
        <div style={{display:'flex',gap:11,flexWrap:'wrap'}}>
          <button className="btn btn-gold" onClick={()=>{addCart(quick);setQuick(null)}}><ShoppingBag size={17}/> Add to Cart</button>
          <a className="btn btn-wa" target="_blank" rel="noreferrer" href={wa(`Assalamu alaikum! I want this saree: ${quick.name} (${quick.sku}). Price please.`)}><MessageCircle size={17}/> Order on WhatsApp</a>
        </div>
      </div>
    </div></div></div></>}

  {/* cart drawer */}
  {cartOpen&&<><div className="overlay" onClick={()=>setCartOpen(false)}/><aside className="drawer">
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><h3 className="serif" style={{fontSize:26}}>Your Bag</h3>
      <button className="iconbtn" onClick={()=>setCartOpen(false)} aria-label="Close cart"><X size={18}/></button></div>
    {cart.length===0?<p style={{color:'var(--muted)',marginTop:30,lineHeight:1.7}}>Your bag is empty. Add a saree you love — pay cash on delivery.</p>:
    <>{cart.map(i=>(
      <div key={i.id} style={{display:'flex',gap:14,padding:'16px 0',borderBottom:'1px solid var(--line)'}}>
        <img src={i.img} alt={i.name} style={{width:74,height:92,objectFit:'cover',objectPosition:'top',borderRadius:14}}/>
        <div style={{flex:1}}><b>{i.name}</b><div style={{fontSize:13,color:'var(--muted)'}}>{i.sku} · Price on confirmation</div>
          <div style={{display:'flex',alignItems:'center',gap:12,marginTop:10}}>
            <button className="iconbtn" style={{width:34,height:34}} onClick={()=>setCart(c=>c.map(x=>x.id===i.id?{...x,qty:Math.max(1,x.qty-1)}:x))}><Minus size={15}/></button>
            <b>{i.qty}</b>
            <button className="iconbtn" style={{width:34,height:34}} onClick={()=>setCart(c=>c.map(x=>x.id===i.id?{...x,qty:x.qty+1}:x))}><Plus size={15}/></button>
            <button className="iconbtn" style={{width:34,height:34,color:'#c0392b'}} onClick={()=>setCart(c=>c.filter(x=>x.id!==i.id))}><Trash2 size={15}/></button>
          </div></div></div>))}
    {!checkout?<>
      <p style={{color:'var(--muted)',lineHeight:1.65,margin:'18px 0',fontSize:14.5}}>Total price confirmed on WhatsApp before dispatch. Delivery charge depends on your district. Pay cash on delivery.</p>
      <button className="btn btn-gold" style={{width:'100%',justifyContent:'center'}} onClick={()=>setCheckout(true)}>Place Cash-on-Delivery Order</button>
      <a className="btn btn-wa" style={{width:'100%',justifyContent:'center',marginTop:11}} target="_blank" rel="noreferrer"
        href={wa('Assalamu alaikum! I want to order:\n'+cart.map(i=>`• ${i.name} (${i.sku}) x${i.qty}`).join('\n'))}><MessageCircle size={17}/> Order via WhatsApp instead</a></>:
    <form onSubmit={placeOrder} style={{display:'grid',gap:14,marginTop:20}}>
      <h4 className="serif" style={{fontSize:21}}>Delivery details</h4>
      <div><label>Full name</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
      <div><label>Mobile / WhatsApp</label><input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="01XXXXXXXXX"/></div>
      <div><label>Full address</label><textarea required rows={3} value={form.address} onChange={e=>setForm({...form,address:e.target.value})} placeholder="House, road, area, district"/></div>
      <div><label>Delivery zone</label><select value={form.area} onChange={e=>setForm({...form,area:e.target.value})}><option>Inside Dhaka</option><option>Outside Dhaka</option></select></div>
      <button className="btn btn-gold" style={{justifyContent:'center'}}>Confirm COD Order</button>
    </form>}</>}
  </aside></>}

  {placed&&<><div className="overlay" onClick={()=>setPlaced(null)}/><div className="modal"><div className="modal-card" style={{maxWidth:520,padding:36,textAlign:'center'}}>
    <PackageCheck size={52} color="var(--gold)" style={{margin:'0 auto'}}/>
    <h3 className="serif" style={{fontSize:29,margin:'16px 0 10px'}}>Order placed, {placed.name.split(' ')[0]}!</h3>
    <p style={{color:'var(--muted)',lineHeight:1.7}}>Order <b>{placed.id}</b> received. We'll call/WhatsApp <b>{placed.phone}</b> to confirm price & delivery. Pay cash when your saree arrives.</p>
    <a className="btn btn-wa" style={{marginTop:22}} target="_blank" rel="noreferrer" href={wa(`Assalamu alaikum! I just placed COD order ${placed.id}.`)}><MessageCircle size={17}/> Confirm faster on WhatsApp</a>
    <div><button className="btn btn-ghost" style={{marginTop:13}} onClick={()=>setPlaced(null)}>Continue shopping</button></div>
  </div></div></>}

  <Iris/>
  </main>);
}
