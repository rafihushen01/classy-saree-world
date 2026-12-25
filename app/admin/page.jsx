'use client';
import {useEffect,useMemo,useState} from 'react';
import {LayoutDashboard,ShoppingBag,Boxes,Users,LogOut,Search,Download,MessageCircle,TrendingUp,Clock,Star,FileText,Ticket,Truck,BarChart3,ShieldCheck,Settings,Printer,Trash2,PackageCheck,Menu,X,Pin,PinOff,ImagePlus,ArrowRight} from 'lucide-react';
import productsData from '../../data/products.json';
import {getProducts,getReviews,getContent,getSettings,getCoupons,getUsers,getLeads,getOrders,saveOrders,orderTotals,fmtTk,save,STATUSES,DEFAULT_REVIEWS,DEFAULT_CONTENT,DEFAULT_SETTINGS,DEFAULT_COUPONS,DEFAULT_USERS} from '../../lib/csw-store';
import {useLang,tr,statusName,colName} from '../../lib/lang';
import {getSession,saveSession,signOut} from '../../lib/auth';
import toast from 'react-hot-toast';

const ADMIN_EMAIL='admin@classysareeworld.com';
const ADMIN_PASS='Classy@2026';
const COLS=['Boutique Party','Katan Gadwal','Boutique Khaddi','Premium Imported','Budget Party','Wedding & Festive'];
const csv=(name,rows)=>{const esc=v=>`"${String(v??'').replace(/"/g,'""')}"`;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(esc).join(',')).join('\n')],{type:'text/csv'}));a.download=name;a.click()};
const Card=({children,style})=><div style={{background:'#fff',border:'1px solid var(--line)',borderRadius:20,padding:22,...style}}>{children}</div>;
const H=({children})=><h3 className="serif" style={{fontSize:22,marginBottom:16}}>{children}</h3>;

