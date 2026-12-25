'use client';
import {createContext,useContext,useEffect,useState} from 'react';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {Search,ShoppingBag,Heart,X,Plus,Minus,Trash2,MessageCircle,Home,LayoutGrid,PackageCheck,Package} from 'lucide-react';
import {wa,COLLECTIONS} from '../lib/catalog';
import Iris from './Iris';
import {createOrder,getSettings} from '../lib/csw-store';

const ShopCtx=createContext(null);
export const useShop=()=>useContext(ShopCtx);

export function ProductCard({p}){
  const {wish,toggleWish}=useShop();
  return(<article className="pcard">
    <Link href={`/product/${p.id}`} aria-label={`${p.name} ${p.sku}`}>
      <div className="ph"><img src={p.img} alt={`${p.name} — ${p.color} (${p.sku})`} loading="lazy"/>
        {p.badge&&<span className="badge">{p.badge}</span>}
        <span className="quick">View Details</span></div>
    </Link>
    <button className={`iconbtn wishbtn ${wish.includes(p.id)?'on':''}`} aria-label="Wishlist" aria-pressed={wish.includes(p.id)} onClick={()=>toggleWish(p.id)}
      style={{position:'absolute',top:10,right:10,zIndex:3}}>
      <span className="heartwrap"><Heart size={17} className="heart-outline"/><Heart size={17} className="heart-fill" fill="#9b1b30" color="#9b1b30"/></span></button>
    <div className="pmeta">
      <div className="col">{p.collection}</div>
      <Link href={`/product/${p.id}`}><h3>{p.name}</h3></Link>
      <div className="sub"><span>{p.color} · {p.sku}</span>
      <span style={{fontWeight:800,color:p.stock<=5?'#9b1b30':'var(--green)'}}>{p.stock<=5?`Only ${p.stock} left`:'In stock'}</span></div>
      <div style={{fontSize:13.5,fontWeight:800,marginTop:5}}>{p.price?('৳'+Number(p.price).toLocaleString()+' · COD'):'Price on request · COD'}</div>
    </div>
  </article>);
}

