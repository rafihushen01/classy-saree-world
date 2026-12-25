'use client';
import {useEffect,useState,Suspense} from 'react';
import {useSearchParams} from 'next/navigation';
import {Search,PackageCheck,Printer,MessageCircle} from 'lucide-react';
import {findOrders,orderTotals,fmtTk,STATUSES,getSettings} from '../../lib/csw-store';
import {useLang,tr,statusName} from '../../lib/lang';
const areaName=(lang,a)=>a==='Inside Dhaka'?tr(lang,'Inside Dhaka','ঢাকার ভিতরে'):a==='Outside Dhaka'?tr(lang,'Outside Dhaka','ঢাকার বাইরে'):a;
const sourceName=(lang,s)=>s==='Showroom'?tr(lang,'Showroom','শোরুম'):s==='WhatsApp'?'WhatsApp':tr(lang,'Website','ওয়েবসাইট');

function TrackInner(){
  const lang=useLang();const sp=useSearchParams();const [q,setQ]=useState(sp.get('q')||'');const [results,setResults]=useState(null);
  const search=(v)=>{const query=(v??q).trim();if(query)setResults(findOrders(query))};
  useEffect(()=>{if(sp.get('q'))search(sp.get('q'))},[]);
  const st=getSettings();
  return(<main className="wrap" style={{padding:'44px 24px 90px',maxWidth:860}}>
    <div className="eyebrow">{tr(lang,'Order Tracking','অর্ডার ট্র্যাকিং')}</div>
    <h1 className="serif" style={{fontSize:'clamp(32px,5vw,48px)',margin:'10px 0 12px'}}>{tr(lang,'Track your order','আপনার অর্ডার ট্র্যাক করুন')}</h1>
    <p style={{color:'var(--muted)',lineHeight:1.75,marginBottom:26}}>{tr(lang,'Enter your mobile number or order ID (e.g. CSW-ORD-1042).','আপনার মোবাইল নম্বর বা অর্ডার আইডি দিন (যেমন CSW-ORD-1042)।')}</p>
    <form onSubmit={e=>{e.preventDefault();search()}} style={{display:'flex',gap:10,flexWrap:'wrap'}}>
      <input value={q} onChange={e=>setQ(e.target.value)} placeholder={tr(lang,'01XXXXXXXXX  or  CSW-ORD-XXXXXX','01XXXXXXXXX  অথবা  CSW-ORD-XXXXXX')} style={{flex:'1 1 260px',padding:'16px 18px',fontSize:16}}/>
      <button className="btn btn-black"><Search size={17}/> {tr(lang,'Track Order','অর্ডার ট্র্যাক করুন')}</button>
    </form>
    {results!==null&&results.length===0&&<div style={{marginTop:28,background:'var(--ivory)',border:'1px solid var(--line)',padding:24,lineHeight:1.75}}>
      <b>{tr(lang,'No order found','অর্ডার পাওয়া যায়নি')}</b> {tr(lang,'for','—')} “{q}”. {tr(lang,'Check the number/ID and try again, or message us on WhatsApp.','নম্বর/আইডি যাচাই করে আবার চেষ্টা করুন, অথবা WhatsApp-এ মেসেজ করুন।')}
      <div style={{marginTop:14}}><a className="btn btn-wa" target="_blank" rel="noreferrer" href={`https://wa.me/${st.whatsapp}?text=${encodeURIComponent(tr(lang,'Assalamu alaikum! I want to track my order: ','আসসালামু আলাইকুম! আমার অর্ডার ট্র্যাক করতে চাই: ')+q)}`}><MessageCircle size={16}/> {tr(lang,'Ask on WhatsApp','WhatsApp-এ জিজ্ঞাসা করুন')}</a></div></div>}
    {results&&results.map(o=>{const t=orderTotals(o);const idx=STATUSES.indexOf(o.status);const steps=STATUSES.slice(0,6);
      return(<article key={o.id} style={{marginTop:28,background:'#fff',border:'1px solid var(--line)',padding:'26px clamp(16px,3vw,32px)'}}>
      <div style={{display:'flex',justifyContent:'space-between',gap:14,flexWrap:'wrap',alignItems:'flex-start'}}>
        <div><div className="serif" style={{fontSize:26,fontWeight:700}}>{o.id}</div>
        <div style={{color:'var(--muted)',fontSize:13.5,marginTop:4}}>{new Date(o.at).toLocaleString()} · {sourceName(lang,o.source)} · {areaName(lang,o.area)}</div></div>
        <span style={{background:o.status==='Cancelled'?'#c0392b':'var(--black)',color:o.status==='Cancelled'?'#fff':'var(--gold2)',padding:'8px 16px',fontWeight:800,fontSize:12.5,letterSpacing:'.08em',textTransform:'uppercase'}}>{statusName(lang,o.status)}</span>
      </div>
      <div style={{display:'flex',margin:'30px 0 8px',overflowX:'auto'}} className="no-scrollbar">
        {steps.map((s,i)=><div key={s} style={{flex:'1 0 92px',textAlign:'center',position:'relative',paddingTop:22}}>
          <span style={{position:'absolute',top:7,left:0,right:0,height:2,background:i<=idx?'var(--gold)':'var(--line)'}}/>
          <span style={{position:'absolute',top:0,left:'50%',transform:'translateX(-50%)',width:16,height:16,borderRadius:'50%',background:i<=idx?'var(--gold)':'#fff',border:'2px solid '+(i<=idx?'var(--gold)':'var(--line)'),zIndex:1}}/>
          <span style={{fontSize:11,fontWeight:800,letterSpacing:'.04em',textTransform:'uppercase',color:i<=idx?'var(--ink)':'var(--muted)'}}>{statusName(lang,s.replace(' · COD paid',''))}</span></div>)}
      </div>
      <div style={{borderTop:'1px solid var(--line)',marginTop:18}}>
        {o.items.map((i,j)=><div key={j} style={{display:'flex',gap:14,alignItems:'center',padding:'13px 0',borderBottom:'1px solid var(--line)'}}>
          {i.img&&<img src={i.img} alt="" style={{width:48,height:62,objectFit:'cover',objectPosition:'center 18%'}}/>}
          <span style={{flex:1}}><b>{i.name}</b><div style={{color:'var(--muted)',fontSize:13}}>{i.sku} · {i.color} · {tr(lang,'Qty','পরিমাণ')} {i.qty}</div></span>
          <b>{i.price!=null?fmtTk(i.price*i.qty):tr(lang,'Price on request','দাম জানতে যোগাযোগ করুন')}</b></div>)}
      </div>
      <div style={{display:'grid',gap:6,marginTop:16,fontSize:14.5}}>
        <div style={{display:'flex',justifyContent:'space-between'}}><span>{tr(lang,'Delivery charge','ডেলিভারি চার্জ')}</span><b>{fmtTk(t.delivery)}</b></div>
        {t.discount>0&&<div style={{display:'flex',justifyContent:'space-between',color:'var(--green)'}}><span>{tr(lang,'Discount','ছাড়')} {o.coupon&&`(${o.coupon})`}</span><b>−{fmtTk(t.discount)}</b></div>}
        <div style={{display:'flex',justifyContent:'space-between',fontSize:17}}><span><b>{tr(lang,'Total (COD)','মোট (COD)')}</b></span><b>{t.total!=null?fmtTk(t.total):tr(lang,'Confirmed on WhatsApp','WhatsApp-এ নিশ্চিত হবে')}</b></div>
        <div style={{color:'var(--muted)',lineHeight:1.7,marginTop:6}}>{tr(lang,'Deliver to:','ডেলিভারির ঠিকানা:')} <b style={{color:'var(--ink)'}}>{o.name}</b> · {o.phone}<br/>{o.address}</div>
      </div>
      <div style={{display:'flex',gap:10,flexWrap:'wrap',marginTop:20}}>
        <a className="btn btn-black" href={`/invoice/${o.id}`}><Printer size={16}/> {tr(lang,'Invoice / Print','ইনভয়েস / প্রিন্ট')}</a>
        <a className="btn btn-wa" target="_blank" rel="noreferrer" href={`https://wa.me/${st.whatsapp}?text=${encodeURIComponent(tr(lang,'Assalamu alaikum! I need an update on my order ','আসসালামু আলাইকুম! আমার অর্ডারের আপডেট জানতে চাই: ')+o.id)}`}><MessageCircle size={16}/> {tr(lang,'WhatsApp Update','WhatsApp-এ আপডেট')}</a>
      </div>
    </article>)})}
    <p style={{color:'var(--muted)',fontSize:13.5,marginTop:30,lineHeight:1.75,display:'flex',gap:8}}><PackageCheck size={17} style={{flex:'none',marginTop:2}}/> {tr(lang,'Cash on Delivery across Bangladesh — pay when your saree arrives.','সারা বাংলাদেশে ক্যাশ অন ডেলিভারি — শাড়ি পৌঁছালে পেমেন্ট করুন।')}</p>
  </main>);
}
export default function Track(){return(<Suspense><TrackInner/></Suspense>)}