export default function Admin(){
  const lang=useLang();
  const [auth,setAuth]=useState(false);const [email,setEmail]=useState('');const [pass,setPass]=useState('');const [err,setErr]=useState('');
  const [tab,setTab]=useState('dashboard');const [orders,setOrders]=useState([]);const [leads,setLeads]=useState([]);
  const [stock,setStock]=useState(()=>Object.fromEntries(productsData.map(p=>[p.id,p.stock])));
  const [q,setQ]=useState('');const [sideOpen,setSideOpen]=useState(false);const [featQ,setFeatQ]=useState('');const [pins,setPins]=useState(['orders','products','content']);const [upMsg,setUpMsg]=useState('');const [statusF,setStatusF]=useState('All');const [selOrder,setSelOrder]=useState(null);
  const [prods,setProds]=useState(productsData);const [revs,setRevs]=useState(DEFAULT_REVIEWS);const [content,setContent]=useState(DEFAULT_CONTENT);
  const [settings,setSettings]=useState(DEFAULT_SETTINGS);const [coupons,setCoupons]=useState(DEFAULT_COUPONS);const [users,setUsers]=useState(DEFAULT_USERS);
  const [pf,setPf]=useState({id:null,name:'',sku:'',collection:'Budget Party',color:'',img:'/products/saree-50.jpg',video:'',stock:10,badge:'',price:'',active:true});const [pfFile,setPfFile]=useState(null);const [pfPreview,setPfPreview]=useState('');const [pfVidFile,setPfVidFile]=useState(null);const [pfVidPreview,setPfVidPreview]=useState('');const [bannerDraft,setBannerDraft]=useState(null);const [visitDraft,setVisitDraft]=useState(null);const [edDraft,setEdDraft]=useState(null);const [edFile,setEdFile]=useState(null);const [edPreview,setEdPreview]=useState('');const [visitFile,setVisitFile]=useState(null);const [visitPreview,setVisitPreview]=useState('');const [bannerFiles,setBannerFiles]=useState({});const [bannerPreviews,setBannerPreviews]=useState({});const [saving,setSaving]=useState(false);
  const [rf,setRf]=useState({id:null,name:'',area:'',text:'',real:false});
  const [cf,setCf]=useState({id:null,code:'',type:'percent',value:10,active:true,note:''});
  const [uf,setUf]=useState({id:null,name:'',email:'',role:'Order Manager',active:true});
  const notifySave=async(p)=>{try{await p;toast.success(tr(lang,'Saved successfully','সফলভাবে সংরক্ষিত হয়েছে'),{id:'admin-save'});return true}catch(e){toast.error(e.message||tr(lang,'Save failed','সংরক্ষণ ব্যর্থ'),{id:'admin-save'});return false}};
  const saveProds=v=>{setProds(v);return notifySave(save('csw-products',v))};
  const saveRevs=v=>{setRevs(v);return notifySave(save('csw-reviews',v))};
  const saveContent=v=>{setContent(v);return notifySave(save('csw-content',v))};
  const saveSettings=v=>{setSettings(v);return notifySave(save('csw-settings',v))};
  const saveCoupons=v=>{setCoupons(v);return notifySave(save('csw-coupons',v))};
  const saveUsers=v=>{setUsers(v);return notifySave(save('csw-users',v))};
  const saveAllOrders=v=>{setOrders(v);return notifySave(saveOrders(v))};
  useEffect(()=>{setAuth(getSession()?.role==='admin');
    try{setOrders(getOrders());setLeads(getLeads());setProds(getProducts());setRevs(getReviews());setContent(getContent());setSettings(getSettings());setCoupons(getCoupons());setUsers(getUsers());
      const s=JSON.parse(localStorage.getItem('csw-stock')||'null');if(s)setStock(s);const pn=JSON.parse(localStorage.getItem('csw-admin-pins')||'null');if(Array.isArray(pn))setPins(pn);const h=location.hash.replace('#','');if(h)setTab(h)}catch{}},[]);
  const login=async e=>{e.preventDefault();
    try{let r;for(let i=0;i<3;i++){try{r=await fetch('https://classy-saree-world-api.rafikhan.workers.dev/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password:pass})});break}catch(e){if(i===2)throw e;await new Promise(x=>setTimeout(x,700))}}
      const d=await r.json();if(r.ok&&d.token&&d.user?.role==='admin'){saveSession(d.token,d.user);setAuth(true);setErr('');return}
      setErr(tr(lang,'Wrong email or password.','ভুল ইমেইল বা পাসওয়ার্ড।'));return}catch{}
    if(email.trim().toLowerCase()===ADMIN_EMAIL&&pass===ADMIN_PASS){saveSession(null,{role:'admin',email:ADMIN_EMAIL,name:'Admin'});setAuth(true);setErr('')}
    else setErr(tr(lang,'Wrong email or password.','ভুল ইমেইল বা পাসওয়ার্ড।'))};
  const saveStock=(id,v)=>{const n={...stock,[id]:Math.max(0,Number(v)||0)};setStock(n);localStorage.setItem('csw-stock',JSON.stringify(n));saveProds(prods.map(p=>p.id===id?{...p,stock:Math.max(0,Number(v)||0)}:p))};
  const low=prods.filter(p=>(stock[p.id]??p.stock)<=5);
  const customers=useMemo(()=>{const m={};orders.forEach(o=>{const k=o.phone;if(!m[k])m[k]={name:o.name,phone:o.phone,address:o.address,orders:0,spend:0,last:o.at};m[k].orders++;const t=orderTotals(o);if(t.total)m[k].spend+=t.total;if(o.at>m[k].last)m[k].last=o.at});return Object.values(m).sort((a,b)=>b.orders-a.orders)},[orders]);
  const revenue=orders.reduce((a,o)=>a+(orderTotals(o).total||0),0);
  const byStatus=STATUSES.map(s=>[s,orders.filter(o=>o.status===s).length]).filter(([,n])=>n>0);
  const topCols=useMemo(()=>{const m={};orders.forEach(o=>o.items.forEach(i=>{const p=prods.find(x=>x.sku===i.sku);const c=p?p.collection:i.name;m[c]=(m[c]||0)+i.qty}));return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,6)},[orders,prods]);
  const orderRows=orders.filter(o=>(statusF==='All'||o.status===statusF)&&(o.id+o.name+o.phone+o.items.map(i=>i.sku).join()).toLowerCase().includes(q.toLowerCase()));
  const exportOrders=()=>csv('classy-orders.csv',[['Order','Date','Customer','Phone','Address','Area','Items','Source','Coupon','Delivery','Discount','Total','Status'],...orders.map(o=>[o.id,o.at,o.name,o.phone,o.address,o.area,o.items.map(i=>`${i.sku}x${i.qty}`).join(' '),o.source||'',o.coupon||'',o.deliveryCharge||0,o.discount||0,orderTotals(o).total??'Price on request',o.status])]);

  const go=k=>{setTab(k);setQ('');setFeatQ('');setSideOpen(false);try{history.replaceState(null,'','#'+k)}catch{};window.scrollTo({top:0})};
  const togglePin=k=>{const n=pins.includes(k)?pins.filter(x=>x!==k):[...pins,k];setPins(n);try{localStorage.setItem('csw-admin-pins',JSON.stringify(n))}catch{}};
  const uploadImage=async(file,folder)=>{if(!file)return null;setUpMsg(tr(lang,'Uploading…','আপলোড হচ্ছে…'));
    try{const fd=new FormData();fd.append('file',file);fd.append('folder',folder||'classy-saree-world');
      const t=localStorage.getItem('csw-token');
      const r=await fetch('/api/upload',{method:'POST',headers:t?{authorization:'Bearer '+t}:{},body:fd});
      const d=await r.json();if(r.ok&&d.url){setUpMsg('');toast.success(tr(lang,'Uploaded successfully','সফলভাবে আপলোড হয়েছে'));return d.url}
      throw new Error(d.error||tr(lang,'upload failed','আপলোড ব্যর্থ'))}catch(e){setUpMsg('');toast.error(tr(lang,'Upload failed: ','আপলোড ব্যর্থ: ')+e.message);return null}};
  if(!auth)return(<main style={{minHeight:'100dvh',background:'var(--black)',display:'grid',placeItems:'center',padding:20}}>
    <form onSubmit={login} style={{background:'#fff',borderRadius:26,padding:38,width:'min(420px,100%)',boxShadow:'0 30px 70px rgba(0,0,0,.5)'}}>
      <img src="/brand/logo.jpg" alt="Classy Saree World" style={{width:88,height:88,borderRadius:'50%',objectFit:'cover',margin:'0 auto',border:'3px solid var(--gold)'}}/>
      <h1 className="serif" style={{textAlign:'center',fontSize:28,margin:'18px 0 4px'}}>{tr(lang,'Seller Admin','সেলার অ্যাডমিন')}</h1>
      <p style={{textAlign:'center',color:'var(--muted)',marginBottom:24}}>{tr(lang,'Classy Saree World · enterprise control center','Classy Saree World · এন্টারপ্রাইজ কন্ট্রোল সেন্টার')}</p>
      <div style={{display:'grid',gap:15}}>
        <div><label>{tr(lang,'Admin email','অ্যাডমিন ইমেইল')}</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@classysareeworld.com"/></div>
        <div><label>{tr(lang,'Password','পাসওয়ার্ড')}</label><input type="password" required value={pass} onChange={e=>setPass(e.target.value)} placeholder="••••••••"/></div>
        {err&&<p style={{color:'#c0392b',fontWeight:700}}>{err}</p>}
        <button className="btn btn-gold" style={{justifyContent:'center'}}>{tr(lang,'Sign In to Dashboard','ড্যাশবোর্ডে সাইন ইন করুন')}</button>
        <a href="/" style={{textAlign:'center',color:'var(--muted)',fontWeight:700}}>← {tr(lang,'Back to store','স্টোরে ফিরুন')}</a>
      </div></form></main>);

  const TABS=[['dashboard',LayoutDashboard,'Dashboard','Overview, revenue, pending orders, low stock','ড্যাশবোর্ড','সারসংক্ষেপ, আয়, বাকি অর্ডার, কম স্টক'],['orders',ShoppingBag,'Orders','Confirm, pack, dispatch, invoice, WhatsApp','অর্ডার','নিশ্চিত, প্যাক, পাঠানো, ইনভয়েস, WhatsApp'],['customers',Users,'Customers','Customer list, spend, WhatsApp','গ্রাহক','গ্রাহক তালিকা, খরচ, WhatsApp'],['products',Boxes,'Products','Add, edit, delete saree, price, photo upload','পণ্য','শাড়ি যোগ, সম্পাদনা, মুছুন, দাম, ছবি আপলোড'],['inventory',PackageCheck,'Inventory','Stock count, low stock, sold out','ইনভেন্টরি','স্টক সংখ্যা, কম স্টক, স্টক শেষ'],['reviews',Star,'Reviews','Customer reviews: add, edit, delete','রিভিউ','গ্রাহক রিভিউ: যোগ, সম্পাদনা, মুছুন'],['content',FileText,'Site Content & Banners','Hero banner, Visit Us showroom image, stats, announcement','সাইট কন্টেন্ট ও ব্যানার','হিরো ব্যানার ছবি আপলোড, পরিসংখ্যান, ঘোষণা'],['wholesale',Users,'Wholesale','Wholesale leads, shop quantity','পাইকারি','পাইকারি লিড, দোকানের পরিমাণ'],['coupons',Ticket,'Coupons / Offers','Discount code, free delivery offer','কুপন / অফার','ছাড়ের কোড, ফ্রি ডেলিভারি অফার'],['delivery',Truck,'Delivery','Inside/outside Dhaka charge, COD','ডেলিভারি','ঢাকার ভিতরে/বাইরে চার্জ, COD'],['reports',BarChart3,'Reports','CSV export, print report','রিপোর্ট','CSV এক্সপোর্ট, রিপোর্ট প্রিন্ট'],['users',ShieldCheck,'Users & Roles','Team member, admin access','ব্যবহারকারী ও ভূমিকা','টিম সদস্য, অ্যাডমিন অ্যাক্সেস'],['settings',Settings,'Settings','Store name, WhatsApp, address','সেটিংস','স্টোরের নাম, WhatsApp, ঠিকানা']];
  const featResults=featQ.trim()?TABS.filter(([k,,l,d,lb,db])=>(l+' '+d+' '+lb+' '+db+' '+k).toLowerCase().includes(featQ.toLowerCase())):[];
  const navItem=([k,Icon,l,,lb])=>(<div key={k} style={{display:'flex',alignItems:'center',gap:2}}>
    <button onClick={()=>go(k)} style={{flex:1,display:'flex',gap:11,alignItems:'center',padding:'11px 14px',borderRadius:12,border:'none',fontWeight:800,textAlign:'left',fontSize:14,background:tab===k?'var(--gold)':'transparent',color:tab===k?'#000':'#fff',cursor:'pointer'}}><Icon size={17}/>{tr(lang,l,lb)}{k==='orders'&&orders.some(o=>o.status.startsWith('Pending'))&&<span style={{marginLeft:'auto',background:'#c0392b',color:'#fff',borderRadius:99,padding:'1px 9px',fontSize:12}}>{orders.filter(o=>o.status.startsWith('Pending')).length}</span>}</button>
    <button title={pins.includes(k)?tr(lang,'Unpin','আনপিন করুন'):tr(lang,'Pin to top','উপরে পিন করুন')} onClick={()=>togglePin(k)} style={{flex:'none',width:34,height:38,display:'grid',placeItems:'center',border:'none',borderRadius:10,background:'transparent',color:pins.includes(k)?'var(--gold)':'rgba(255,255,255,.45)',cursor:'pointer'}}>{pins.includes(k)?<Pin size={15}/>:<PinOff size={15}/>}</button></div>);
  const title=(t=>t?tr(lang,t[2],t[4]):tab)(TABS.find(t=>t[0]===tab));
  return(<main style={{display:'grid',gridTemplateColumns:'264px 1fr',minHeight:'100dvh'}} className="admin-grid">
    <style>{`.admin-topbar{display:none}@media(max-width:860px){.admin-grid{grid-template-columns:1fr!important}.admin-side{position:fixed!important;inset:0 auto 0 0;width:min(300px,86vw);z-index:90;transform:translateX(-105%);transition:transform .28s ease;box-shadow:20px 0 60px rgba(0,0,0,.45)}.admin-side.open{transform:none}.admin-topbar{display:flex!important}.admin-scrim{display:block!important}} @media print{.admin-side,.admin-topbar{display:none!important}.admin-grid{grid-template-columns:1fr!important}}`}</style>
    {sideOpen&&<div className="admin-scrim" onClick={()=>setSideOpen(false)} style={{display:'none',position:'fixed',inset:0,background:'rgba(0,0,0,.55)',zIndex:89}}/>}
    <aside className={'admin-side'+(sideOpen?' open':'')} style={{background:'var(--black)',color:'#fff',padding:20,display:'flex',flexDirection:'column',gap:5,position:'sticky',top:0,height:'100dvh',overflowY:'auto'}}>
      <div style={{display:'flex',alignItems:'center',gap:11,marginBottom:16,flex:'none'}}>
        <img src="/brand/logo.jpg" alt="" style={{width:46,height:46,borderRadius:'50%',objectFit:'cover',border:'2px solid var(--gold)'}}/>
        <div><b className="serif">Classy Admin</b><div style={{fontSize:12,opacity:.7}}>{tr(lang,'Enterprise · Saree World','এন্টারপ্রাইজ · Saree World')}</div></div></div>
      <button aria-label={tr(lang,'Close menu','মেনু বন্ধ করুন')} onClick={()=>setSideOpen(false)} style={{alignSelf:'flex-end',background:'transparent',border:'none',color:'#fff',cursor:'pointer',padding:6}}><X size={20}/></button>
      <div style={{position:'relative',marginBottom:10}}><Search size={16} style={{position:'absolute',left:13,top:14,color:'#8a7a55'}}/>
      <input value={featQ} onChange={e=>setFeatQ(e.target.value)} placeholder={tr(lang,'Search any feature… e.g. banner, price','যেকোনো ফিচার খুঁজুন… যেমন ব্যানার, দাম')} style={{paddingLeft:38,background:'#1c1710',border:'1px solid #3a2f16',color:'#fff'}}/></div>
      {featQ.trim()?<>{featResults.length?featResults.map(navItem):<p style={{padding:'8px 14px',opacity:.7,fontSize:13.5}}>{tr(lang,'No feature found. Try: orders, banner, price, stock…','কোনো ফিচার পাওয়া যায়নি। চেষ্টা করুন: অর্ডার, ব্যানার, দাম, স্টক…')}</p>}</>
      :<>{pins.length>0&&<><div style={{padding:'4px 14px',fontSize:11,fontWeight:900,letterSpacing:1.5,color:'var(--gold)'}}>📌 {tr(lang,'PINNED','পিন করা')}</div>{TABS.filter(t=>pins.includes(t[0])).map(navItem)}</>}
      <div style={{padding:'10px 14px 4px',fontSize:11,fontWeight:900,letterSpacing:1.5,opacity:.55}}>{tr(lang,'ALL FEATURES','সব ফিচার')}</div>{TABS.map(navItem)}</>}
      <a href="/" style={{padding:'11px 14px',fontWeight:700,opacity:.85}}>← {tr(lang,'View store','স্টোর দেখুন')}</a>
      <a href="/track" style={{padding:'11px 14px',fontWeight:700,opacity:.85}}>{tr(lang,'Order tracking page','অর্ডার ট্র্যাকিং পেজ')}</a>
      <button onClick={()=>{signOut();setAuth(false)}} style={{marginTop:'auto',display:'flex',gap:11,padding:'11px 14px',borderRadius:12,border:'1px solid #3a2f16',background:'transparent',color:'#fff',fontWeight:800}}><LogOut size={17}/> {tr(lang,'Sign out','সাইন আউট')}</button>
    </aside>
    <section style={{padding:'28px clamp(14px,3vw,38px)',overflowX:'hidden',minWidth:0}}>
      <div className="admin-topbar" style={{alignItems:'center',gap:12,marginBottom:16,position:'sticky',top:0,zIndex:50,background:'var(--ivory,#faf6ee)',padding:'10px 0'}}>
        <button aria-label={tr(lang,'Open menu','মেনু খুলুন')} onClick={()=>setSideOpen(true)} style={{flex:'none',width:46,height:46,display:'grid',placeItems:'center',borderRadius:13,border:'1px solid var(--line)',background:'#fff',cursor:'pointer'}}><Menu size={22}/></button>
        <img src="/brand/logo.jpg" alt="" style={{width:40,height:40,borderRadius:'50%',objectFit:'cover'}}/>
        <b className="serif" style={{fontSize:19}}>Classy Admin</b>
        </div>
      <h1 className="serif" style={{fontSize:34,textTransform:'capitalize'}}>{title}</h1>
      <p style={{color:'var(--muted)',margin:'6px 0 24px'}}>{tr(lang,'Live website and Iris orders appear here instantly. Use the menu, search or pin for any feature.','লাইভ ওয়েবসাইট ও Iris অর্ডার এখানে সঙ্গে সঙ্গে দেখা যায়। যেকোনো ফিচারের জন্য মেনু, সার্চ বা পিন ব্যবহার করুন।')}</p>

      {upMsg&&<p style={{fontWeight:800,color:upMsg.startsWith('✓')?'#157347':'#8a6d1f',margin:'-12px 0 18px'}}>{upMsg}</p>}
      {tab==='dashboard'&&<>
        <h3 className="serif" style={{fontSize:21,marginBottom:12}}>{tr(lang,'Important features — tap to open','গুরুত্বপূর্ণ ফিচার — খুলতে ট্যাপ করুন')}</h3>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:12,marginBottom:22}}>
          {TABS.filter(t=>t[0]!=='dashboard').map(([k,Icon,l,d,lb,db])=>(
          <button key={k} onClick={()=>go(k)} style={{textAlign:'left',background:'#fff',border:'1px solid var(--line)',borderRadius:18,padding:16,cursor:'pointer',position:'relative'}}>
            <Icon size={24} color="var(--gold)"/><div style={{fontWeight:900,margin:'10px 0 3px',fontSize:15}}>{tr(lang,l,lb)}</div>
            <div style={{color:'var(--muted)',fontSize:12.5,lineHeight:1.5}}>{tr(lang,d,db)}</div>
            <span style={{display:'inline-flex',alignItems:'center',gap:4,marginTop:10,fontWeight:900,fontSize:12.5,color:'var(--gold)'}}>{tr(lang,'Open','খুলুন')} <ArrowRight size={14}/></span>
            {pins.includes(k)&&<Pin size={14} color="var(--gold)" style={{position:'absolute',top:13,right:13}}/>}
          </button>))}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:14,marginBottom:20}}>
          {[[ShoppingBag,orders.length,tr(lang,'Total orders','মোট অর্ডার')],[Clock,orders.filter(o=>o.status.startsWith('Pending')).length,tr(lang,'Pending confirmation','নিশ্চিতকরণ বাকি')],[TrendingUp,fmtTk(revenue||null),tr(lang,'Known revenue (priced)','জানা আয় (দাম নির্ধারিত)')],[Users,customers.length,tr(lang,'Customers','গ্রাহক')],[Boxes,prods.filter(p=>p.active!==false).length+' / '+prods.length,tr(lang,'Active products','সক্রিয় পণ্য')],[PackageCheck,low.length,tr(lang,'Low-stock alerts','কম স্টকের সতর্কতা')],[Users,leads.length,tr(lang,'Wholesale leads','পাইকারি লিড')],[Star,revs.length,tr(lang,'Reviews','রিভিউ')]].map(([Icon,n,l])=>(
            <div key={l} className="stat"><Icon color="var(--gold)" size={23}/><div className="serif" style={{fontSize:30,fontWeight:800,margin:'9px 0 2px'}}>{n}</div><div style={{color:'var(--muted)',fontWeight:700,fontSize:13}}>{l}</div></div>))}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(290px,1fr))',gap:16}}>
          <Card><H>{tr(lang,'Orders by status','অবস্থা অনুযায়ী অর্ডার')}</H>{byStatus.map(([s,n])=><div key={s} style={{marginBottom:13}}><div style={{display:'flex',justifyContent:'space-between',fontSize:13.5,fontWeight:700,marginBottom:5}}><span>{statusName(lang,s)}</span><b>{n}</b></div><div style={{height:9,background:'var(--cream)',borderRadius:99}}><div style={{height:'100%',width:(orders.length?n/orders.length*100:0)+'%',background:'linear-gradient(90deg,var(--gold),var(--gold2))',borderRadius:99}}/></div></div>)}
            <H>{tr(lang,'Top collections (ordered)','শীর্ষ কালেকশন (অর্ডার অনুযায়ী)')}</H>{topCols.map(([c,n])=><div key={c} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid var(--line)',fontSize:14}}><span>{colName(lang,c)}</span><b>{n} {tr(lang,'pcs','টি')}</b></div>)}</Card>
          <Card><H>{tr(lang,'Recent orders','সাম্প্রতিক অর্ডার')}</H>{orders.slice(0,6).map(o=><div key={o.id} style={{display:'flex',gap:10,justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid var(--line)',fontSize:14}}><span><b>{o.id}</b><div style={{color:'var(--muted)',fontSize:12.5}}>{o.name} · {o.source||'Website'}</div></span><span style={{fontWeight:800,fontSize:12.5,textAlign:'right'}}>{statusName(lang,o.status)}</span></div>)}
            <button className="btn btn-dark" style={{marginTop:16}} onClick={()=>go('orders')}>{tr(lang,'Manage orders','অর্ডার পরিচালনা করুন')}</button></Card>
          <Card><H>⚠ {tr(lang,'Low stock — reorder soon','কম স্টক — শীঘ্রই আবার অর্ডার করুন')}</H>{low.slice(0,7).map(p=><div key={p.id} style={{display:'flex',gap:12,alignItems:'center',padding:'8px 0',borderBottom:'1px solid var(--line)'}}><img src={p.img} alt="" style={{width:42,height:52,objectFit:'cover',objectPosition:'center 18%',borderRadius:8}}/><span style={{flex:1,fontSize:14}}><b>{p.name}</b> <span style={{color:'var(--muted)'}}>({p.sku})</span></span><b style={{color:'#c0392b'}}>{stock[p.id]??p.stock} {tr(lang,'pcs','টি')}</b></div>)}</Card>
        </div></>}

      {tab==='orders'&&<Card style={{padding:0,overflow:'hidden'}}>
        <div style={{padding:18,display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder={tr(lang,'Search order / name / phone / SKU…','অর্ডার / নাম / ফোন / SKU খুঁজুন…')} style={{flex:'1 1 220px',borderRadius:999}}/>
          <select value={statusF} onChange={e=>setStatusF(e.target.value)} style={{width:'auto'}}><option value="All">{tr(lang,'All','সব')}</option>{STATUSES.map(s=><option key={s} value={s}>{statusName(lang,s)}</option>)}</select>
          <button className="btn btn-dark" style={{padding:'11px 18px'}} onClick={exportOrders}><Download size={16}/> CSV</button></div>
        <div style={{overflowX:'auto'}}><table><thead><tr><th>{tr(lang,'Order','অর্ডার')}</th><th>{tr(lang,'Customer','গ্রাহক')}</th><th>{tr(lang,'Items','পণ্য')}</th><th>{tr(lang,'Total','মোট')}</th><th>{tr(lang,'Status','অবস্থা')}</th><th>{tr(lang,'Actions','কার্যক্রম')}</th></tr></thead>
        <tbody>{orderRows.map(o=>{const t=orderTotals(o);return(<tr key={o.id}>
          <td><b>{o.id}</b><div style={{color:'var(--muted)',fontSize:12.5}}>{new Date(o.at).toLocaleDateString()} · {o.source||'Website'}</div></td>
          <td>{o.name}<div style={{color:'var(--muted)',fontSize:12.5}}>{o.phone} · {o.area}</div></td>
          <td>{o.items.map(i=><div key={i.sku}>{i.sku} ×{i.qty}</div>)}</td>
          <td><b>{t.total!=null?fmtTk(t.total):tr(lang,'On WhatsApp','WhatsApp-এ')}</b></td>
          <td><select value={o.status} onChange={e=>saveAllOrders(orders.map(x=>x.id===o.id?{...x,status:e.target.value}:x))} style={{width:'auto',padding:'8px 10px',fontWeight:700}}>{STATUSES.map(s=><option key={s} value={s}>{statusName(lang,s)}</option>)}</select></td>
          <td><div style={{display:'flex',gap:7,flexWrap:'wrap'}}>
            <button className="btn btn-line" style={{padding:'8px 12px',fontSize:12.5}} onClick={()=>setSelOrder(selOrder===o.id?null:o.id)}>{tr(lang,'Detail','বিস্তারিত')}</button>
            <a className="btn btn-line" style={{padding:'8px 12px',fontSize:12.5}} href={`/invoice/${o.id}`} target="_blank" rel="noreferrer"><Printer size={14}/> {tr(lang,'Invoice','ইনভয়েস')}</a>
            <a className="btn btn-wa" style={{padding:'8px 12px',fontSize:12.5}} target="_blank" rel="noreferrer" href={`https://wa.me/880${String(o.phone).replace(/\D/g,'').replace(/^880/,'').replace(/^0/,'')}?text=${encodeURIComponent(tr(lang,'Assalamu alaikum! Update on your order '+o.id+': '+o.status,'আসসালামু আলাইকুম! আপনার অর্ডার '+o.id+'-এর আপডেট: '+statusName(lang,o.status)))}`}><MessageCircle size={14}/></a>
            <button className="btn" style={{padding:'8px 12px',fontSize:12.5,background:'#c0392b',color:'#fff'}} onClick={()=>{if(confirm(tr(lang,'Delete ','মুছবেন? ')+o.id+'?'))saveAllOrders(orders.filter(x=>x.id!==o.id))}}><Trash2 size={14}/></button>
          </div>{selOrder===o.id&&<div style={{marginTop:12,background:'var(--ivory)',padding:14,fontSize:13.5,lineHeight:1.8,minWidth:260}}>
            {o.items.map(i=><div key={i.sku}>{i.name} ({i.sku} · {i.color}) ×{i.qty} — {fmtTk(i.price)}</div>)}
            <div>{tr(lang,'Address:','ঠিকানা:')} {o.address}</div><div>{tr(lang,'Delivery:','ডেলিভারি:')} {fmtTk(t.delivery)}{t.discount?` · ${tr(lang,'Discount','ছাড়')} −${fmtTk(t.discount)}`:''}{o.coupon?` · ${tr(lang,'Coupon','কুপন')} ${o.coupon}`:''}</div>
            <a href={`/track?q=${o.id}`} target="_blank" rel="noreferrer" style={{fontWeight:800,color:'var(--gold)'}}>{tr(lang,'Customer tracking link','গ্রাহক ট্র্যাকিং লিংক')} →</a></div>}</td></tr>)})}</tbody></table></div>
        {orderRows.length===0&&<p style={{padding:22,color:'var(--muted)'}}>{tr(lang,'No orders match.','কোনো অর্ডার মেলেনি।')}</p>}
      </Card>}

      {tab==='customers'&&<Card style={{padding:0,overflow:'hidden'}}>
        <div style={{padding:18,display:'flex',gap:10,flexWrap:'wrap'}}><input value={q} onChange={e=>setQ(e.target.value)} placeholder={tr(lang,'Search customer / phone…','গ্রাহক / ফোন খুঁজুন…')} style={{flex:'1 1 220px',borderRadius:999}}/>
        <button className="btn btn-dark" style={{padding:'11px 18px'}} onClick={()=>csv('classy-customers.csv',[['Name','Phone','Address','Orders','Known spend','Last order'],...customers.map(c=>[c.name,c.phone,c.address,c.orders,c.spend,c.last])])}><Download size={16}/> CSV</button></div>
        <div style={{overflowX:'auto'}}><table><thead><tr><th>{tr(lang,'Customer','গ্রাহক')}</th><th>{tr(lang,'Orders','অর্ডার')}</th><th>{tr(lang,'Known spend','জানা খরচ')}</th><th>{tr(lang,'Last order','শেষ অর্ডার')}</th><th>{tr(lang,'Contact','যোগাযোগ')}</th></tr></thead>
        <tbody>{customers.filter(c=>(c.name+c.phone).toLowerCase().includes(q.toLowerCase())).map(c=><tr key={c.phone}>
          <td><b>{c.name}</b><div style={{color:'var(--muted)',fontSize:12.5}}>{c.phone}<br/>{c.address}</div></td><td><b>{c.orders}</b></td>
          <td>{c.spend?fmtTk(c.spend):'—'}</td><td>{new Date(c.last).toLocaleDateString()}</td>
          <td><a className="btn btn-wa" style={{padding:'8px 13px',fontSize:12.5}} target="_blank" rel="noreferrer" href={`https://wa.me/880${c.phone.replace(/\D/g,'').replace(/^0/,'')}?text=${encodeURIComponent(tr(lang,'Assalamu alaikum! This is Classy Saree World.','আসসালামু আলাইকুম! Classy Saree World থেকে বলছি।'))}`}><MessageCircle size={14}/> WhatsApp</a></td></tr>)}</tbody></table></div>
      </Card>}

      {tab==='products'&&<Card>
        <H>{pf.id?tr(lang,'Edit product','পণ্য সম্পাদনা করুন'):tr(lang,'Add new product','নতুন পণ্য যোগ করুন')}</H>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:12,marginBottom:14}}>
          <input placeholder={tr(lang,'Name','নাম')} value={pf.name} onChange={e=>setPf({...pf,name:e.target.value})}/>
          <input placeholder={tr(lang,'SKU e.g. CSW-061','SKU যেমন CSW-061')} value={pf.sku} onChange={e=>setPf({...pf,sku:e.target.value})}/>
          <select value={pf.collection} onChange={e=>setPf({...pf,collection:e.target.value})}>{COLS.map(c=><option key={c} value={c}>{colName(lang,c)}</option>)}</select>
          <input placeholder={tr(lang,'Colour','রং')} value={pf.color} onChange={e=>setPf({...pf,color:e.target.value})}/>
          <div style={{display:'grid',gap:8}}><input placeholder={tr(lang,'Image URL','ছবির URL')} value={pfPreview?'':pf.img} onChange={e=>{setPfFile(null);setPfPreview('');setPf({...pf,img:e.target.value})}}/>
          <label className="btn btn-line" style={{padding:'10px 14px',fontSize:13,cursor:'pointer',justifyContent:'center'}}><ImagePlus size={16}/> {tr(lang,'Choose photo','ছবি বেছে নিন')}<input type="file" accept="image/*" style={{display:'none'}} onChange={e=>{const f=e.target.files?.[0];if(f){setPfFile(f);setPfPreview(URL.createObjectURL(f))}e.target.value=''}}/></label>
          <input placeholder={tr(lang,'Video URL (optional)','ভিডিও URL (ঐচ্ছিক)')} value={pfVidPreview?'':(pf.video||'')} onChange={e=>{setPfVidFile(null);setPfVidPreview('');setPf({...pf,video:e.target.value})}}/>
          <label className="btn btn-line" style={{padding:'10px 14px',fontSize:13,cursor:'pointer',justifyContent:'center'}}><ImagePlus size={16}/> {tr(lang,'Choose video','ভিডিও বেছে নিন')}<input type="file" accept="video/*" style={{display:'none'}} onChange={e=>{const f=e.target.files?.[0];if(f){setPfVidFile(f);setPfVidPreview(URL.createObjectURL(f))}e.target.value=''}}/></label>
          {(pfVidPreview||pf.video)&&<video src={pfVidPreview||pf.video} controls playsInline style={{width:120,height:92,objectFit:'cover',borderRadius:10,background:'#000'}}/>}
          {(pfPreview||pf.img)&&(pfFile?.type?.startsWith('video')?<video src={pfPreview} controls style={{width:120,height:92,objectFit:'cover',borderRadius:10}}/>:<img src={pfPreview||pf.img} alt="" style={{width:74,height:92,objectFit:'cover',objectPosition:'center 18%',borderRadius:10}}/>)}</div>
          <input type="number" placeholder={tr(lang,'Stock','স্টক')} value={pf.stock} onChange={e=>setPf({...pf,stock:Number(e.target.value)})}/>
          <input type="number" min="0" placeholder={tr(lang,'Price ৳ (blank = Price on request)','দাম ৳ (খালি = দাম জানতে যোগাযোগ করুন)')} value={pf.price||''} onChange={e=>setPf({...pf,price:e.target.value?Number(e.target.value):''})}/>
          <input placeholder={tr(lang,'Badge (optional)','ব্যাজ (ঐচ্ছিক)')} value={pf.badge} onChange={e=>setPf({...pf,badge:e.target.value})}/>
        </div>
        <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:20}}>
          <button className="btn btn-gold" disabled={saving} onClick={async()=>{if(!pf.name||saving)return;setSaving(true);let img=pf.img,video=pf.video||'';
            if(pfFile){const u=await uploadImage(pfFile,'classy-saree-world/products');if(!u){setSaving(false);return}img=u}
            if(pfVidFile){const u=await uploadImage(pfVidFile,'classy-saree-world/products');if(!u){setSaving(false);return}video=u}
            const nid=pf.id||Math.max(0,...prods.map(x=>x.id))+1;const item={...pf,img,video,id:nid,sku:pf.sku||'CSW-'+String(nid).padStart(3,'0')};
            if(await saveProds(pf.id?prods.map(x=>x.id===pf.id?item:x):[item,...prods])){
            setPf({id:null,name:'',sku:'',collection:'Budget Party',color:'',img:'/products/saree-50.jpg',video:'',stock:10,badge:'',price:'',active:true});setPfFile(null);setPfPreview('');setPfVidFile(null);setPfVidPreview('')}setSaving(false)}}>{saving?tr(lang,'Saving…','সংরক্ষণ হচ্ছে…'):pf.id?tr(lang,'Update product','পণ্য হালনাগাদ করুন'):tr(lang,'Create product','পণ্য তৈরি করুন')}</button>
          {pf.id&&<button className="btn btn-line" onClick={()=>{setPf({id:null,name:'',sku:'',collection:'Budget Party',color:'',img:'/products/saree-50.jpg',video:'',stock:10,badge:'',price:'',active:true});setPfFile(null);setPfPreview('');setPfVidFile(null);setPfVidPreview('')}}>Cancel</button>}
          <button className="btn btn-line" onClick={()=>saveProds(productsData)}>Reset 60 seed</button>
          <button className="btn btn-line" onClick={()=>csv('classy-products.csv',[['SKU','Name','Collection','Colour','Stock','Price','Active'],...prods.map(p=>[p.sku,p.name,p.collection,p.color,p.stock,p.price||'Price on request',p.active!==false])])}><Download size={15}/> CSV</button>
        </div>
        <input placeholder={tr(lang,'Search products…','পণ্য খুঁজুন…')} value={q} onChange={e=>setQ(e.target.value)} style={{maxWidth:380,borderRadius:999,marginBottom:14}}/>
        <div style={{overflowX:'auto'}}><table><thead><tr><th>{tr(lang,'Saree','শাড়ি')}</th><th>{tr(lang,'Collection','কালেকশন')}</th><th>{tr(lang,'Price','দাম')}</th><th>{tr(lang,'Stock','স্টক')}</th><th>{tr(lang,'Actions','কার্যক্রম')}</th></tr></thead>
        <tbody>{prods.filter(x=>(x.name+x.sku+x.collection).toLowerCase().includes(q.toLowerCase())).map(x=><tr key={x.id}>
          <td><div style={{display:'flex',gap:12,alignItems:'center'}}><img src={x.img} alt="" style={{width:46,height:57,objectFit:'cover',objectPosition:'center 18%',borderRadius:9}}/><span><b>{x.name}</b><div style={{color:'var(--muted)',fontSize:12.5}}>{x.sku} · {x.color}</div></span></div></td>
          <td>{colName(lang,x.collection)}</td><td>{fmtTk(x.price||null)}</td><td>{stock[x.id]??x.stock}</td>
          <td><div style={{display:'flex',gap:7,flexWrap:'wrap'}}><button className="btn btn-line" style={{padding:'8px 12px',fontSize:12.5,opacity:x.active===false?.55:1}} onClick={()=>saveProds(prods.map(y=>y.id===x.id?{...y,active:y.active===false?true:false}:y))}>{x.active===false?tr(lang,'Inactive ✕','নিষ্ক্রিয় ✕'):tr(lang,'Active ✓','সক্রিয় ✓')}</button>
          <button className="btn btn-line" style={{padding:'8px 12px',fontSize:12.5}} onClick={()=>{setPf({video:'',...x});setPfFile(null);setPfPreview('');setPfVidFile(null);setPfVidPreview('')}}>{tr(lang,'Edit','সম্পাদনা')}</button>
          <button className="btn" style={{padding:'8px 12px',fontSize:12.5,background:'#c0392b',color:'#fff'}} onClick={()=>{if(confirm('Delete '+x.sku+'?'))saveProds(prods.filter(y=>y.id!==x.id))}}>{tr(lang,'Delete','মুছুন')}</button></div></td></tr>)}</tbody></table></div>
      </Card>}

      {tab==='inventory'&&<Card style={{padding:0,overflow:'hidden'}}>
        <div style={{padding:18,display:'flex',gap:10,flexWrap:'wrap'}}><input value={q} onChange={e=>setQ(e.target.value)} placeholder={tr(lang,'Search SKU / collection…','SKU / কালেকশন খুঁজুন…')} style={{flex:'1 1 220px',borderRadius:999}}/>
        <button className="btn btn-dark" style={{padding:'11px 18px'}} onClick={()=>csv('classy-inventory.csv',[['SKU','Name','Collection','Stock','State'],...prods.map(p=>[p.sku,p.name,p.collection,stock[p.id]??p.stock,(stock[p.id]??p.stock)===0?'Sold out':(stock[p.id]??p.stock)<=5?'Low':'In stock'])])}><Download size={16}/> CSV</button></div>
        <div style={{overflowX:'auto'}}><table><thead><tr><th>{tr(lang,'Saree','শাড়ি')}</th><th>{tr(lang,'Collection','কালেকশন')}</th><th>{tr(lang,'Stock (pcs)','স্টক (টি)')}</th><th>{tr(lang,'State','অবস্থা')}</th></tr></thead>
        <tbody>{prods.filter(p=>(p.name+p.sku+p.collection).toLowerCase().includes(q.toLowerCase())).map(p=>{const st=stock[p.id]??p.stock;return(<tr key={p.id}>
          <td><div style={{display:'flex',gap:12,alignItems:'center'}}><img src={p.img} alt="" style={{width:46,height:57,objectFit:'cover',objectPosition:'center 18%',borderRadius:9}}/><span><b>{p.name}</b><div style={{color:'var(--muted)',fontSize:12.5}}>{p.sku}{p.active===false?' · INACTIVE':''}</div></span></div></td>
          <td>{colName(lang,p.collection)}</td><td><input type="number" min="0" value={st} onChange={e=>saveStock(p.id,e.target.value)} style={{width:96,padding:'9px 12px'}}/></td>
          <td>{st===0?<b style={{color:'#c0392b'}}>Sold out</b>:st<=5?<b style={{color:'#d97706'}}>Low stock</b>:<b style={{color:'#157347'}}>In stock</b>}</td></tr>)})}</tbody></table></div>
      </Card>}

      {tab==='reviews'&&<Card>
        <H>{rf.id?tr(lang,'Edit review','রিভিউ সম্পাদনা করুন'):tr(lang,'Add review','রিভিউ যোগ করুন')}</H>
        <div style={{display:'grid',gap:12,marginBottom:14}}>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:12}}>
            <input placeholder={tr(lang,'Customer name','গ্রাহকের নাম')} value={rf.name} onChange={e=>setRf({...rf,name:e.target.value})}/>
            <input placeholder={tr(lang,'Area / district','এলাকা / জেলা')} value={rf.area} onChange={e=>setRf({...rf,area:e.target.value})}/>
            <label style={{display:'flex',gap:8,alignItems:'center',fontWeight:700}}><input type="checkbox" style={{width:'auto'}} checked={!!rf.real} onChange={e=>setRf({...rf,real:e.target.checked})}/> Featured real review</label></div>
          <textarea placeholder={tr(lang,'Review text','রিভিউ লেখা')} rows={3} value={rf.text} onChange={e=>setRf({...rf,text:e.target.value})} style={{width:'100%',padding:14,border:'1px solid var(--line)',borderRadius:14,fontFamily:'inherit'}}/></div>
        <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:18}}>
          <button className="btn btn-gold" onClick={()=>{if(!rf.text)return;const item={...rf,id:rf.id||'r'+Date.now()};saveRevs(rf.id?revs.map(x=>x.id===rf.id?item:x):[item,...revs]);setRf({id:null,name:'',area:'',text:'',real:false})}}>{rf.id?'Update':'Create'} review</button>
          <button className="btn btn-line" onClick={()=>saveRevs(DEFAULT_REVIEWS)}>Reset</button></div>
        {revs.map(r=><div key={r.id} style={{display:'flex',gap:14,justifyContent:'space-between',padding:'14px 0',borderBottom:'1px solid var(--line)'}}>
          <span><b>{r.name}</b> <span style={{color:'var(--muted)'}}>· {r.area}{r.real?' · FEATURED':''}</span><div style={{marginTop:5,lineHeight:1.6}}>{r.text}</div></span>
          <span style={{display:'flex',gap:7,height:'fit-content'}}><button className="btn btn-line" style={{padding:'8px 12px',fontSize:12.5}} onClick={()=>setRf(r)}>{tr(lang,'Edit','সম্পাদনা')}</button>
          <button className="btn" style={{padding:'8px 12px',fontSize:12.5,background:'#c0392b',color:'#fff'}} onClick={()=>{if(confirm('Delete review?'))saveRevs(revs.filter(y=>y.id!==r.id))}}>{tr(lang,'Delete','মুছুন')}</button></span></div>)}
      </Card>}

      {tab==='content'&&<Card>
        <div style={{display:'grid',gap:14}}><H>{tr(lang,'Site content — A-Z customize','সাইট কন্টেন্ট — সবকিছু কাস্টমাইজ করুন')}</H>
        <label>Hero eyebrow<input value={content.heroEyebrow} onChange={e=>saveContent({...content,heroEyebrow:e.target.value})}/></label>
        <label>Hero title<input value={content.heroTitle} onChange={e=>saveContent({...content,heroTitle:e.target.value})}/></label>
        <label>Hero text<textarea rows={3} value={content.heroText} onChange={e=>saveContent({...content,heroText:e.target.value})} style={{width:'100%',padding:14,border:'1px solid var(--line)',borderRadius:14,fontFamily:'inherit'}}/></label>
        <label>Announcement<input value={content.announcement} onChange={e=>saveContent({...content,announcement:e.target.value})}/></label>
        <h4 className="serif" style={{fontSize:19,marginTop:10}}>{tr(lang,'Hero banners — image / text / order / active','হিরো ব্যানার — ছবি / লেখা / ক্রম / সক্রিয়')}</h4>
        {[...(bannerDraft||content.banners||[])].sort((a,b)=>(a.order||0)-(b.order||0)).map(b=>{const upd=patch=>setBannerDraft((bannerDraft||content.banners||[]).map(x=>x.id===b.id?{...x,...patch}:x));return(
        <div key={b.id} style={{display:'grid',gridTemplateColumns:'110px 1fr',gap:14,border:'1px solid var(--line)',padding:14,opacity:b.active===false?.55:1}}>
          {bannerFiles[b.id]?.type?.startsWith('video')?<video src={bannerPreviews[b.id]} controls style={{width:110,height:140,objectFit:'cover',background:'var(--cream)'}}/>:<img src={bannerPreviews[b.id]||b.img} alt="" style={{width:110,height:140,objectFit:'cover',objectPosition:'center 18%',background:'var(--cream)'}}/>}
          <div style={{display:'grid',gap:10}}>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:10}}>
              <label>Banner title<input value={b.title||''} onChange={e=>upd({title:e.target.value})}/></label>
              <label>Subtitle<input value={b.subtitle||''} onChange={e=>upd({subtitle:e.target.value})}/></label>
              <label>Link<input value={b.link||'#shop'} onChange={e=>upd({link:e.target.value})} placeholder="#shop / #wholesale / URL"/></label>
              <label>Order<input type="number" value={b.order||1} onChange={e=>upd({order:Number(e.target.value)})}/></label>
            </div>
            <label>Image path / URL<input value={bannerPreviews[b.id]?'':(String(b.img||'').startsWith('data:')?'':(b.img||''))} placeholder="/products/saree-01.jpg or https://…" onChange={e=>{setBannerFiles(f=>{const n={...f};delete n[b.id];return n});setBannerPreviews(f=>{const n={...f};delete n[b.id];return n});upd({img:e.target.value})}}/></label>
            <div style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}>
              <label style={{display:'inline-flex',gap:8,alignItems:'center',textTransform:'none',letterSpacing:0,fontSize:14}}><input type="checkbox" style={{width:'auto'}} checked={b.active!==false} onChange={e=>upd({active:e.target.checked})}/> Active</label>
              <label className="btn btn-line" style={{padding:'9px 14px',fontSize:12.5,cursor:'pointer'}}><ImagePlus size={15}/> {tr(lang,'Choose image','ছবি বেছে নিন')}<input type="file" accept="image/*,video/*" style={{display:'none'}} onChange={e=>{const f=e.target.files?.[0];if(f){setBannerDraft(bannerDraft||content.banners||[]);setBannerFiles(x=>({...x,[b.id]:f}));setBannerPreviews(x=>({...x,[b.id]:URL.createObjectURL(f)}))}e.target.value=''}}/></label>
              <button className="btn btn-line" style={{padding:'9px 14px',fontSize:12.5}} onClick={()=>setBannerDraft((bannerDraft||content.banners||[]).filter(x=>x.id!==b.id))}>Delete banner</button>
            </div>
          </div>
        </div>)})}
        <div style={{display:'flex',gap:10,flexWrap:'wrap'}}><button className="btn btn-line" onClick={()=>setBannerDraft([...(bannerDraft||content.banners||[]),{id:'b'+Date.now(),img:'/products/saree-01.jpg',title:'New banner',subtitle:'',link:'#shop',order:(bannerDraft||content.banners||[]).length+1,active:true}])}>+ Add banner</button>
        <button className="btn btn-gold" disabled={saving} onClick={async()=>{if(saving)return;setSaving(true);let banners=[...(bannerDraft||content.banners||[])];
          for(const b of banners){if(bannerFiles[b.id]){const u=await uploadImage(bannerFiles[b.id],'classy-saree-world/banners');if(!u){setSaving(false);return}b.img=u}}
          if(await saveContent({...content,banners})){setBannerDraft(null);setBannerFiles({});setBannerPreviews({})}setSaving(false)}}>{saving?tr(lang,'Saving…','সংরক্ষণ হচ্ছে…'):tr(lang,'Save banners','ব্যানার সংরক্ষণ করুন')}</button></div>
        <h4 className="serif" style={{fontSize:19,marginTop:10}}>{tr(lang,'Festive banner — image / text','উৎসবের ব্যানার — ছবি / লেখা')}</h4>
        {(()=>{const v=edDraft||content.editorial||{};const upd=patch=>setEdDraft({...v,...patch});return(
        <div style={{display:'grid',gridTemplateColumns:'110px 1fr',gap:14,border:'1px solid var(--line)',padding:14}}>
          <img src={edPreview||v.img||'/products/saree-48.jpg'} alt="" style={{width:110,height:140,objectFit:'cover',objectPosition:'center 18%',background:'var(--cream)'}}/>
          <div style={{display:'grid',gap:10}}>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:10}}>
              <label>Eyebrow<input value={v.eyebrow||''} onChange={e=>upd({eyebrow:e.target.value})}/></label>
              <label>Eyebrow (বাংলা)<input value={v.eyebrowBn||''} onChange={e=>upd({eyebrowBn:e.target.value})}/></label>
              <label>Title<input value={v.title||''} onChange={e=>upd({title:e.target.value})}/></label>
              <label>Title (বাংলা)<input value={v.titleBn||''} onChange={e=>upd({titleBn:e.target.value})}/></label>
              <label>Button<input value={v.button||''} onChange={e=>upd({button:e.target.value})}/></label>
              <label>Button (বাংলা)<input value={v.buttonBn||''} onChange={e=>upd({buttonBn:e.target.value})}/></label>
              <label>Collection<select value={v.collection||'Wedding & Festive'} onChange={e=>upd({collection:e.target.value})}>{COLS.map(c=><option key={c} value={c}>{colName(lang,c)}</option>)}</select></label>
            </div>
            <label>Image path / URL<input value={edPreview?'':(v.img||'')} onChange={e=>{setEdFile(null);setEdPreview('');upd({img:e.target.value})}}/></label>
            <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
              <label className="btn btn-line" style={{padding:'9px 14px',fontSize:12.5,cursor:'pointer'}}><ImagePlus size={15}/> {tr(lang,'Choose image','ছবি বেছে নিন')}<input type="file" accept="image/*,video/*" style={{display:'none'}} onChange={e=>{const f=e.target.files?.[0];if(f){setEdDraft(v);setEdFile(f);setEdPreview(URL.createObjectURL(f))}e.target.value=''}}/></label>
              <button className="btn btn-gold" style={{padding:'9px 16px',fontSize:12.5}} disabled={saving} onClick={async()=>{if(saving)return;setSaving(true);let editorial={...v};
                if(edFile){const u=await uploadImage(edFile,'classy-saree-world/banners');if(!u){setSaving(false);return}editorial.img=u}
                if(await saveContent({...content,editorial})){setEdDraft(null);setEdFile(null);setEdPreview('')}setSaving(false)}}>{saving?tr(lang,'Saving…','সংরক্ষণ হচ্ছে…'):tr(lang,'Save festive banner','উৎসবের ব্যানার সংরক্ষণ করুন')}</button>
            </div>
          </div>
        </div>)})()}
        <h4 className="serif" style={{fontSize:19,marginTop:10}}>{tr(lang,'Visit Us — image / text','আসুন — ছবি / লেখা')}</h4>
        {(()=>{const v=visitDraft||content.visit||{};const upd=patch=>setVisitDraft({...v,...patch});return(
        <div style={{display:'grid',gridTemplateColumns:'110px 1fr',gap:14,border:'1px solid var(--line)',padding:14}}>
          {visitFile?.type?.startsWith('video')?<video src={visitPreview} controls style={{width:110,height:140,objectFit:'cover',background:'var(--cream)'}}/>:<img src={visitPreview||v.img||'/products/saree-46.jpg'} alt="" style={{width:110,height:140,objectFit:'cover',objectPosition:'center 18%',background:'var(--cream)'}}/>}
          <div style={{display:'grid',gap:10}}>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:10}}>
              <label>Eyebrow<input value={v.eyebrow||''} onChange={e=>upd({eyebrow:e.target.value})}/></label>
              <label>Eyebrow (বাংলা)<input value={v.eyebrowBn||''} onChange={e=>upd({eyebrowBn:e.target.value})}/></label>
              <label>Title<input value={v.title||''} onChange={e=>upd({title:e.target.value})}/></label>
              <label>Title (বাংলা)<input value={v.titleBn||''} onChange={e=>upd({titleBn:e.target.value})}/></label>
              <label>Phone<input value={v.phone||''} onChange={e=>upd({phone:e.target.value})}/></label>
              <label>WhatsApp<input value={v.whatsapp||''} onChange={e=>upd({whatsapp:e.target.value})}/></label>
            </div>
            <label>Address<textarea rows={2} value={v.address||''} onChange={e=>upd({address:e.target.value})} style={{width:'100%',padding:14,border:'1px solid var(--line)',borderRadius:14,fontFamily:'inherit'}}/></label>
            <label>Address (বাংলা)<textarea rows={2} value={v.addressBn||''} onChange={e=>upd({addressBn:e.target.value})} style={{width:'100%',padding:14,border:'1px solid var(--line)',borderRadius:14,fontFamily:'inherit'}}/></label>
            <label>Directions link<input value={v.maps||''} onChange={e=>upd({maps:e.target.value})} placeholder="https://maps.google.com/…"/></label>
            <label>Image path / URL<input value={visitPreview?'':(String(v.img||'').startsWith('data:')?'':(v.img||''))} placeholder="/products/saree-46.jpg or https://…" onChange={e=>{setVisitFile(null);setVisitPreview('');upd({img:e.target.value})}}/></label>
            <div style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}>
              <label className="btn btn-line" style={{padding:'9px 14px',fontSize:12.5,cursor:'pointer'}}><ImagePlus size={15}/> {tr(lang,'Choose image','ছবি বেছে নিন')}<input type="file" accept="image/*,video/*" style={{display:'none'}} onChange={e=>{const f=e.target.files?.[0];if(f){setVisitDraft(v);setVisitFile(f);setVisitPreview(URL.createObjectURL(f))}e.target.value=''}}/></label>
              <button className="btn btn-gold" style={{padding:'9px 16px',fontSize:12.5}} disabled={saving} onClick={async()=>{if(saving)return;setSaving(true);let visit={...v};
                if(visitFile){const u=await uploadImage(visitFile,'classy-saree-world/visit');if(!u){setSaving(false);return}visit.img=u}
                if(await saveContent({...content,visit})){setVisitDraft(null);setVisitFile(null);setVisitPreview('')}setSaving(false)}}>{saving?tr(lang,'Saving…','সংরক্ষণ হচ্ছে…'):tr(lang,'Save Visit Us','আসুন সংরক্ষণ করুন')}</button>
            </div>
          </div>
        </div>)})()}
        <h4 className="serif" style={{fontSize:19,marginTop:6}}>{tr(lang,'Stats — flipping numbers','পরিসংখ্যান — পরিবর্তনশীল সংখ্যা')}</h4>
        {(content.stats||[]).map((s,i)=>(<div key={i} style={{display:'grid',gridTemplateColumns:'1fr 2fr auto',gap:10,alignItems:'end'}}>
          <label>Value<input value={s.value} onChange={e=>{const stats=[...content.stats];stats[i]={...s,value:e.target.value};saveContent({...content,stats})}}/></label>
          <label>Label<input value={s.label} onChange={e=>{const stats=[...content.stats];stats[i]={...s,label:e.target.value};saveContent({...content,stats})}}/></label>
          <button className="btn btn-line" style={{padding:'11px 14px',fontSize:12.5}} onClick={()=>saveContent({...content,stats:content.stats.filter((_,j)=>j!==i)})}>{tr(lang,'Delete','মুছুন')}</button></div>))}
        <div style={{display:'flex',gap:10,flexWrap:'wrap'}}><button className="btn btn-line" onClick={()=>saveContent({...content,stats:[...(content.stats||[]),{value:'100+',label:'New stat'}]})}>+ Add stat</button>
        <a className="btn btn-dark" href="/" target="_blank" rel="noreferrer">View live store</a></div></div>
      </Card>}

      {tab==='wholesale'&&<Card>
        {leads.length===0?<p style={{color:'var(--muted)',lineHeight:1.75}}>No wholesale leads yet. Website wholesale form submissions appear here instantly with one-tap WhatsApp follow-up.</p>:
        <div style={{overflowX:'auto'}}><table><thead><tr><th>{tr(lang,'Name','নাম')}</th><th>{tr(lang,'Shop','দোকান')}</th><th>{tr(lang,'Quantity','পরিমাণ')}</th><th>{tr(lang,'Phone','ফোন')}</th><th></th></tr></thead>
        <tbody>{leads.map((l,i)=><tr key={i}><td><b>{l.name}</b></td><td>{l.shop}</td><td>{l.qty||'—'}</td><td>{l.phone}</td>
        <td><a className="btn btn-wa" style={{padding:'8px 13px',fontSize:12.5}} target="_blank" rel="noreferrer" href={`https://wa.me/880${String(l.phone).replace(/\D/g,'').replace(/^0/,'')}?text=${encodeURIComponent(tr(lang,'Assalamu alaikum! About your wholesale enquiry at Classy Saree World.','আসসালামু আলাইকুম! Classy Saree World-এ আপনার পাইকারি অনুসন্ধান সম্পর্কে।'))}`}><MessageCircle size={14}/> WhatsApp</a></td></tr>)}</tbody></table></div>}
        {leads.length>0&&<button className="btn btn-dark" style={{marginTop:16}} onClick={()=>csv('classy-wholesale-leads.csv',[['Name','Shop','Quantity','Phone'],...leads.map(l=>[l.name,l.shop,l.qty,l.phone])])}><Download size={15}/> Export CSV</button>}
      </Card>}

      {tab==='coupons'&&<Card>
        <H>{cf.id?tr(lang,'Edit coupon','কুপন সম্পাদনা করুন'):tr(lang,'Create coupon / offer','কুপন / অফার তৈরি করুন')}</H>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:12,marginBottom:14}}>
          <input placeholder={tr(lang,'Code e.g. EID15','কোড যেমন EID15')} value={cf.code} onChange={e=>setCf({...cf,code:e.target.value.toUpperCase()})}/>
          <select value={cf.type} onChange={e=>setCf({...cf,type:e.target.value})}><option value="percent">Percent % off</option><option value="flat">Flat ৳ off</option><option value="free_delivery">Free delivery</option></select>
          <input type="number" placeholder={tr(lang,'Value','মান')} value={cf.value} onChange={e=>setCf({...cf,value:Number(e.target.value)})}/>
          <input placeholder={tr(lang,'Note','নোট')} value={cf.note} onChange={e=>setCf({...cf,note:e.target.value})}/></div>
        <div style={{display:'flex',gap:10,marginBottom:18}}><button className="btn btn-gold" onClick={()=>{if(!cf.code)return;const item={...cf,id:cf.id||'c'+Date.now()};saveCoupons(cf.id?coupons.map(x=>x.id===cf.id?item:x):[item,...coupons]);setCf({id:null,code:'',type:'percent',value:10,active:true,note:''})}}>{cf.id?'Update':'Create'} coupon</button>
        <button className="btn btn-line" onClick={()=>saveCoupons(DEFAULT_COUPONS)}>Reset demo</button></div>
        <div style={{overflowX:'auto'}}><table><thead><tr><th>{tr(lang,'Code','কোড')}</th><th>{tr(lang,'Offer','অফার')}</th><th>{tr(lang,'Note','নোট')}</th><th>{tr(lang,'State','অবস্থা')}</th><th>{tr(lang,'Actions','কার্যক্রম')}</th></tr></thead>
        <tbody>{coupons.map(c=><tr key={c.id}><td><b>{c.code}</b></td><td>{c.type==='percent'?c.value+'% off':c.type==='flat'?'৳'+c.value+' off':'Free delivery'}</td><td>{c.note}</td>
        <td><button className="btn btn-line" style={{padding:'7px 12px',fontSize:12.5,opacity:c.active?.100:.55}} onClick={()=>saveCoupons(coupons.map(x=>x.id===c.id?{...x,active:!x.active}:x))}>{c.active?tr(lang,'Active ✓','সক্রিয় ✓'):tr(lang,'Inactive ✕','নিষ্ক্রিয় ✕')}</button></td>
        <td><div style={{display:'flex',gap:7}}><button className="btn btn-line" style={{padding:'7px 12px',fontSize:12.5}} onClick={()=>setCf(c)}>{tr(lang,'Edit','সম্পাদনা')}</button>
        <button className="btn" style={{padding:'7px 12px',fontSize:12.5,background:'#c0392b',color:'#fff'}} onClick={()=>{if(confirm('Delete coupon?'))saveCoupons(coupons.filter(x=>x.id!==c.id))}}>{tr(lang,'Delete','মুছুন')}</button></div></td></tr>)}</tbody></table></div>
        <p style={{color:'var(--muted)',fontSize:13.5,marginTop:14}}>Customers apply coupon at COD checkout. Percent/flat discount applies when product prices are set in admin.</p>
      </Card>}

      {tab==='delivery'&&<Card><div style={{display:'grid',gap:14,maxWidth:640}}><H>{tr(lang,'Delivery & COD settings','ডেলিভারি ও COD সেটিংস')}</H>
        <label>Inside Dhaka charge ৳<input type="number" value={settings.insideDhakaCharge} onChange={e=>saveSettings({...settings,insideDhakaCharge:Number(e.target.value)})}/></label>
        <label>Outside Dhaka charge ৳<input type="number" value={settings.outsideDhakaCharge} onChange={e=>saveSettings({...settings,outsideDhakaCharge:Number(e.target.value)})}/></label>
        <label>Free delivery over ৳ (0 = off)<input type="number" value={settings.freeDeliveryOver} onChange={e=>saveSettings({...settings,freeDeliveryOver:Number(e.target.value)})}/></label>
        <label>COD note (invoice + checkout)<textarea rows={3} value={settings.codNote} onChange={e=>saveSettings({...settings,codNote:e.target.value})} style={{width:'100%',padding:14,border:'1px solid var(--line)',borderRadius:14,fontFamily:'inherit'}}/></label>
        <p style={{color:'var(--muted)',fontSize:13.5,lineHeight:1.7}}>Saved instantly. New Website/Iris orders use these charges; invoice shows them automatically.</p></div></Card>}

      {tab==='reports'&&<>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:14,marginBottom:18}}>
          {[[orders.length,tr(lang,'Orders','অর্ডার')],[customers.length,tr(lang,'Customers','গ্রাহক')],[fmtTk(revenue||null),tr(lang,'Known revenue','জানা আয়')],[orders.filter(o=>o.status.startsWith('Delivered')).length,tr(lang,'Delivered','ডেলিভারি সম্পন্ন')],[orders.filter(o=>o.status==='Cancelled').length,tr(lang,'Cancelled','বাতিল')],[leads.length,tr(lang,'Wholesale leads','পাইকারি লিড')]].map(([n,l])=>(
          <div key={l} className="stat"><div className="serif" style={{fontSize:30,fontWeight:800}}>{n}</div><div style={{color:'var(--muted)',fontWeight:700,fontSize:13,marginTop:4}}>{l}</div></div>))}</div>
        <Card><H>{tr(lang,'Export reports','রিপোর্ট এক্সপোর্ট করুন')}</H><div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
          <button className="btn btn-dark" onClick={exportOrders}><Download size={15}/> Orders CSV</button>
          <button className="btn btn-line" onClick={()=>csv('classy-customers.csv',[['Name','Phone','Orders','Known spend'],...customers.map(c=>[c.name,c.phone,c.orders,c.spend])])}><Download size={15}/> Customers CSV</button>
          <button className="btn btn-line" onClick={()=>csv('classy-products.csv',[['SKU','Name','Collection','Stock','Price','Active'],...prods.map(p=>[p.sku,p.name,p.collection,stock[p.id]??p.stock,p.price||'Price on request',p.active!==false])])}><Download size={15}/> Products CSV</button>
          <button className="btn btn-line" onClick={()=>csv('classy-reviews.csv',[['Name','Area','Review'],...revs.map(r=>[r.name,r.area,r.text])])}><Download size={15}/> Reviews CSV</button>
          <button className="btn btn-line" onClick={()=>csv('classy-wholesale.csv',[['Name','Shop','Qty','Phone'],...leads.map(l=>[l.name,l.shop,l.qty,l.phone])])}><Download size={15}/> Wholesale CSV</button>
          <button className="btn btn-gold" onClick={()=>window.print()}><Printer size={15}/> Print report</button></div>
          <p style={{color:'var(--muted)',lineHeight:1.75,marginTop:16,fontSize:14}}>Revenue counts priced orders only — “Price on request” orders confirm on WhatsApp, so set prices in Products to unlock full revenue analytics.</p></Card></>}

      {tab==='users'&&<Card>
        <H>{uf.id?tr(lang,'Edit team member','টিম সদস্য সম্পাদনা করুন'):tr(lang,'Add team member','টিম সদস্য যোগ করুন')} ({tr(lang,'demo roles','ডেমো ভূমিকা')})</H>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:12,marginBottom:14}}>
          <input placeholder={tr(lang,'Name','নাম')} value={uf.name} onChange={e=>setUf({...uf,name:e.target.value})}/>
          <input placeholder={tr(lang,'Email','ইমেইল')} value={uf.email} onChange={e=>setUf({...uf,email:e.target.value})}/>
          <select value={uf.role} onChange={e=>setUf({...uf,role:e.target.value})}>{['Super Admin','Order Manager','Inventory','Content Editor','Viewer'].map(r=><option key={r}>{r}</option>)}</select></div>
        <button className="btn btn-gold" style={{marginBottom:18}} onClick={()=>{if(!uf.name||!uf.email)return;const item={...uf,id:uf.id||'u'+Date.now()};saveUsers(uf.id?users.map(x=>x.id===uf.id?item:x):[item,...users]);setUf({id:null,name:'',email:'',role:'Order Manager',active:true})}}>{uf.id?'Update':'Add'} member</button>
        <div style={{overflowX:'auto'}}><table><thead><tr><th>{tr(lang,'Member','সদস্য')}</th><th>{tr(lang,'Role','ভূমিকা')}</th><th>{tr(lang,'Access','অ্যাক্সেস')}</th><th>{tr(lang,'Actions','কার্যক্রম')}</th></tr></thead>
        <tbody>{users.map(u=><tr key={u.id}><td><b>{u.name}</b><div style={{color:'var(--muted)',fontSize:12.5}}>{u.email}</div></td><td>{u.role}</td>
        <td><button className="btn btn-line" style={{padding:'7px 12px',fontSize:12.5,opacity:u.active?1:.55}} onClick={()=>saveUsers(users.map(x=>x.id===u.id?{...x,active:!x.active}:x))}>{u.active?tr(lang,'Active ✓','সক্রিয় ✓'):tr(lang,'Inactive ✕','নিষ্ক্রিয় ✕')}</button></td>
        <td><div style={{display:'flex',gap:7}}><button className="btn btn-line" style={{padding:'7px 12px',fontSize:12.5}} onClick={()=>setUf(u)}>{tr(lang,'Edit','সম্পাদনা')}</button>
        <button className="btn" style={{padding:'7px 12px',fontSize:12.5,background:'#c0392b',color:'#fff'}} onClick={()=>{if(confirm('Remove member?'))saveUsers(users.filter(x=>x.id!==u.id))}}>{tr(lang,'Delete','মুছুন')}</button></div></td></tr>)}</tbody></table></div>
        <p style={{color:'var(--muted)',fontSize:13.5,marginTop:14}}>Demo role directory — owner login stays {ADMIN_EMAIL}. Production: each role gets own login + permission gates.</p>
      </Card>}

      {tab==='settings'&&<Card><div style={{display:'grid',gap:14,maxWidth:680}}><H>{tr(lang,'Store settings','স্টোর সেটিংস')}</H>
        <label>Store name<input value={settings.storeName} onChange={e=>saveSettings({...settings,storeName:e.target.value})}/></label>
        <label>Tagline<input value={settings.tagline} onChange={e=>saveSettings({...settings,tagline:e.target.value})}/></label>
        <label>WhatsApp (880…)<input value={settings.whatsapp} onChange={e=>saveSettings({...settings,whatsapp:e.target.value})}/></label>
        <label>Mobile<input value={settings.mobile} onChange={e=>saveSettings({...settings,mobile:e.target.value})}/></label>
        <label>Showroom address<textarea rows={2} value={settings.address} onChange={e=>saveSettings({...settings,address:e.target.value})} style={{width:'100%',padding:14,border:'1px solid var(--line)',borderRadius:14,fontFamily:'inherit'}}/></label>
        <p style={{color:'var(--muted)',fontSize:13.5,lineHeight:1.7}}>Invoice, tracking and delivery use these settings instantly.</p>
        <div style={{borderTop:'1px solid var(--line)',paddingTop:18}}><H>{tr(lang,'Danger zone','বিপদ অঞ্চল')}</H>
          <button className="btn" style={{background:'#c0392b',color:'#fff'}} onClick={()=>{if(confirm('Reset ALL demo data (orders, products, reviews, settings)?')){Object.keys(localStorage).filter(k=>k.startsWith('csw-')).forEach(k=>localStorage.removeItem(k));location.reload()}}}>Reset demo data</button></div>
      </div></Card>}
    </section>
  </main>);
}