export default function Chrome({children}){
  const path=usePathname();const isAdmin=path?.startsWith('/admin');const isPdp=path?.startsWith('/product/');
  const [cart,setCart]=useState([]);const [wish,setWish]=useState([]);
  const [cartOpen,setCartOpen]=useState(false);const [checkout,setCheckout]=useState(false);const [placed,setPlaced]=useState(null);
  const [form,setForm]=useState({name:'',phone:'',address:'',area:'Inside Dhaka',coupon:''});const settings=typeof window!=='undefined'?getSettings():{insideDhakaCharge:80,outsideDhakaCharge:150};
  const [ready,setReady]=useState(false);
  useEffect(()=>{try{setCart(JSON.parse(localStorage.getItem('csw-cart')||'[]'));setWish(JSON.parse(localStorage.getItem('csw-wish')||'[]'))}catch{}setReady(true)},[]);
  useEffect(()=>{if(ready)localStorage.setItem('csw-cart',JSON.stringify(cart))},[cart,ready]);
  useEffect(()=>{if(ready)localStorage.setItem('csw-wish',JSON.stringify(wish))},[wish,ready]);
  const addCart=(p,qty=1,open=true)=>{setCart(c=>{const f=c.find(x=>x.id===p.id);return f?c.map(x=>x.id===p.id?{...x,qty:x.qty+qty}:x):[...c,{...p,qty}]});if(open)setCartOpen(true)};
  const toggleWish=(id)=>setWish(w=>w.includes(id)?w.filter(x=>x!==id):[...w,id]);
  const count=cart.reduce((a,c)=>a+c.qty,0);
  const placeOrder=(e)=>{e.preventDefault();
    const order=createOrder({...form,items:cart,source:'Website'});
    setPlaced(order);setCart([]);setCheckout(false);setCartOpen(false);setTimeout(()=>{window.location.href=`/invoice/${order.id}?new=1`},1800);};

  if(isAdmin)return <ShopCtx.Provider value={{cart,wish,addCart,toggleWish,setCartOpen}}>{children}</ShopCtx.Provider>;

  return(<ShopCtx.Provider value={{cart,wish,addCart,toggleWish,setCartOpen}}>
  <div className="announce">Cash on Delivery all over Bangladesh · Retail &amp; Wholesale · Mirpur 10 Showroom</div>
  <header className="sitehead"><div className="headrow">
    <Link href="/" style={{display:'flex',alignItems:'center',gap:12,minWidth:0}}>
      <img className="brandlogo" src="/brand/logo.jpg" alt="Classy Saree World" style={{width:50,height:50,borderRadius:'50%',objectFit:'cover',border:'2px solid var(--gold)',flex:'none'}}/>
      <span><span className="serif brandname" style={{display:'block',fontSize:21,whiteSpace:'nowrap',fontWeight:700,lineHeight:1.05}}>Classy Saree World</span>
      <span className="brandtag" style={{fontSize:10.5,letterSpacing:'.28em',whiteSpace:'nowrap',textTransform:'uppercase',color:'var(--muted)'}}>Stay stylish · Stay new</span></span></Link>
    <nav className="mainnav">
      <Link href="/#shop">Shop</Link><Link href="/#collections">Collections</Link><Link href="/#videos">Videos</Link>
      <Link href="/#wholesale">Wholesale</Link><a href="/wishlist">Wishlist</a><a href="/orders">My Orders</a><a href="/track">Track Order</a>
    </nav>
    <div style={{marginLeft:'auto',display:'flex',gap:10,alignItems:'center'}} className="headacts">
      <Link className="iconbtn searchbtn" href="/#shop" aria-label="Search sarees"><Search size={18}/></Link>
      <a className="iconbtn" href="/wishlist" aria-label="Wishlist" style={{color:wish.length?'#9b1b30':'inherit'}}><Heart size={18} fill={wish.length?'#9b1b30':'none'}/>{wish.length>0&&<span className="cartcount">{wish.length}</span>}</a>
      <a className="iconbtn" href="/orders" aria-label="My Orders" title="My Orders"><Package size={19} strokeWidth={2.1}/></a>
      <button className="iconbtn" onClick={()=>setCartOpen(true)} aria-label="Shopping bag"><ShoppingBag size={18}/>{count>0&&<span className="cartcount">{count}</span>}</button>
      <a className="btn btn-black ordernow" style={{padding:'12px 22px'}} href={wa('Assalamu alaikum! I want to order a saree.')} target="_blank" rel="noreferrer"><MessageCircle size={16}/> Order Now</a>
    </div>
  </div></header>

  {children}

  <footer style={{background:'var(--black)',color:'#fff',padding:'60px 0 110px',marginTop:0}}>
    <div className="wrap" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:36}}>
      <div><img src="/brand/logo.jpg" alt="Classy Saree World" style={{width:72,height:72,borderRadius:'50%',objectFit:'cover',border:'2px solid var(--gold)'}}/>
        <div className="serif" style={{fontSize:24,fontWeight:700,marginTop:14}}>Classy Saree World</div>
        <p style={{opacity:.72,lineHeight:1.7,marginTop:8,fontSize:14.5}}>Stay stylish, stay new.<br/>Authentic imported sarees — retail &amp; wholesale.</p></div>
      <div><h4 style={{color:'var(--gold2)',marginBottom:16,letterSpacing:'.14em',fontSize:13,textTransform:'uppercase'}}>Collections</h4>
        {COLLECTIONS.slice(1).map(c=><Link key={c} href="/#shop" style={{display:'block',opacity:.85,marginBottom:10,fontSize:14.5}}>{c}</Link>)}</div>
      <div><h4 style={{color:'var(--gold2)',marginBottom:16,letterSpacing:'.14em',fontSize:13,textTransform:'uppercase'}}>Customer Care</h4>
        {[['Track your order','/track'],['My Orders','/orders'],['My Wishlist','/wishlist'],['Cash on Delivery','/#shop'],['Wholesale enquiry','/#wholesale'],['Customer reviews','/#reviews'],['Showroom & directions','/#showroom'],['Watch our videos','/#videos']].map(([t,h])=>
        <a key={t} href={h} style={{display:'block',opacity:.85,marginBottom:10,fontSize:14.5,padding:'4px 0'}}>{t}</a>)}</div>
      <div><h4 style={{color:'var(--gold2)',marginBottom:16,letterSpacing:'.14em',fontSize:13,textTransform:'uppercase'}}>Contact</h4>
        <p style={{opacity:.85,lineHeight:1.85,fontSize:14.5}}>Mirpur 10 Metro Station, Pillar 242,<br/>BFC Restaurant Building, Lift 12, Dhaka<br/>Mobile: 01726-245057<br/>WhatsApp: +880 1334-996622</p>
        <a href="https://www.facebook.com/Classysareeworld" target="_blank" rel="noreferrer" style={{color:'var(--gold2)',fontWeight:800,display:'inline-block',marginTop:10}}>Facebook · 190K followers →</a></div>
    </div>
    <div className="wrap" style={{borderTop:'1px solid #33291a',marginTop:40,paddingTop:20,fontSize:13,opacity:.6,display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:10}}>
      <span>© {new Date().getFullYear()} Classy Saree World · Sister concern of Classy Fashion</span><span>Cash on Delivery · সারা দেশে</span><span>Design and Developed by <a href="https://devrafikhan01.vercel.app" target="_blank" rel="noreferrer" style={{color:'var(--gold2)',fontWeight:800}}>Mohammad Rafi Khan</a></span></div>
  </footer>

  {!isPdp&&<nav className="mobilenav">
    <Link href="/"><Home size={20}/>Home</Link>
    <Link href="/#shop"><LayoutGrid size={20}/>Shop</Link>
    <a href="/wishlist" style={{position:'relative'}}><Heart size={20} fill={wish.length?'#9b1b30':'none'} color={wish.length?'#9b1b30':'currentColor'}/>Wishlist{wish.length>0&&<span className="cartcount" style={{top:0,right:'18%'}}>{wish.length}</span>}</a>
    <a href="/orders"><Package size={21} strokeWidth={2.1}/>Orders</a>
    <button onClick={()=>setCartOpen(true)} style={{position:'relative'}}><ShoppingBag size={20}/>Bag{count>0&&<span className="cartcount" style={{top:0,right:'22%'}}>{count}</span>}</button>
  </nav>}

  {cartOpen&&<><div className="overlay" onClick={()=>setCartOpen(false)}/><aside className="drawer">
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><h3 style={{fontSize:26}}>Your Bag</h3>
      <button className="iconbtn" onClick={()=>setCartOpen(false)} aria-label="Close bag"><X size={18}/></button></div>
    {cart.length===0?<p style={{color:'var(--muted)',marginTop:30,lineHeight:1.7}}>Your bag is empty. Add a saree you love — pay cash on delivery.</p>:
    <>{cart.map(i=>(
      <div key={i.id} style={{display:'flex',gap:14,padding:'16px 0',borderBottom:'1px solid var(--line)'}}>
        <Link href={`/product/${i.id}`} onClick={()=>setCartOpen(false)}><img src={i.img} alt={i.name} style={{width:72,height:96,objectFit:'cover',objectPosition:'top'}}/></Link>
        <div style={{flex:1,minWidth:0}}><Link href={`/product/${i.id}`} onClick={()=>setCartOpen(false)}><b>{i.name}</b></Link>
          <div style={{fontSize:13,color:'var(--muted)',marginTop:2}}>{i.sku} · {i.color} · {i.price?'৳'+Number(i.price).toLocaleString():'Price on request'}</div>
          <div style={{display:'flex',alignItems:'center',gap:12,marginTop:10}}>
            <button className="iconbtn" style={{width:34,height:34}} aria-label="Decrease" onClick={()=>setCart(c=>c.map(x=>x.id===i.id?{...x,qty:Math.max(1,x.qty-1)}:x))}><Minus size={15}/></button>
            <b>{i.qty}</b>
            <button className="iconbtn" style={{width:34,height:34}} aria-label="Increase" onClick={()=>setCart(c=>c.map(x=>x.id===i.id?{...x,qty:x.qty+1}:x))}><Plus size={15}/></button>
            <button className="iconbtn" style={{width:34,height:34,color:'#9b1b30'}} aria-label="Remove" onClick={()=>setCart(c=>c.filter(x=>x.id!==i.id))}><Trash2 size={15}/></button>
          </div></div></div>))}
    {!checkout?<>
      <p style={{color:'var(--muted)',lineHeight:1.65,margin:'18px 0',fontSize:14.5}}>Subtotal: ৳{cart.reduce((a,i)=>a+(Number(i.price)||0)*i.qty,0).toLocaleString()} + delivery charge by district. Pay cash on delivery — no advance.</p>
      <button className="btn btn-black" style={{width:'100%'}} onClick={()=>setCheckout(true)}>Place Cash-on-Delivery Order</button>
      <a className="btn btn-wa" style={{width:'100%',marginTop:11}} target="_blank" rel="noreferrer"
        href={wa('Assalamu alaikum! I want to order:\n'+cart.map(i=>`• ${i.name} (${i.sku}) x${i.qty}`).join('\n'))}><MessageCircle size={17}/> Order via WhatsApp</a></>:
    <form onSubmit={placeOrder} style={{display:'grid',gap:14,marginTop:20}}>
      <h4 className="serif" style={{fontSize:21}}>Delivery details</h4>
      <div><label>Full name</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
      <div><label>Mobile / WhatsApp</label><input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="01XXXXXXXXX"/></div>
      <div><label>Full address</label><textarea required rows={3} value={form.address} onChange={e=>setForm({...form,address:e.target.value})} placeholder="House, road, area, district"/></div>
      <div><label>Delivery zone</label><select value={form.area} onChange={e=>setForm({...form,area:e.target.value})}><option>Inside Dhaka</option><option>Outside Dhaka</option></select>
      <div style={{fontSize:13,color:'var(--muted)',marginTop:6}}>Delivery charge: ৳{form.area==='Outside Dhaka'?settings.outsideDhakaCharge:settings.insideDhakaCharge} · COD</div></div>
      <div><label>Coupon code (optional)</label><input value={form.coupon} onChange={e=>setForm({...form,coupon:e.target.value})} placeholder="CLASSY10 / FREEDEL"/></div>
      <button className="btn btn-black">Confirm COD Order</button>
    </form>}</>}
  </aside></>}

  {placed&&<><div className="overlay" onClick={()=>setPlaced(null)}/><div className="modal"><div className="modal-card" style={{maxWidth:520,padding:38,textAlign:'center'}}>
    <PackageCheck size={50} color="var(--gold)" style={{margin:'0 auto'}}/>
    <h3 style={{fontSize:29,margin:'16px 0 10px'}}>Order placed, {placed.name.split(' ')[0]}!</h3>
    <p style={{color:'var(--muted)',lineHeight:1.7}}>Order <b>{placed.id}</b> received. Apnar invoice automatically ready — ekhoni khulchi… We'll call/WhatsApp <b>{placed.phone}</b> to confirm delivery. Pay cash when your saree arrives.</p>
    <div style={{display:'flex',gap:10,justifyContent:'center',flexWrap:'wrap',marginTop:22}}>
    <a className="btn btn-black" href={`/invoice/${placed.id}?new=1`}>View Invoice Now</a>
    <a className="btn btn-line" href={`/track?q=${placed.id}`}>Track Order</a>
    <a className="btn btn-wa" target="_blank" rel="noreferrer" href={wa(`Assalamu alaikum! I just placed COD order ${placed.id}.`)}><MessageCircle size={17}/> WhatsApp</a></div>
    <div><button className="btn btn-line" style={{marginTop:13}} onClick={()=>setPlaced(null)}>Continue Shopping</button></div>
  </div></div></>}

  <Iris/>
  </ShopCtx.Provider>);
}
