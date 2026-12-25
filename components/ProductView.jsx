'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {ShoppingBag,MessageCircle,Heart,Minus,Plus,Truck,RefreshCcw,Store,ShieldCheck,ChevronDown,Share2,Check,X,Star} from 'lucide-react';
import {wa,detail,swatch} from '../lib/catalog';
import {useShop,ProductCard} from './Chrome';

const VIEWS=[{label:'Full drape',pos:'top center',scale:1},{label:'Border detail',pos:'bottom center',scale:1.7},{label:'Anchal detail',pos:'center 22%',scale:1.7},{label:'Fabric close-up',pos:'center 55%',scale:2.1}];

export default function ProductView({p,similar}){
  const {addCart,wish,toggleWish,setCartOpen}=useShop();
  const [view,setView]=useState(0);const [qty,setQty]=useState(1);const [zoom,setZoom]=useState(false);
  const [openAcc,setOpenAcc]=useState(0);const [price,setPrice]=useState(p.price||null);const [inactive,setInactive]=useState([]);useEffect(()=>{try{const adm=JSON.parse(localStorage.getItem('csw-products')||'[]');setInactive(adm.filter(x=>x.active===false).map(x=>x.id));const a=(JSON.parse(localStorage.getItem('csw-products')||'[]')).find(x=>x.id===p.id);if(a&&a.price!=null&&a.price!=='')setPrice(Number(a.price))}catch{}},[p.id]);const [copied,setCopied]=useState(false);
  const d=detail(p);const wished=wish.includes(p.id);
  const msg=`Assalamu alaikum! I want this saree:\n${p.name} (${p.sku})\nCollection: ${p.collection} · Colour: ${p.color}\nQuantity: ${qty}\nPlease tell me the price & delivery charge.`;
  const share=async()=>{try{await navigator.clipboard.writeText(window.location.href);setCopied(true);setTimeout(()=>setCopied(false),2000)}catch{}};
  const accs=[
    ['Product details',`${d.fabric}. ${d.work}. Colour: ${p.color}. Saree length approx. 5.5–6.5 metres with ${d.blouse.toLowerCase()}. SKU ${p.sku} — quote this code on WhatsApp for the exact piece in the photo.`],
    ['Delivery & payment','Cash on delivery all over Bangladesh — no advance needed. We confirm the total price + delivery charge on WhatsApp/call before dispatch. Inside Dhaka delivery is fastest; outside Dhaka by courier.'],
    ['Exchange promise','If the saree you receive does not feel right, message us on WhatsApp — exchange support is part of how Classy Saree World built its 190K community. Keep the saree unused with tags for exchange.'],
    ['Wholesale','This design is also available for shops at trade price. Message us on WhatsApp with your shop name, district and quantity for the wholesale catalogue.'],
  ];
  return(<main className="wrap">
    <nav className="crumbs"><Link href="/">Home</Link><span>/</span><Link href="/#shop">Shop</Link><span>/</span>
      <Link href="/#shop">{p.collection}</Link><span>/</span><span style={{color:'var(--ink)',fontWeight:700}}>{p.name} · {p.sku}</span></nav>

    <section className="pdp">
      <div className="gallery">
        <div className="gmain" onClick={()=>setZoom(true)}>
          <img src={p.img} alt={`${p.name} ${p.color} ${p.sku} — ${VIEWS[view].label}`}
            style={{objectPosition:VIEWS[view].pos,transform:`scale(${VIEWS[view].scale})`}}/>
          {p.badge&&<span className="badge">{p.badge}</span>}
          <span style={{position:'absolute',bottom:14,right:14,background:'rgba(255,255,255,.94)',fontSize:11.5,fontWeight:800,letterSpacing:'.1em',textTransform:'uppercase',padding:'7px 12px'}}>{VIEWS[view].label} · Tap to zoom</span>
        </div>
        <div className="gthumbs">{VIEWS.map((v,i)=>(
          <button key={v.label} className={view===i?'on':''} onClick={()=>setView(i)} aria-label={v.label}>
            <img src={p.img} alt="" style={{objectPosition:v.pos,transform:`scale(${v.scale})`}}/></button>))}
        </div>
        <p style={{fontSize:13,color:'var(--muted)',marginTop:12,lineHeight:1.6}}>Real photo from our Facebook page — the exact running design. Colour may vary slightly with screen &amp; lighting; we confirm on WhatsApp before dispatch.</p>
      </div>

      <div>
        <div className="eyebrow">{p.collection} Collection</div>
        <h1 style={{fontSize:'clamp(32px,4.4vw,48px)',lineHeight:1.12,margin:'12px 0 10px'}}>{p.name}</h1>
        <div style={{display:'flex',gap:14,flexWrap:'wrap',alignItems:'center',fontSize:13.5,color:'var(--muted)',fontWeight:700}}>
          <span>SKU: {p.sku}</span><span>·</span>
          <span style={{color:p.stock<=5?'#9b1b30':'var(--green)'}}>{p.stock<=5?`Only ${p.stock} pieces left`:'In stock — showroom & online'}</span><span>·</span>
          <span style={{display:'inline-flex',gap:2,color:'var(--gold)',alignItems:'center'}}>{Array(5).fill(0).map((_,i)=><Star key={i} size={14} fill="var(--gold)"/>)}<span style={{color:'var(--muted)',marginLeft:5}}>190K community</span></span>
        </div>

        <div style={{borderTop:'1px solid var(--line)',borderBottom:'1px solid var(--line)',padding:'20px 0',margin:'22px 0'}}>
          <div style={{display:'flex',alignItems:'baseline',gap:14,flexWrap:'wrap'}}>
            <span className="serif" style={{fontSize:30,fontWeight:700}}>{price?("৳"+Number(price).toLocaleString()):"Price on request"}</span>
            <span style={{background:'var(--cream)',padding:'6px 12px',fontSize:12,fontWeight:800,letterSpacing:'.08em',textTransform:'uppercase'}}>Cash on Delivery</span>
          </div>
          <p style={{color:'var(--muted)',lineHeight:1.7,marginTop:10,fontSize:15}}>Retail price shown above · wholesale trade price on WhatsApp. No advance — pay cash when your saree arrives.</p>
        </div>

        <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:20}}>
          <span style={{fontSize:12,fontWeight:800,letterSpacing:'.12em',textTransform:'uppercase'}}>Colour</span>
          <span style={{width:26,height:26,borderRadius:'50%',background:swatch(p.color),border:'2px solid #fff',boxShadow:'0 0 0 1.5px var(--ink)',display:'inline-block'}}/>
          <b>{p.color}</b>
          <button onClick={share} style={{marginLeft:'auto',display:'inline-flex',gap:7,alignItems:'center',fontWeight:800,fontSize:13.5,color:'var(--gold)'}}>
            {copied?<Check size={16}/>:<Share2 size={16}/>} {copied?'Link copied':'Share'}</button>
        </div>

        <div style={{display:'flex',gap:12,flexWrap:'wrap',alignItems:'stretch'}}>
          <div style={{display:'flex',alignItems:'center',border:'1px solid var(--ink)'}}>
            <button aria-label="Decrease quantity" style={{width:46,height:'100%',display:'grid',placeItems:'center'}} onClick={()=>setQty(q=>Math.max(1,q-1))}><Minus size={16}/></button>
            <b style={{minWidth:30,textAlign:'center'}}>{qty}</b>
            <button aria-label="Increase quantity" style={{width:46,height:'100%',display:'grid',placeItems:'center'}} onClick={()=>setQty(q=>Math.min(p.stock,q+1))}><Plus size={16}/></button>
          </div>
          <button className="btn btn-black" style={{flex:1,minWidth:180}} onClick={()=>addCart(p,qty)}><ShoppingBag size={17}/> Add to Bag</button>
          <button className={`iconbtn wishbtn ${wished?'on':''}`} aria-label="Wishlist" aria-pressed={wished} onClick={()=>toggleWish(p.id)} style={{width:52,height:52}}>
            <span className="heartwrap"><Heart size={20} className="heart-outline"/><Heart size={20} className="heart-fill" fill="#9b1b30" color="#9b1b30"/></span></button>
        </div>
        <div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:12}}>
          <a className="btn btn-wa" style={{flex:1,minWidth:200}} href={wa(msg)} target="_blank" rel="noreferrer"><MessageCircle size={17}/> Order on WhatsApp</a>
          <button className="btn btn-line" style={{flex:1,minWidth:200}} onClick={()=>{addCart(p,qty,false);setCartOpen(true)}}>Buy Now · COD</button>
        </div>

        <div style={{marginTop:26}}>
          {[[Truck,'Cash on delivery, সারা দেশে','Pay at your door. Delivery charge confirmed before dispatch.'],
            [RefreshCcw,'Exchange support','Message us on WhatsApp if it does not feel right.'],
            [Store,'Mirpur 10 showroom','See it in person: Metro Pillar 242, BFC Building, Lift 12.'],
            [ShieldCheck,'Authentic imported','Sister concern of Classy Fashion — retail & wholesale.']].map(([Icon,t,s])=>(
            <div className="trustrow" key={t}><Icon size={21} color="var(--gold)" style={{flex:'none',marginTop:2}}/>
              <span><b>{t}</b><br/><span style={{color:'var(--muted)'}}>{s}</span></span></div>))}
        </div>

        <div className="spec" style={{marginTop:26}}>
          <div><b>Fabric</b>{d.fabric}</div><div><b>Work / Border</b>{d.work}</div>
          <div><b>Blouse piece</b>{d.blouse}</div><div><b>Best for</b>{d.occasion}</div>
          <div><b>Colour</b>{p.color}</div><div><b>Availability</b>{p.stock} pcs · Retail & wholesale</div>
        </div>

        <div style={{marginTop:10}}>{accs.map(([t,b],i)=>(
          <div className="acc" key={t}>
            <button onClick={()=>setOpenAcc(openAcc===i?-1:i)}>{t}<ChevronDown size={18} style={{transform:openAcc===i?'rotate(180deg)':'none',transition:'.3s',flex:'none'}}/></button>
            {openAcc===i&&<div className="body">{b}</div>}
          </div>))}
        </div>
      </div>
    </section>

    <section style={{padding:'10px 0 80px'}}>
      <div style={{textAlign:'center',marginBottom:34}}>
        <div className="eyebrow">Complete Your Look</div>
        <h2 style={{fontSize:'clamp(28px,4vw,42px)',marginTop:10}}>You may also like</h2>
        <p style={{color:'var(--muted)',marginTop:8}}>More from {p.collection} &amp; similar running designs</p>
      </div>
      <div className="pgrid">{similar.filter(x=>!inactive.includes(x.id)).map(s=><ProductCard key={s.id} p={s}/>)}</div>
      <div style={{textAlign:'center',marginTop:40}}><Link className="btn btn-line" href="/#shop">View All 60 Sarees</Link></div>
    </section>

    <div className="stickybuy">
      <button className="btn btn-black" onClick={()=>addCart(p,qty)}><ShoppingBag size={16}/> Add to Bag</button>
      <a className="btn btn-wa" href={wa(msg)} target="_blank" rel="noreferrer"><MessageCircle size={16}/> WhatsApp Order</a>
    </div>

    {zoom&&<div className="lightbox" onClick={()=>setZoom(false)}>
      <button aria-label="Close zoom" style={{position:'absolute',top:18,right:18,color:'#fff'}}><X size={30}/></button>
      <img src={p.img} alt={`${p.name} ${p.sku} full view`}/></div>}
  </main>);
}
