'use client';
import {createContext,useContext,useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {Search,ShoppingBag,Heart,X,Plus,Minus,Trash2,MessageCircle,Home,LayoutGrid,PackageCheck,Package,CircleUserRound,LayoutDashboard,LogOut} from 'lucide-react';
import {wa,COLLECTIONS} from '../lib/catalog';
import dynamic from 'next/dynamic';
import toast,{Toaster} from 'react-hot-toast';
const Iris=dynamic(()=>import('./Iris'),{ssr:false});
import {createOrder,getSettings,getProducts} from '../lib/csw-store';
import {useLang,tr,colName,setLang} from '../lib/lang';
import {getSession,authRequest,signOut} from '../lib/auth';

const ShopCtx=createContext(null);
export const useShop=()=>useContext(ShopCtx);

// Product name / colour / badge in Bangla script (shared with page + ProductView)
const NAME_BN={'Boutique Party Saree':'বুটিক পার্টি শাড়ি','Katan Gadwal Saree':'কাতান গাদোয়াল শাড়ি','Boutique Khaddi Saree':'বুটিক খাদ্দি শাড়ি','Premium Imported Saree':'প্রিমিয়াম ইমপোর্টেড শাড়ি','Budget Party Saree':'বাজেট পার্টি শাড়ি','Wedding & Festive Saree':'বিয়ে ও উৎসবের শাড়ি'};
const COLOR_BN={'Amber Orange':'অ্যাম্বার কমলা','Crimson Red':'গাঢ় লাল','Emerald Green':'পান্না সবুজ','Golden Yellow':'সোনালি হলুদ','Royal Blue':'রয়্যাল নীল','Royal Purple':'রয়্যাল বেগুনি','Sky Blue':'আকাশি নীল','Teal':'টিল'};
const BADGE_BN={'New':'নতুন','New Arrival':'নতুন','Best Seller':'সবচেয়ে বেশি বিক্রিত','Wholesale Available':'পাইকারি পাওয়া যায়'};
export const prodName=(lang,p)=>lang==='bn'?(NAME_BN[p?.name]||p?.name):p?.name;
export const colorName=(lang,c)=>lang==='bn'?(COLOR_BN[c]||c):c;
export const badgeName=(lang,b)=>lang==='bn'?(BADGE_BN[b]||b):b;

export function ProductCard({p}){
  const {wish,toggleWish}=useShop();const lang=useLang();
  return(<article className="pcard">
    <Link href={`/product/${p.id}`} aria-label={`${prodName(lang,p)} ${p.sku}`}>
      <div className="ph"><img src={p.img} alt={`${prodName(lang,p)} — ${colorName(lang,p.color)} (${p.sku})`} loading="lazy" decoding="async"/>
        {p.badge&&<span className="badge">{badgeName(lang,p.badge)}</span>}
        <span className="quick">{tr(lang,'View Details','বিস্তারিত দেখুন')}</span></div>
    </Link>
    <button className={`iconbtn wishbtn ${wish.includes(p.id)?'on':''}`} aria-label={tr(lang,'Wishlist','পছন্দের তালিকা')} aria-pressed={wish.includes(p.id)} onClick={()=>toggleWish(p.id)}
      style={{position:'absolute',top:10,right:10,zIndex:3}}>
      <span className="heartwrap"><Heart size={17} className="heart-outline"/><Heart size={17} className="heart-fill" fill="#9b1b30" color="#9b1b30"/></span></button>
    <div className="pmeta">
      <div className="col">{colName(lang,p.collection)}</div>
      <Link href={`/product/${p.id}`}><h3>{prodName(lang,p)}</h3></Link>
      <div className="sub"><span>{colorName(lang,p.color)} · {p.sku}</span>
      <span style={{fontWeight:800,color:p.stock<=5?'#9b1b30':'var(--green)'}}>{p.stock<=5?tr(lang,`Only ${p.stock} left`,`মাত্র ${p.stock}টি বাকি`):tr(lang,'In stock','স্টকে আছে')}</span></div>
      <div style={{fontSize:13.5,fontWeight:800,marginTop:5}}>{p.price?('৳'+Number(p.price).toLocaleString()+' · '+tr(lang,'COD','ক্যাশ অন ডেলিভারি')):tr(lang,'Price on request · COD','দাম জানতে যোগাযোগ করুন · ক্যাশ অন ডেলিভারি')}</div>
    </div>
  </article>);
}


const norm=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9\u0980-\u09FF ]/g,' ').replace(/\s+/g,' ').trim();
const lev=(a,b)=>{const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let prev=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){let cur=[i];for(let j=1;j<=n;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=cur}return prev[n]};
function fuzzyScore(q,text){q=norm(q);text=norm(text);if(!q)return 0;if(text.includes(q))return 100-q.length;let score=0;for(const qt of q.split(' ')){let best=0;for(const tt of text.split(' ')){if(tt.startsWith(qt))best=Math.max(best,40);else if(tt.includes(qt))best=Math.max(best,30);else{const d=lev(qt,tt);if(d<=2)best=Math.max(best,24-d*6)}}score+=best}return score}
function SearchBar({lang}){
  const [open,setOpen]=useState(false);const [expanded,setExpanded]=useState(false);const [q,setQ]=useState('');const [hi,setHi]=useState(0);const [items,setItems]=useState([]);const inputRef=useRef(null);
  useEffect(()=>{try{setItems(getProducts().filter(p=>p.active!==false))}catch{}},[open]);
  useEffect(()=>{if(expanded)inputRef.current?.focus()},[expanded]);
  const results=q.trim()?items.map(p=>({p,score:fuzzyScore(q,`${p.name} ${p.collection} ${p.color} ${p.sku}`)})).filter(x=>x.score>12).sort((a,b)=>b.score-a.score).slice(0,7).map(x=>x.p):items.slice(0,5);
  const close=()=>{setOpen(false);setExpanded(false)};
  const go=p=>{close();window.location.href='/product/'+p.id};
  return(<span className={`searchwrap${expanded?' expanded':''}`} style={{position:'relative'}}>
    <button type="button" className="iconbtn search-toggle" onClick={()=>{setExpanded(true);setOpen(true)}} aria-label={tr(lang,'Search sarees','শাড়ি খুঁজুন')} aria-expanded={expanded}><Search size={18}/></button>
    <span className="searchbar"><Search size={16} className="searchbar-icon"/><input ref={inputRef} value={q} onFocus={()=>setOpen(true)} onChange={e=>{setQ(e.target.value);setHi(0);setOpen(true)}} onKeyDown={e=>{if(e.key==='ArrowDown'){e.preventDefault();setHi(h=>Math.min(results.length-1,h+1))}if(e.key==='ArrowUp'){e.preventDefault();setHi(h=>Math.max(0,h-1))}if(e.key==='Enter'&&results[hi])go(results[hi]);if(e.key==='Escape')close()}} placeholder={tr(lang,'Search saree…','শাড়ি খুঁজুন…')} aria-label={tr(lang,'Search sarees','শাড়ি খুঁজুন')}/>{expanded&&<button type="button" className="search-close" onClick={close} aria-label={tr(lang,'Close search','সার্চ বন্ধ করুন')}><X size={17}/></button>}</span>
    {open&&<><span style={{position:'fixed',inset:0,zIndex:79}} onClick={close}/>
    <span className="search-results" style={{position:'absolute',right:0,top:'calc(100% + 10px)',zIndex:85,width:'min(430px,calc(100vw - 24px))',background:'#fff',border:'1px solid var(--line)',borderRadius:18,boxShadow:'0 24px 60px rgba(23,19,16,.24)',padding:12,display:'grid',gap:6}}>      {!q&&<small style={{color:'var(--muted)',fontWeight:800,letterSpacing:'.08em',textTransform:'uppercase',padding:'4px 6px 0'}}>{tr(lang,'Popular now','জনপ্রিয়')}</small>}
      {results.length?results.map((p,i)=><button key={p.id} onMouseEnter={()=>setHi(i)} onClick={()=>go(p)} style={{display:'flex',gap:12,alignItems:'center',textAlign:'left',padding:8,borderRadius:12,background:i===hi?'var(--cream)':'transparent',border:'none',cursor:'pointer'}}>
        <img src={p.img} alt="" style={{width:44,height:56,objectFit:'cover',objectPosition:'center 18%',borderRadius:8,flex:'none'}}/>
        <span style={{flex:1,minWidth:0}}><b style={{display:'block',fontSize:14.5}}>{prodName(lang,p)}</b><small style={{color:'var(--muted)'}}>{colName(lang,p.collection)} · {colorName(lang,p.color)} · {p.sku}</small></span>
        <b style={{fontSize:13.5}}>{p.price?'৳'+Number(p.price).toLocaleString():''}</b></button>)
      :<span style={{padding:14,color:'var(--muted)'}}>{tr(lang,'No match — try a colour or collection.','মিল পাওয়া যায়নি — রং বা কালেকশন লিখুন।')}</span>}
    </span></>}
  </span>);
}

