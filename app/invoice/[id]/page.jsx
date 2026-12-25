'use client';
import {useEffect,useState} from 'react';
import {Printer,Download,MessageCircle,ArrowLeft} from 'lucide-react';
import {findOrders,orderTotals,fmtTk,getSettings,DEFAULT_SETTINGS} from '../../../lib/csw-store';
import {useLang,tr,statusName} from '../../../lib/lang';
const areaName=(lang,a)=>a==='Inside Dhaka'?tr(lang,'Inside Dhaka','ঢাকার ভিতরে'):a==='Outside Dhaka'?tr(lang,'Outside Dhaka','ঢাকার বাইরে'):a;
const sourceName=(lang,s)=>s==='Showroom'?tr(lang,'Showroom','শোরুম'):s==='WhatsApp'?'WhatsApp':tr(lang,'Website','ওয়েবসাইট');
const codText=(lang,st)=>st.codNote===DEFAULT_SETTINGS.codNote?tr(lang,st.codNote,'ডেলিভারির সময় নগদ পেমেন্ট — অগ্রিম লাগবে না। পাঠানোর আগে WhatsApp-এ চূড়ান্ত দাম নিশ্চিত করা হবে।'):st.codNote;

export default function Invoice({params}){
  const lang=useLang();const [o,setO]=useState(undefined);const st=getSettings();const isNew=typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('new')==='1';
  useEffect(()=>{setO(findOrders(decodeURIComponent(params.id))[0]||null)},[params.id]);
  const download=()=>{if(!o)return;const t=orderTotals(o);
    const rows=o.items.map(i=>`<tr><td>${i.name}<br><small>${i.sku} · ${i.color||''}</small></td><td>${i.qty}</td><td>${i.price!=null?'৳'+Number(i.price).toLocaleString():tr(lang,'Price on request','দাম জানতে যোগাযোগ করুন')}</td><td>${i.price!=null?'৳'+(i.price*i.qty).toLocaleString():'—'}</td></tr>`).join('');
    const html=`<!doctype html><html><head><meta charset="utf-8"><title>${tr(lang,'Invoice','ইনভয়েস')} ${o.id}</title><style>body{font-family:Georgia,serif;max-width:760px;margin:40px auto;padding:0 24px;color:#171310}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{border-bottom:1px solid #e4dac6;padding:11px;text-align:left}.r{text-align:right}</style></head><body><h1>Classy Saree World</h1><p>${tr(lang,'Stay stylish · Stay new','স্টাইলিশ থাকুন · নতুন থাকুন')}<br>${st.address}<br>WhatsApp +${st.whatsapp} · ${tr(lang,'Mobile','মোবাইল')} ${st.mobile}</p><h2>${tr(lang,'Invoice','ইনভয়েস')} ${o.id}</h2><p>${new Date(o.at).toLocaleString()} · ${tr(lang,'Status:','অবস্থা:')} ${statusName(lang,o.status)}<br><b>${o.name}</b> · ${o.phone}<br>${o.address} (${areaName(lang,o.area)})</p><table><tr><th>${tr(lang,'Saree','শাড়ি')}</th><th>${tr(lang,'Qty','পরিমাণ')}</th><th>${tr(lang,'Price','দাম')}</th><th>${tr(lang,'Amount','পরিমাণ (টাকা)')}</th></tr>${rows}</table><p class="r">${tr(lang,'Delivery:','ডেলিভারি:')} ৳${t.delivery.toLocaleString()}${t.discount?`<br>${tr(lang,'Discount:','ছাড়:')} −৳${t.discount.toLocaleString()}`:''}<br><b>${tr(lang,'Total (COD):','মোট (COD):')} ${t.total!=null?'৳'+t.total.toLocaleString():tr(lang,'Confirmed on WhatsApp','WhatsApp-এ নিশ্চিত হবে')}</b></p><p>${codText(lang,st)}</p><p>${tr(lang,'Design and Developed by Mohammad Rafi Khan','ডিজাইন ও ডেভেলপমেন্ট: Mohammad Rafi Khan')}</p></body></html>`;
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download=`invoice-${o.id}.html`;a.click();};
  if(o===undefined)return(<main className="wrap" style={{padding:'60px 24px'}}>{tr(lang,'Loading invoice…','ইনভয়েস লোড হচ্ছে…')}</main>);
  if(!o)return(<main className="wrap" style={{padding:'60px 24px',maxWidth:760}}><h1 className="serif" style={{fontSize:36,marginBottom:14}}>{tr(lang,'Invoice not found','ইনভয়েস পাওয়া যায়নি')}</h1>
    <p style={{color:'var(--muted)',lineHeight:1.75,marginBottom:22}}>{tr(lang,'Check the order ID, or track with your phone number.','অর্ডার আইডি যাচাই করুন, অথবা ফোন নম্বর দিয়ে ট্র্যাক করুন।')}</p>
    <a className="btn btn-black" href="/track">{tr(lang,'Track Order','অর্ডার ট্র্যাক করুন')}</a></main>);
  const t=orderTotals(o);
  return(<main className="wrap" style={{padding:'36px 24px 90px',maxWidth:860}}>
    <style>{`@media print{.no-print{display:none!important}body{padding:0!important}.announce,.sitehead,footer,.mobilenav,.iris-launch{display:none!important}main{padding:0!important}}`}</style>
    {isNew&&<div className="no-print" style={{background:'#eaf7ee',border:'1px solid #bfe6cc',padding:'16px 20px',marginBottom:18,fontWeight:700,lineHeight:1.6}}>{tr(lang,'🎉 Order placed. Print or download your invoice. Track anytime with your phone number or order ID.','🎉 অর্ডার সম্পন্ন হয়েছে। ইনভয়েস প্রিন্ট বা ডাউনলোড করুন। ফোন নম্বর বা অর্ডার আইডি দিয়ে যেকোনো সময় ট্র্যাক করুন।')}</div>}<div className="no-print" style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:22}}>
      <a className="btn btn-line" href={`/track?q=${o.id}`}><ArrowLeft size={16}/> {tr(lang,'Track Order','অর্ডার ট্র্যাক করুন')}</a>
      <button className="btn btn-black" onClick={()=>window.print()}><Printer size={16}/> {tr(lang,'Print / Save PDF','প্রিন্ট / PDF সংরক্ষণ')}</button>
      <button className="btn btn-line" onClick={download}><Download size={16}/> {tr(lang,'Download Invoice','ইনভয়েস ডাউনলোড')}</button>
      <a className="btn btn-wa" target="_blank" rel="noreferrer" href={`https://wa.me/${st.whatsapp}?text=${encodeURIComponent(tr(lang,'Assalamu alaikum! My invoice: ','আসসালামু আলাইকুম! আমার ইনভয়েস: ')+o.id)}`}><MessageCircle size={16}/> WhatsApp</a>
    </div>
    <article style={{background:'#fff',border:'1px solid var(--line)',padding:'clamp(24px,5vw,52px)',boxShadow:'0 24px 60px rgba(60,40,5,.08)'}}>
      <div style={{display:'flex',justifyContent:'space-between',gap:20,flexWrap:'wrap',borderBottom:'3px double var(--gold)',paddingBottom:24}}>
        <div style={{display:'flex',gap:16,alignItems:'center'}}>
          <img src="/brand/logo.jpg" alt="Classy Saree World" style={{width:76,height:76,borderRadius:'50%',objectFit:'cover',border:'2px solid var(--gold)'}}/>
          <div><div className="serif" style={{fontSize:30,fontWeight:700,lineHeight:1.1}}>Classy Saree World</div>
          <div style={{letterSpacing:'.26em',textTransform:'uppercase',fontSize:10.5,color:'var(--gold)',fontWeight:800,marginTop:5}}>{tr(lang,'Stay stylish · Stay new','স্টাইলিশ থাকুন · নতুন থাকুন')}</div></div>
        </div>
        <div style={{textAlign:'right'}}><div className="eyebrow">{tr(lang,'Invoice','ইনভয়েস')}</div>
          <div className="serif" style={{fontSize:24,fontWeight:700,marginTop:6}}>{o.id}</div>
          <div style={{color:'var(--muted)',fontSize:13,marginTop:4}}>{new Date(o.at).toLocaleString()}</div>
          <div style={{fontWeight:800,fontSize:12.5,letterSpacing:'.08em',textTransform:'uppercase',marginTop:6}}>{statusName(lang,o.status)}</div></div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))',gap:24,margin:'26px 0'}}>
        <div><div className="eyebrow" style={{marginBottom:9}}>{tr(lang,'Billed / Deliver To','ডেলিভারির ঠিকানা')}</div>
          <b style={{fontSize:17}}>{o.name}</b><div style={{color:'var(--muted)',lineHeight:1.75,marginTop:5}}>{o.phone}<br/>{o.address}<br/>{areaName(lang,o.area)}</div></div>
        <div><div className="eyebrow" style={{marginBottom:9}}>{tr(lang,'From','প্রেরক')}</div>
          <b style={{fontSize:17}}>Classy Saree World</b><div style={{color:'var(--muted)',lineHeight:1.75,marginTop:5}}>{st.address}<br/>WhatsApp +{st.whatsapp}<br/>{tr(lang,'Mobile','মোবাইল')} {st.mobile}</div></div>
        <div><div className="eyebrow" style={{marginBottom:9}}>{tr(lang,'Payment','পেমেন্ট')}</div>
          <b style={{fontSize:17}}>{tr(lang,'Cash on Delivery','ক্যাশ অন ডেলিভারি')}</b><div style={{color:'var(--muted)',lineHeight:1.75,marginTop:5}}>{tr(lang,'Source:','উৎস:')} {sourceName(lang,o.source)}{o.coupon?<> · {tr(lang,'Coupon','কুপন')} {o.coupon}</>:''}<br/>{tr(lang,'No advance needed','অগ্রিম লাগবে না')}</div></div>
      </div>
      <div style={{overflowX:'auto'}}><table>
        <thead><tr><th>{tr(lang,'Saree','শাড়ি')}</th><th>{tr(lang,'Qty','পরিমাণ')}</th><th>{tr(lang,'Unit Price','একক দাম')}</th><th style={{textAlign:'right'}}>{tr(lang,'Amount','মোট')}</th></tr></thead>
        <tbody>{o.items.map((i,j)=><tr key={j}><td><div style={{display:'flex',gap:12,alignItems:'center'}}>
          {i.img&&<img src={i.img} alt="" style={{width:44,height:57,objectFit:'cover',objectPosition:'center 18%'}}/>}
          <span><b>{i.name}</b><div style={{color:'var(--muted)',fontSize:12.5}}>{i.sku} · {i.color}</div></span></div></td>
          <td>{i.qty}</td><td>{i.price!=null?fmtTk(i.price):tr(lang,'Price on request','দাম জানতে যোগাযোগ করুন')}</td><td style={{textAlign:'right',fontWeight:800}}>{i.price!=null?fmtTk(i.price*i.qty):'—'}</td></tr>)}</tbody>
      </table></div>
      <div style={{marginLeft:'auto',maxWidth:360,display:'grid',gap:9,marginTop:22,fontSize:15}}>
        <div style={{display:'flex',justifyContent:'space-between'}}><span>{tr(lang,'Subtotal','উপমোট')}</span><b>{t.subtotal!=null?fmtTk(t.subtotal):tr(lang,'Price on request','দাম জানতে যোগাযোগ করুন')}</b></div>
        <div style={{display:'flex',justifyContent:'space-between'}}><span>{tr(lang,'Delivery charge','ডেলিভারি চার্জ')}</span><b>{fmtTk(t.delivery)}</b></div>
        {t.discount>0&&<div style={{display:'flex',justifyContent:'space-between',color:'var(--green)'}}><span>{tr(lang,'Discount','ছাড়')}</span><b>−{fmtTk(t.discount)}</b></div>}
        <div style={{display:'flex',justifyContent:'space-between',borderTop:'2px solid var(--ink)',paddingTop:12,fontSize:19}}><span><b>{tr(lang,'Total Payable (COD)','সর্বমোট (COD)')}</b></span><b>{t.total!=null?fmtTk(t.total):tr(lang,'On WhatsApp','WhatsApp-এ')}</b></div>
      </div>
      <p style={{color:'var(--muted)',lineHeight:1.8,marginTop:30,fontSize:14}}>{codText(lang,st)}<br/>{tr(lang,'Thank you for trusting Classy Saree World. For exchange, message us on WhatsApp.','Classy Saree World-এর উপর আস্থা রাখার জন্য ধন্যবাদ। এক্সচেঞ্জের জন্য WhatsApp-এ মেসেজ করুন।')}</p>
      <div style={{display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:12,borderTop:'1px solid var(--line)',marginTop:28,paddingTop:18,fontSize:12.5,color:'var(--muted)'}}>
        <span>{tr(lang,'Track anytime: /track · phone or','যেকোনো সময় ট্র্যাক করুন: /track · ফোন বা')} {o.id}</span><span>{tr(lang,'Design and Developed by Mohammad Rafi Khan','ডিজাইন ও ডেভেলপমেন্ট: Mohammad Rafi Khan')}</span></div>
    </article>
  </main>);
}
