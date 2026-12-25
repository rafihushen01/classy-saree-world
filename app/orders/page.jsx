'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {Search,Printer,PackageSearch,MessageCircle,RotateCcw,CheckCircle2} from 'lucide-react';
import {getOrders,findOrders,orderTotals,fmtTk,getSettings,createOrder} from '../../lib/csw-store';
import {useLang,tr,statusName} from '../../lib/lang';
const areaName=(lang,a)=>a==='Inside Dhaka'?tr(lang,'Inside Dhaka','ঢাকার ভিতরে'):a==='Outside Dhaka'?tr(lang,'Outside Dhaka','ঢাকার বাইরে'):a;
export default function Orders(){
 const lang=useLang();const [mine,setMine]=useState([]);const [confirm,setConfirm]=useState(null);const [placed,setPlaced]=useState(null);const [q,setQ]=useState('');const [found,setFound]=useState(null);
 const refresh=()=>{try{const ids=new Set(JSON.parse(localStorage.getItem('csw-orders')||'[]').map(o=>o.id));setMine(getOrders().filter(o=>ids.has(o.id)))}catch{}};
 useEffect(refresh,[]);
 const orderAgain=o=>{const n=createOrder({name:o.name,phone:o.phone,address:o.address,area:o.area,items:o.items,source:'Order Again',coupon:o.coupon||''});setConfirm(null);setPlaced(n);refresh();if(found!==null)setFound(findOrders(n.phone));window.scrollTo({top:0,behavior:'smooth'})};
 const st=getSettings();const list=found!==null?found:mine;
 const search=e=>{e.preventDefault();if(q.trim())setFound(findOrders(q))};
 return(<main className="wrap" style={{padding:'44px 24px 100px',maxWidth:920}}>
  <div className="eyebrow">{tr(lang,'Customer Account','গ্রাহক অ্যাকাউন্ট')}</div>
  <h1 className="serif" style={{fontSize:'clamp(32px,5vw,48px)',margin:'10px 0 12px'}}>{tr(lang,'My Orders','আমার অর্ডার')}</h1>
  <p style={{color:'var(--muted)',lineHeight:1.75,marginBottom:24}}>{tr(lang,'Orders from this device. Search by mobile number or order ID.','এই ডিভাইসের অর্ডার। মোবাইল নম্বর বা অর্ডার আইডি দিয়ে খুঁজুন।')}</p>
  {placed&&<div style={{background:'#eef7f0',border:'1px solid #bfe3cc',padding:'18px 20px',marginBottom:20,display:'flex',gap:12,alignItems:'flex-start'}}><CheckCircle2 color="var(--green)" style={{flex:'none',marginTop:2}}/><div><b>{tr(lang,'New order placed!','নতুন অর্ডার হয়েছে!')} {placed.id}</b><div style={{color:'var(--muted)',marginTop:4,lineHeight:1.6}}>{tr(lang,'Same items and delivery details as before. Pay cash on delivery.','আগের মতোই পণ্য ও ডেলিভারির তথ্য। ডেলিভারির সময় টাকা দিন।')}</div><div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:12}}><a className="btn btn-black" href={`/invoice/${placed.id}?new=1`}>{tr(lang,'View Invoice','ইনভয়েস দেখুন')}</a><a className="btn btn-line" href={`/track?q=${placed.id}`}>{tr(lang,'Track Order','অর্ডার ট্র্যাক করুন')}</a></div></div></div>}
  <form onSubmit={search} style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:8}}>
   <input value={q} onChange={e=>setQ(e.target.value)} placeholder={tr(lang,'01XXXXXXXXX  or  CSW-ORD-XXXXXX','01XXXXXXXXX  অথবা  CSW-ORD-XXXXXX')} style={{flex:'1 1 260px',padding:'16px 18px',fontSize:16}}/>
   <button className="btn btn-black"><Search size={17}/> {tr(lang,'Find Order','অর্ডার খুঁজুন')}</button>
   {found!==null&&<button type="button" className="btn btn-line" onClick={()=>{setFound(null);setQ('')}}>{tr(lang,'My Orders','আমার অর্ডার')}</button>}
  </form>
  {list.length===0?<div style={{background:'var(--ivory)',border:'1px solid var(--line)',padding:'48px 24px',textAlign:'center',marginTop:24}}>
   <PackageSearch size={44} color="var(--gold)" style={{margin:'0 auto 16px'}}/>
   <h2 className="serif" style={{fontSize:26,marginBottom:10}}>{found!==null?tr(lang,'No order found','অর্ডার পাওয়া যায়নি'):tr(lang,'No orders yet','এখনো কোনো অর্ডার নেই')}</h2>
   <p style={{color:'var(--muted)',marginBottom:22}}>{found!==null?tr(lang,'Check the number/ID and try again.','নম্বর/আইডি যাচাই করে আবার চেষ্টা করুন।'):tr(lang,'Your order status and invoice will appear here.','অর্ডারের অবস্থা ও ইনভয়েস এখানে দেখা যাবে।')}</p>
   <Link className="btn btn-black" href="/#shop">{tr(lang,'Shop Sarees','শাড়ি দেখুন')}</Link></div>
  :list.map(o=>{const t=orderTotals(o);return(<article key={o.id} style={{marginTop:22,background:'#fff',border:'1px solid var(--line)',padding:'24px clamp(16px,3vw,30px)'}}>
   <div style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}>
    <div><div className="serif" style={{fontSize:24,fontWeight:700}}>{o.id}</div>
    <div style={{color:'var(--muted)',fontSize:13,marginTop:3}}>{new Date(o.at).toLocaleString()} · {areaName(lang,o.area)} · {o.items.length} {tr(lang,'item','টি পণ্য')}</div></div>
    <span style={{background:'var(--black)',color:'var(--gold2)',padding:'8px 14px',fontWeight:800,fontSize:12,letterSpacing:'.07em',textTransform:'uppercase',height:'fit-content'}}>{statusName(lang,o.status)}</span></div>
   <div style={{display:'flex',gap:10,flexWrap:'wrap',margin:'16px 0'}}>{o.items.map((i,j)=>
    <Link key={j} href={`/product/${i.id}`} style={{display:'flex',gap:10,alignItems:'center',border:'1px solid var(--line)',padding:8,paddingRight:14}}>
     {i.img&&<img src={i.img} alt="" style={{width:40,height:52,objectFit:'cover',objectPosition:'center 18%'}}/>}
     <span style={{fontSize:13.5}}><b>{i.name}</b><br/><span style={{color:'var(--muted)'}}>{i.sku} · {tr(lang,'Qty','পরিমাণ')} {i.qty} · {i.price!=null?fmtTk(i.price*i.qty):tr(lang,'Price on request','দাম জানতে যোগাযোগ করুন')}</span></span></Link>)}</div>
   <div style={{display:'flex',justifyContent:'space-between',fontSize:16,borderTop:'1px solid var(--line)',paddingTop:14}}>
    <span>{tr(lang,'Total (COD, incl. delivery)','মোট (ডেলিভারিসহ COD)')}</span><b>{t.total!=null?fmtTk(t.total):tr(lang,'Confirmed on WhatsApp','WhatsApp-এ নিশ্চিত হবে')}</b></div>
   <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:18}}>
    <button className="btn btn-gold" onClick={()=>setConfirm(o)}><RotateCcw size={15}/> {tr(lang,'Order Again','আবার অর্ডার করুন')}</button>
    <a className="btn btn-black" href={`/track?q=${o.id}`}>{tr(lang,'Track Order','অর্ডার ট্র্যাক করুন')}</a>
    <a className="btn btn-line" href={`/invoice/${o.id}`}><Printer size={15}/> {tr(lang,'Invoice','ইনভয়েস')}</a>
    <a className="btn btn-wa" target="_blank" rel="noreferrer" href={`https://wa.me/${st.whatsapp}?text=${encodeURIComponent(tr(lang,'Assalamu alaikum! I need an update on my order ','আসসালামু আলাইকুম! আমার অর্ডারের আপডেট জানতে চাই: ')+o.id)}`}><MessageCircle size={15}/> WhatsApp</a>
   </div></article>)})}
  {confirm&&<><div className="overlay" onClick={()=>setConfirm(null)}/><div className="modal"><div className="modal-card" style={{maxWidth:520,padding:'34px clamp(20px,4vw,38px)'}}>
   <h2 className="serif" style={{fontSize:28,marginBottom:12}}>{tr(lang,'Order again?','আবার অর্ডার করবেন?')}</h2>
   <p style={{color:'var(--muted)',lineHeight:1.75}}>{tr(lang,'Same items, same name, phone and address as order','একই পণ্য, একই নাম, ফোন ও ঠিকানা — আগের অর্ডার')} <b>{confirm.id}</b>.</p>
   <div style={{margin:'16px 0',borderTop:'1px solid var(--line)'}}>{confirm.items.map((i,j)=><div key={j} style={{display:'flex',justifyContent:'space-between',gap:12,padding:'11px 0',borderBottom:'1px solid var(--line)',fontSize:14.5}}><span><b>{i.name}</b> · {i.sku} × {i.qty}</span><b>{i.price!=null?fmtTk(i.price*i.qty):''}</b></div>)}</div>
   <p style={{fontSize:14.5,lineHeight:1.7}}><b>{confirm.name}</b> · {confirm.phone}<br/><span style={{color:'var(--muted)'}}>{confirm.address} ({areaName(lang,confirm.area)})</span></p>
   <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:22}}>
    <button className="btn btn-black" style={{flex:1}} onClick={()=>orderAgain(confirm)}>{tr(lang,'Place New Order','নতুন অর্ডার করুন')}</button>
    <button className="btn btn-line" onClick={()=>setConfirm(null)}>{tr(lang,'Cancel','বাতিল')}</button></div>
  </div></div></>}
 </main>);
}