export default function Chrome({children}){
  const lang=useLang();
  const path=usePathname();const isAdmin=path?.startsWith('/admin');const isPdp=path?.startsWith('/product/');
  const [cart,setCart]=useState([]);const [wish,setWish]=useState([]);
  const [cartOpen,setCartOpen]=useState(false);const [checkout,setCheckout]=useState(false);const [placed,setPlaced]=useState(null);
  const [form,setForm]=useState({name:'',phone:'',address:'',area:'Inside Dhaka',coupon:''});const settings=typeof window!=='undefined'?getSettings():{insideDhakaCharge:80,outsideDhakaCharge:150};
  const [ready,setReady]=useState(false);const [session,setSession]=useState(null);const [profileOpen,setProfileOpen]=useState(false);
  const [authOpen,setAuthOpen]=useState(false);const [authMode,setAuthMode]=useState('signin');const [authForm,setAuthForm]=useState({name:'',email:'',phone:'',password:''});const [authErr,setAuthErr]=useState('');const [authBusy,setAuthBusy]=useState(false);
  useEffect(()=>{const sync=()=>setSession(getSession());sync();window.addEventListener('csw-auth',sync);window.addEventListener('storage',sync);return()=>{window.removeEventListener('csw-auth',sync);window.removeEventListener('storage',sync)}},[]);
  const submitAuth=async e=>{e.preventDefault();setAuthBusy(true);setAuthErr('');
    try{const d=await authRequest(authMode==='signup'?'/api/auth/signup':'/api/auth/login',authForm);setSession(getSession());setAuthOpen(false);setProfileOpen(true);
      if(d.user?.role==='admin')window.location.href='/admin';}
    catch(err){setAuthErr(err.message);toast.error(err.message)}setAuthBusy(false)};
  useEffect(()=>{try{setCart(JSON.parse(localStorage.getItem('csw-cart')||'[]'));setWish(JSON.parse(localStorage.getItem('csw-wish')||'[]'))}catch{}setReady(true)},[]);
  useEffect(()=>{if(ready)localStorage.setItem('csw-cart',JSON.stringify(cart))},[cart,ready]);
  useEffect(()=>{if(ready)localStorage.setItem('csw-wish',JSON.stringify(wish))},[wish,ready]);
  const addCart=(p,qty=1,open=true)=>{setCart(c=>{const f=c.find(x=>x.id===p.id);return f?c.map(x=>x.id===p.id?{...x,qty:x.qty+qty}:x):[...c,{...p,qty}]});if(open)setCartOpen(true)};
  const toggleWish=(id)=>setWish(w=>w.includes(id)?w.filter(x=>x!==id):[...w,id]);
  const count=cart.reduce((a,c)=>a+c.qty,0);
  const placeOrder=(e)=>{e.preventDefault();
    const order=createOrder({...form,items:cart,source:'Website'});
    setPlaced(order);toast.success(tr(lang,'Order placed successfully','অর্ডার সফলভাবে দেওয়া হয়েছে'));setCart([]);setCheckout(false);setCartOpen(false);setTimeout(()=>{window.location.href=`/invoice/${order.id}?new=1`},1800);};

  if(isAdmin)return <ShopCtx.Provider value={{cart,wish,addCart,toggleWish,setCartOpen}}><Toaster position="top-center" toastOptions={{style:{borderRadius:14,fontWeight:700}}}/>{children}</ShopCtx.Provider>;

  const care=[['Track your order','অর্ডার ট্র্যাক করুন','/track'],['My Orders','আমার অর্ডার','/orders'],['My Wishlist','পছন্দের তালিকা','/wishlist'],['Cash on Delivery','ক্যাশ অন ডেলিভারি','/#shop'],['Wholesale enquiry','পাইকারি অনুসন্ধান','/#wholesale'],['Customer reviews','ক্রেতাদের রিভিউ','/#reviews'],['Showroom & directions','শোরুম ও দিকনির্দেশনা','/#showroom'],['Watch our videos','ভিডিও দেখুন','/#videos']];

  return(<ShopCtx.Provider value={{cart,wish,addCart,toggleWish,setCartOpen}}><Toaster position="top-center" toastOptions={{style:{borderRadius:14,fontWeight:700}}}/>
  <div className="announce">{tr(lang,'Cash on Delivery all over Bangladesh · Retail & Wholesale · Mirpur 10 Showroom','সারা দেশে ক্যাশ অন ডেলিভারি · খুচরা ও পাইকারি · মিরপুর ১০ শোরুম')}</div>
  <header className="sitehead"><div className="headrow">
    <Link href="/" style={{display:'flex',alignItems:'center',gap:12,minWidth:0}}>
      <img className="brandlogo" src="/brand/logo.jpg" alt="Classy Saree World" style={{width:42,height:42,borderRadius:'50%',objectFit:'cover',border:'2px solid var(--gold)',flex:'none'}}/>
      <span><span className="serif brandname" style={{display:'block',fontSize:19,whiteSpace:'nowrap',fontWeight:700,lineHeight:1.05}}>Classy Saree World</span>
      <span className="brandtag" style={{fontSize:10.5,letterSpacing:'.28em',whiteSpace:'nowrap',textTransform:'uppercase',color:'var(--muted)'}}>{tr(lang,'Stay stylish · Stay new','স্টাইলিশ থাকুন · নতুন থাকুন')}</span></span></Link>
    <nav className="mainnav">
      <Link href="/#shop">{tr(lang,'Shop','শপ')}</Link><a href="/wishlist">{tr(lang,'Wishlist','পছন্দ')}</a><a href="/track">{tr(lang,'Track Order','অর্ডার ট্র্যাক')}</a>
    </nav>
    <div style={{marginLeft:'auto',display:'flex',gap:10,alignItems:'center'}} className="headacts">
      <SearchBar lang={lang}/>
      <span style={{position:'relative',flex:'none'}}>
        <button className="iconbtn" onClick={()=>setProfileOpen(o=>!o)} aria-label={tr(lang,'Profile','প্রোফাইল')} aria-haspopup="menu" aria-expanded={profileOpen} title={session?session.name:tr(lang,'Sign in','সাইন ইন')}>
          <CircleUserRound size={20} color={session?'var(--gold)':'currentColor'}/>{session?.role==='admin'&&<span className="cartcount" style={{background:'var(--gold)',color:'#171310'}}>A</span>}</button>
        {profileOpen&&<><span style={{position:'fixed',inset:0,zIndex:79}} onClick={()=>setProfileOpen(false)}/>
        <span role="menu" style={{position:'absolute',right:0,top:'calc(100% + 10px)',zIndex:80,width:248,background:'#fff',border:'1px solid var(--line)',borderRadius:18,boxShadow:'0 24px 60px rgba(23,19,16,.22)',padding:10,display:'grid',gap:2}}>
          {session?<>
            <span style={{padding:'8px 12px'}}><b style={{display:'block'}}>{session.name}</b><small style={{color:'var(--muted)'}}>{session.email}</small></span>
            {session.role==='admin'
              ?<a role="menuitem" href="/admin" style={{display:'flex',gap:10,alignItems:'center',padding:'11px 12px',borderRadius:12,background:'var(--black)',color:'#fff',fontWeight:800}}><LayoutDashboard size={17}/>{tr(lang,'Open dashboard','ড্যাশবোর্ড খুলুন')}</a>
              :<><a role="menuitem" href="/profile" style={{padding:'10px 12px',borderRadius:12,fontWeight:700}}>{tr(lang,'My profile','আমার প্রোফাইল')}</a>
</>}
            <a role="menuitem" href="/orders" style={{padding:'10px 12px',borderRadius:12,fontWeight:700}}>{tr(lang,'My Orders','আমার অর্ডার')}</a>
            <a role="menuitem" href="/track" style={{padding:'10px 12px',borderRadius:12,fontWeight:700}}>{tr(lang,'Track Order','অর্ডার ট্র্যাক')}</a>
            <a role="menuitem" href="/wishlist" style={{padding:'10px 12px',borderRadius:12,fontWeight:700}}>{tr(lang,'My Wishlist','পছন্দের তালিকা')}</a>
            <a role="menuitem" href="/#videos" onClick={()=>setProfileOpen(false)} style={{padding:'10px 12px',borderRadius:12,fontWeight:700}}>{tr(lang,'Videos','ভিডিও')}</a>
            <button role="menuitem" onClick={()=>{signOut();setSession(null);setProfileOpen(false)}} style={{display:'flex',gap:10,alignItems:'center',padding:'10px 12px',borderRadius:12,border:'none',background:'transparent',fontWeight:700,textAlign:'left',cursor:'pointer'}}><LogOut size={16}/>{tr(lang,'Sign out','সাইন আউট')}</button>
          </>:<>
            <button role="menuitem" onClick={()=>{setAuthMode('signin');setAuthOpen(true);setProfileOpen(false)}} style={{padding:'11px 12px',borderRadius:12,border:'none',background:'var(--black)',color:'#fff',fontWeight:800,cursor:'pointer'}}>{tr(lang,'Sign in','সাইন ইন')}</button>
            <button role="menuitem" onClick={()=>{setAuthMode('signup');setAuthOpen(true);setProfileOpen(false)}} style={{padding:'11px 12px',borderRadius:12,border:'1px solid var(--line)',background:'#fff',fontWeight:800,cursor:'pointer'}}>{tr(lang,'Create account','অ্যাকাউন্ট তৈরি করুন')}</button>
            <a role="menuitem" href="/orders" style={{padding:'10px 12px',borderRadius:12,fontWeight:700}}>{tr(lang,'My Orders','আমার অর্ডার')}</a>
            <a role="menuitem" href="/track" style={{padding:'10px 12px',borderRadius:12,fontWeight:700}}>{tr(lang,'Track Order','অর্ডার ট্র্যাক')}</a>
            <a role="menuitem" href="/wishlist" style={{padding:'10px 12px',borderRadius:12,fontWeight:700}}>{tr(lang,'My Wishlist','পছন্দের তালিকা')}</a>
            <a role="menuitem" href="/#videos" onClick={()=>setProfileOpen(false)} style={{padding:'10px 12px',borderRadius:12,fontWeight:700}}>{tr(lang,'Videos','ভিডিও')}</a>
            </>}
        </span></>}
      </span>
      <button className="iconbtn" onClick={()=>setCartOpen(true)} aria-label={tr(lang,'Shopping bag','কেনাকাটার ব্যাগ')}><ShoppingBag size={18}/>{count>0&&<span className="cartcount">{count}</span>}</button>
    </div>
  </div></header>

  {children}

  <footer style={{background:'var(--black)',color:'#fff',padding:'60px 0 110px',marginTop:0}}>
    <div className="wrap" style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:36}}>
      <div><img src="/brand/logo.jpg" alt="Classy Saree World" style={{width:72,height:72,borderRadius:'50%',objectFit:'cover',border:'2px solid var(--gold)'}}/>
        <div className="serif" style={{fontSize:24,fontWeight:700,marginTop:14}}>Classy Saree World</div>
        <p style={{opacity:.72,lineHeight:1.7,marginTop:8,fontSize:14.5}}>{tr(lang,'Stay stylish, stay new.','স্টাইলিশ থাকুন, নতুন থাকুন।')}<br/>{tr(lang,'Authentic imported sarees — retail & wholesale.','আসল ইমপোর্টেড শাড়ি — খুচরা ও পাইকারি।')}</p></div>
      <div><h4 style={{color:'var(--gold2)',marginBottom:16,letterSpacing:'.14em',fontSize:13,textTransform:'uppercase'}}>{tr(lang,'Collections','কালেকশন')}</h4>
        {COLLECTIONS.slice(1).map(c=><Link key={c} href="/#shop" style={{display:'block',opacity:.85,marginBottom:10,fontSize:14.5}}>{colName(lang,c)}</Link>)}</div>
      <div><h4 style={{color:'var(--gold2)',marginBottom:16,letterSpacing:'.14em',fontSize:13,textTransform:'uppercase'}}>{tr(lang,'Customer Care','ক্রেতা সেবা')}</h4>
        {care.map(([en,bn,h])=>
        <a key={h+en} href={h} style={{display:'block',opacity:.85,marginBottom:10,fontSize:14.5,padding:'4px 0'}}>{tr(lang,en,bn)}</a>)}</div>
      <div><h4 style={{color:'var(--gold2)',marginBottom:16,letterSpacing:'.14em',fontSize:13,textTransform:'uppercase'}}>{tr(lang,'Contact','যোগাযোগ')}</h4>
        <p style={{opacity:.85,lineHeight:1.85,fontSize:14.5}}>{lang==='bn'?<>মিরপুর ১০ মেট্রো স্টেশন, পিলার ২৪২,<br/>বিএফসি রেস্টুরেন্ট বিল্ডিং, লিফট ১২, ঢাকা<br/>মোবাইল: 01726-245057<br/>হোয়াটসঅ্যাপ: +880 1334-996622</>:<>Mirpur 10 Metro Station, Pillar 242,<br/>BFC Restaurant Building, Lift 12, Dhaka<br/>Mobile: 01726-245057<br/>WhatsApp: +880 1334-996622</>}</p>
        <a href="https://www.facebook.com/Classysareeworld" target="_blank" rel="noreferrer" style={{color:'var(--gold2)',fontWeight:800,display:'inline-block',marginTop:10}}>{tr(lang,'Facebook · 190K followers →','ফেসবুক · ১৯০ হাজার অনুসারী →')}</a></div>
    </div>
    <div className="wrap" style={{borderTop:'1px solid #33291a',marginTop:40,paddingTop:20,fontSize:13,opacity:.6,display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:10}}>
      <span>© {new Date().getFullYear()} Classy Saree World · {tr(lang,'Sister concern of Classy Fashion','ক্লাসি ফ্যাশনের সহযোগী প্রতিষ্ঠান')}</span><span>{tr(lang,'Cash on Delivery · Nationwide','সারা দেশে ক্যাশ অন ডেলিভারি')}</span><span role="group" aria-label={tr(lang,'Language','ভাষা')} style={{display:'inline-flex',alignItems:'center',gap:8,opacity:1}}><span style={{fontWeight:800,letterSpacing:'.1em',textTransform:'uppercase',fontSize:11}}>{tr(lang,'Language','ভাষা')}</span><span style={{display:'inline-flex',border:'1px solid #57451c',borderRadius:999,overflow:'hidden',fontWeight:800}}><button type="button" aria-pressed={lang==='en'} onClick={()=>setLang('en')} style={{padding:'7px 12px',background:lang==='en'?'var(--gold2)':'transparent',color:lang==='en'?'#171310':'#fff'}}>EN</button><button type="button" aria-pressed={lang==='bn'} onClick={()=>setLang('bn')} style={{padding:'7px 12px',background:lang==='bn'?'var(--gold2)':'transparent',color:lang==='bn'?'#171310':'#fff'}}>বাংলা</button></span></span><span>{tr(lang,'Design and Developed by','ডিজাইন ও তৈরি')} <a href="https://devrafikhan01.vercel.app" target="_blank" rel="noreferrer" style={{color:'var(--gold2)',fontWeight:800}}>Mohammad Rafi Khan</a></span></div>
  </footer>

  {!isPdp&&<nav className="mobilenav">
    <Link href="/"><Home size={20}/>{tr(lang,'Home','হোম')}</Link>
    <Link href="/#shop"><LayoutGrid size={20}/>{tr(lang,'Shop','শপ')}</Link>
    <a href="/wishlist" style={{position:'relative'}}><Heart size={20} fill={wish.length?'#9b1b30':'none'} color={wish.length?'#9b1b30':'currentColor'}/>{tr(lang,'Wishlist','পছন্দ')}{wish.length>0&&<span className="cartcount" style={{top:0,right:'18%'}}>{wish.length}</span>}</a>
    <a href="/orders"><Package size={21} strokeWidth={2.1}/>{tr(lang,'Orders','অর্ডার')}</a>
    <button onClick={()=>setCartOpen(true)} style={{position:'relative'}}><ShoppingBag size={20}/>{tr(lang,'Bag','ব্যাগ')}{count>0&&<span className="cartcount" style={{top:0,right:'22%'}}>{count}</span>}</button>
  </nav>}

  {cartOpen&&<><div className="overlay" onClick={()=>setCartOpen(false)}/><aside className="drawer">
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><h3 style={{fontSize:26}}>{tr(lang,'Your Bag','আপনার ব্যাগ')}</h3>
      <button className="iconbtn" onClick={()=>setCartOpen(false)} aria-label={tr(lang,'Close bag','ব্যাগ বন্ধ করুন')}><X size={18}/></button></div>
    {cart.length===0?<p style={{color:'var(--muted)',marginTop:30,lineHeight:1.7}}>{tr(lang,'Your bag is empty.','আপনার ব্যাগ খালি।')}</p>:
    <>{cart.map(i=>(
      <div key={i.id} style={{display:'flex',gap:14,padding:'16px 0',borderBottom:'1px solid var(--line)'}}>
        <Link href={`/product/${i.id}`} onClick={()=>setCartOpen(false)}><img src={i.img} alt={prodName(lang,i)} style={{width:72,height:96,objectFit:'cover',objectPosition:'center 18%'}}/></Link>
        <div style={{flex:1,minWidth:0}}><Link href={`/product/${i.id}`} onClick={()=>setCartOpen(false)}><b>{prodName(lang,i)}</b></Link>
          <div style={{fontSize:13,color:'var(--muted)',marginTop:2}}>{i.sku} · {colorName(lang,i.color)} · {i.price?'৳'+Number(i.price).toLocaleString():tr(lang,'Price on request','দাম জানতে যোগাযোগ করুন')}</div>
          <div style={{display:'flex',alignItems:'center',gap:12,marginTop:10}}>
            <button className="iconbtn" style={{width:34,height:34}} aria-label={tr(lang,'Decrease','কমান')} onClick={()=>setCart(c=>c.map(x=>x.id===i.id?{...x,qty:Math.max(1,x.qty-1)}:x))}><Minus size={15}/></button>
            <b>{i.qty}</b>
            <button className="iconbtn" style={{width:34,height:34}} aria-label={tr(lang,'Increase','বাড়ান')} onClick={()=>setCart(c=>c.map(x=>x.id===i.id?{...x,qty:x.qty+1}:x))}><Plus size={15}/></button>
            <button className="iconbtn" style={{width:34,height:34,color:'#9b1b30'}} aria-label={tr(lang,'Remove','সরান')} onClick={()=>setCart(c=>c.filter(x=>x.id!==i.id))}><Trash2 size={15}/></button>
          </div></div></div>))}
    {!checkout?<>
      <p style={{color:'var(--muted)',lineHeight:1.65,margin:'18px 0',fontSize:14.5}}>{tr(lang,`Subtotal: ৳${cart.reduce((a,i)=>a+(Number(i.price)||0)*i.qty,0).toLocaleString()} + delivery. No advance.`,`মোট: ৳${cart.reduce((a,i)=>a+(Number(i.price)||0)*i.qty,0).toLocaleString()} + ডেলিভারি চার্জ। অগ্রিম লাগবে না।`)}</p>
      <button className="btn btn-black" style={{width:'100%'}} onClick={()=>setCheckout(true)}>{tr(lang,'Place Cash-on-Delivery Order','ক্যাশ অন ডেলিভারিতে অর্ডার করুন')}</button>
      <a className="btn btn-wa" style={{width:'100%',marginTop:11}} target="_blank" rel="noreferrer"
        href={wa(lang==='bn'?'আসসালামু আলাইকুম! আমি অর্ডার করতে চাই:\n'+cart.map(i=>`• ${prodName(lang,i)} (${i.sku}) x${i.qty}`).join('\n'):'Assalamu alaikum! I want to order:\n'+cart.map(i=>`• ${i.name} (${i.sku}) x${i.qty}`).join('\n'))}><MessageCircle size={17}/> {tr(lang,'Order via WhatsApp','হোয়াটসঅ্যাপে অর্ডার করুন')}</a></>:
    <form onSubmit={placeOrder} style={{display:'grid',gap:14,marginTop:20}}>
      <h4 className="serif" style={{fontSize:21}}>{tr(lang,'Delivery details','ডেলিভারির তথ্য')}</h4>
      <div><label>{tr(lang,'Full name','পুরো নাম')}</label><input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div>
      <div><label>{tr(lang,'Mobile / WhatsApp','মোবাইল / হোয়াটসঅ্যাপ')}</label><input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="01XXXXXXXXX"/></div>
      <div><label>{tr(lang,'Full address','পুরো ঠিকানা')}</label><textarea required rows={3} value={form.address} onChange={e=>setForm({...form,address:e.target.value})} placeholder={tr(lang,'House, road, area, district','বাসা, রোড, এলাকা, জেলা')}/></div>
      <div><label>{tr(lang,'Delivery zone','ডেলিভারি এলাকা')}</label><select value={form.area} onChange={e=>setForm({...form,area:e.target.value})}><option value="Inside Dhaka">{tr(lang,'Inside Dhaka','ঢাকার ভিতরে')}</option><option value="Outside Dhaka">{tr(lang,'Outside Dhaka','ঢাকার বাইরে')}</option></select>
      <div style={{fontSize:13,color:'var(--muted)',marginTop:6}}>{tr(lang,'Delivery charge','ডেলিভারি চার্জ')}: ৳{form.area==='Outside Dhaka'?settings.outsideDhakaCharge:settings.insideDhakaCharge} · {tr(lang,'COD','ক্যাশ অন ডেলিভারি')}</div></div>
      <div><label>{tr(lang,'Coupon code (optional)','কুপন কোড (ঐচ্ছিক)')}</label><input value={form.coupon} onChange={e=>setForm({...form,coupon:e.target.value})} placeholder="CLASSY10 / FREEDEL"/></div>
      <button className="btn btn-black">{tr(lang,'Confirm COD Order','অর্ডার নিশ্চিত করুন')}</button>
    </form>}</>}
  </aside></>}

  {placed&&<><div className="overlay" onClick={()=>setPlaced(null)}/><div className="modal"><div className="modal-card" style={{maxWidth:520,padding:38,textAlign:'center'}}>
    <PackageCheck size={50} color="var(--gold)" style={{margin:'0 auto'}}/>
    <h3 style={{fontSize:29,margin:'16px 0 10px'}}>{tr(lang,`Order placed, ${placed.name.split(' ')[0]}!`,`অর্ডার হয়েছে, ${placed.name.split(' ')[0]}!`)}</h3>
    <p style={{color:'var(--muted)',lineHeight:1.7}}>{lang==='bn'?<>অর্ডার <b>{placed.id}</b> পেয়েছি। নিশ্চিত করতে <b>{placed.phone}</b> নম্বরে কল/হোয়াটসঅ্যাপ করব। শাড়ি পেয়ে টাকা দিন।</>:<>Order <b>{placed.id}</b> received. We will call/WhatsApp <b>{placed.phone}</b> to confirm. Pay cash on delivery.</>}</p>
    <div style={{display:'flex',gap:10,justifyContent:'center',flexWrap:'wrap',marginTop:22}}>
    <a className="btn btn-black" href={`/invoice/${placed.id}?new=1`}>{tr(lang,'View Invoice','ইনভয়েস দেখুন')}</a>
    <a className="btn btn-line" href={`/track?q=${placed.id}`}>{tr(lang,'Track Order','অর্ডার ট্র্যাক করুন')}</a>
    <a className="btn btn-wa" target="_blank" rel="noreferrer" href={wa(tr(lang,`Assalamu alaikum! I just placed COD order ${placed.id}.`,`আসসালামু আলাইকুম! আমি ক্যাশ অন ডেলিভারিতে অর্ডার করেছি: ${placed.id}।`))}><MessageCircle size={17}/> {tr(lang,'WhatsApp','হোয়াটসঅ্যাপ')}</a></div>
    <div><button className="btn btn-line" style={{marginTop:13}} onClick={()=>setPlaced(null)}>{tr(lang,'Continue Shopping','কেনাকাটা চালিয়ে যান')}</button></div>
  </div></div></>}

  {authOpen&&<><div className="overlay" onClick={()=>setAuthOpen(false)}/><div className="modal"><div className="modal-card" style={{maxWidth:440,padding:34}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><h3 style={{fontSize:26}}>{authMode==='signup'?tr(lang,'Create account','অ্যাকাউন্ট তৈরি করুন'):tr(lang,'Welcome back','আবার স্বাগতম')}</h3>
      <button className="iconbtn" onClick={()=>setAuthOpen(false)} aria-label={tr(lang,'Close','বন্ধ করুন')}><X size={18}/></button></div>
    <form onSubmit={submitAuth} style={{display:'grid',gap:14,marginTop:20}}>
      {authMode==='signup'&&<><div><label>{tr(lang,'Full name','পুরো নাম')}</label><input required value={authForm.name} onChange={e=>setAuthForm({...authForm,name:e.target.value})}/></div>
      <div><label>{tr(lang,'Mobile / WhatsApp (optional)','মোবাইল / হোয়াটসঅ্যাপ (ঐচ্ছিক)')}</label><input value={authForm.phone} onChange={e=>setAuthForm({...authForm,phone:e.target.value})} placeholder="01XXXXXXXXX"/></div></>}
      <div><label>{tr(lang,'Email','ইমেইল')}</label><input type="email" required value={authForm.email} onChange={e=>setAuthForm({...authForm,email:e.target.value})}/></div>
      <div><label>{tr(lang,'Password','পাসওয়ার্ড')}</label><input type="password" required minLength={6} value={authForm.password} onChange={e=>setAuthForm({...authForm,password:e.target.value})}/></div>
      {authErr&&<p style={{color:'#c0392b',fontWeight:700}}>{authErr}</p>}
      <button className="btn btn-black" disabled={authBusy}>{authBusy?tr(lang,'Please wait…','অপেক্ষা করুন…'):authMode==='signup'?tr(lang,'Create account','অ্যাকাউন্ট তৈরি করুন'):tr(lang,'Sign in','সাইন ইন')}</button>
      <button type="button" onClick={()=>{setAuthMode(authMode==='signup'?'signin':'signup');setAuthErr('')}} style={{border:'none',background:'transparent',fontWeight:800,cursor:'pointer',color:'var(--muted)'}}>
        {authMode==='signup'?tr(lang,'Already have an account? Sign in','অ্যাকাউন্ট আছে? সাইন ইন করুন'):tr(lang,'New here? Create account','নতুন? অ্যাকাউন্ট তৈরি করুন')}</button>
    </form></div></div></>}

  <a className="wa-float" href={wa(tr(lang,'Assalamu alaikum! I want to order a saree.','আসসালামু আলাইকুম! আমি একটি শাড়ি অর্ডার করতে চাই।'))} target="_blank" rel="noreferrer" aria-label={tr(lang,'Order on WhatsApp','হোয়াটসঅ্যাপে অর্ডার করুন')} title={tr(lang,'Order on WhatsApp','হোয়াটসঅ্যাপে অর্ডার করুন')}><MessageCircle size={24}/></a>
  <Iris/>
  </ShopCtx.Provider>);
}
