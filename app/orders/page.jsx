'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {Search,Printer,PackageSearch,MessageCircle} from 'lucide-react';
import {getOrders,findOrders,orderTotals,fmtTk,getSettings} from '../../lib/csw-store';
export default function Orders(){
 const [mine,setMine]=useState([]);const [q,setQ]=useState('');const [found,setFound]=useState(null);
 useEffect(()=>{try{const ids=new Set(JSON.parse(localStorage.getItem('csw-orders')||'[]').map(o=>o.id));setMine(getOrders().filter(o=>ids.has(o.id)))}catch{}},[]);
 const st=getSettings();const list=found!==null?found:mine;
 const search=e=>{e.preventDefault();if(q.trim())setFound(findOrders(q))};
 return(<main className="wrap" style={{padding:'44px 24px 100px',maxWidth:920}}>
  <div className="eyebrow">Customer Account</div>
  <h1 className="serif" style={{fontSize:'clamp(32px,5vw,48px)',margin:'10px 0 12px'}}>My Orders</h1>
  <p style={{color:'var(--muted)',lineHeight:1.75,marginBottom:24}}>Ei device theke kora order gula niche dekhabe. Onno device-er order khujte mobile number ba order ID din.</p>
  <form onSubmit={search} style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:8}}>
   <input value={q} onChange={e=>setQ(e.target.value)} placeholder="01XXXXXXXXX  or  CSW-ORD-XXXXXX" style={{flex:'1 1 260px',padding:'16px 18px',fontSize:16}}/>
   <button className="btn btn-black"><Search size={17}/> Find Order</button>
   {found!==null&&<button type="button" className="btn btn-line" onClick={()=>{setFound(null);setQ('')}}>My Orders</button>}
  </form>
  {list.length===0?<div style={{background:'var(--ivory)',border:'1px solid var(--line)',padding:'48px 24px',textAlign:'center',marginTop:24}}>
   <PackageSearch size={44} color="var(--gold)" style={{margin:'0 auto 16px'}}/>
   <h2 className="serif" style={{fontSize:26,marginBottom:10}}>{found!==null?'No order found':'Ekhono kono order nai'}</h2>
   <p style={{color:'var(--muted)',marginBottom:22}}>{found!==null?'Number/ID check kore abar try korun.':'Order korlei ekhane status, invoice sob paben.'}</p>
   <Link className="btn btn-black" href="/#shop">Shop Sarees</Link></div>
  :list.map(o=>{const t=orderTotals(o);return(<article key={o.id} style={{marginTop:22,background:'#fff',border:'1px solid var(--line)',padding:'24px clamp(16px,3vw,30px)'}}>
   <div style={{display:'flex',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}>
    <div><div className="serif" style={{fontSize:24,fontWeight:700}}>{o.id}</div>
    <div style={{color:'var(--muted)',fontSize:13,marginTop:3}}>{new Date(o.at).toLocaleString()} · {o.area} · {o.items.length} item</div></div>
    <span style={{background:'var(--black)',color:'var(--gold2)',padding:'8px 14px',fontWeight:800,fontSize:12,letterSpacing:'.07em',textTransform:'uppercase',height:'fit-content'}}>{o.status}</span></div>
   <div style={{display:'flex',gap:10,flexWrap:'wrap',margin:'16px 0'}}>{o.items.map((i,j)=>
    <Link key={j} href={`/product/${i.id}`} style={{display:'flex',gap:10,alignItems:'center',border:'1px solid var(--line)',padding:8,paddingRight:14}}>
     {i.img&&<img src={i.img} alt="" style={{width:40,height:52,objectFit:'cover',objectPosition:'top'}}/>}
     <span style={{fontSize:13.5}}><b>{i.name}</b><br/><span style={{color:'var(--muted)'}}>{i.sku} · Qty {i.qty} · {i.price!=null?fmtTk(i.price*i.qty):'Price on request'}</span></span></Link>)}</div>
   <div style={{display:'flex',justifyContent:'space-between',fontSize:16,borderTop:'1px solid var(--line)',paddingTop:14}}>
    <span>Total (COD, delivery shoho)</span><b>{t.total!=null?fmtTk(t.total):'Confirmed on WhatsApp'}</b></div>
   <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:18}}>
    <a className="btn btn-black" href={`/track?q=${o.id}`}>Track Order</a>
    <a className="btn btn-line" href={`/invoice/${o.id}`}><Printer size={15}/> Invoice</a>
    <a className="btn btn-wa" target="_blank" rel="noreferrer" href={`https://wa.me/${st.whatsapp}?text=${encodeURIComponent('Assalamu alaikum! Amar order '+o.id+' er update chai.')}`}><MessageCircle size={15}/> WhatsApp</a>
   </div></article>)})}
 </main>);
}
