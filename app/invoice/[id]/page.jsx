'use client';
import {useEffect,useState} from 'react';
import {Printer,Download,MessageCircle,ArrowLeft} from 'lucide-react';
import {findOrders,orderTotals,fmtTk,getSettings} from '../../../lib/csw-store';

export default function Invoice({params}){
  const [o,setO]=useState(undefined);const st=getSettings();const isNew=typeof window!=='undefined'&&new URLSearchParams(window.location.search).get('new')==='1';
  useEffect(()=>{setO(findOrders(decodeURIComponent(params.id))[0]||null)},[params.id]);
  const download=()=>{if(!o)return;const t=orderTotals(o);
    const rows=o.items.map(i=>`<tr><td>${i.name}<br><small>${i.sku} · ${i.color||''}</small></td><td>${i.qty}</td><td>${i.price!=null?'৳'+Number(i.price).toLocaleString():'Price on request'}</td><td>${i.price!=null?'৳'+(i.price*i.qty).toLocaleString():'—'}</td></tr>`).join('');
    const html=`<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${o.id}</title><style>body{font-family:Georgia,serif;max-width:760px;margin:40px auto;padding:0 24px;color:#171310}table{width:100%;border-collapse:collapse;margin:20px 0}th,td{border-bottom:1px solid #e4dac6;padding:11px;text-align:left}.r{text-align:right}</style></head><body><h1>Classy Saree World</h1><p>Stay stylish · Stay new<br>${st.address}<br>WhatsApp +${st.whatsapp} · Mobile ${st.mobile}</p><h2>Invoice ${o.id}</h2><p>${new Date(o.at).toLocaleString()} · Status: ${o.status}<br><b>${o.name}</b> · ${o.phone}<br>${o.address} (${o.area})</p><table><tr><th>Saree</th><th>Qty</th><th>Price</th><th>Amount</th></tr>${rows}</table><p class="r">Delivery: ৳${t.delivery.toLocaleString()}${t.discount?`<br>Discount: −৳${t.discount.toLocaleString()}`:''}<br><b>Total (COD): ${t.total!=null?'৳'+t.total.toLocaleString():'Confirmed on WhatsApp'}</b></p><p>${st.codNote}</p><p>Design and Developed by Mohammad Rafi Khan</p></body></html>`;
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download=`invoice-${o.id}.html`;a.click();};
  if(o===undefined)return(<main className="wrap" style={{padding:'60px 24px'}}>Loading invoice…</main>);
  if(!o)return(<main className="wrap" style={{padding:'60px 24px',maxWidth:760}}><h1 className="serif" style={{fontSize:36,marginBottom:14}}>Invoice not found</h1>
    <p style={{color:'var(--muted)',lineHeight:1.75,marginBottom:22}}>Order ID ta check korun, othoba phone number diye track korun.</p>
    <a className="btn btn-black" href="/track">Track Order</a></main>);
  const t=orderTotals(o);
  return(<main className="wrap" style={{padding:'36px 24px 90px',maxWidth:860}}>
    <style>{`@media print{.no-print{display:none!important}body{padding:0!important}.announce,.sitehead,footer,.mobilenav,.iris-launch{display:none!important}main{padding:0!important}}`}</style>
    {isNew&&<div className="no-print" style={{background:'#eaf7ee',border:'1px solid #bfe6cc',padding:'16px 20px',marginBottom:18,fontWeight:700,lineHeight:1.6}}>🎉 Order placed successfully! Apnar invoice automatically generate hoye geche — print, save PDF othoba download kore rakhun. Phone number ba Order ID diye jekono somoy track korte parben.</div>}<div className="no-print" style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:22}}>
      <a className="btn btn-line" href={`/track?q=${o.id}`}><ArrowLeft size={16}/> Track Order</a>
      <button className="btn btn-black" onClick={()=>window.print()}><Printer size={16}/> Print / Save PDF</button>
      <button className="btn btn-line" onClick={download}><Download size={16}/> Download Invoice</button>
      <a className="btn btn-wa" target="_blank" rel="noreferrer" href={`https://wa.me/${st.whatsapp}?text=${encodeURIComponent('Assalamu alaikum! Amar invoice: '+o.id)}`}><MessageCircle size={16}/> WhatsApp</a>
    </div>
    <article style={{background:'#fff',border:'1px solid var(--line)',padding:'clamp(24px,5vw,52px)',boxShadow:'0 24px 60px rgba(60,40,5,.08)'}}>
      <div style={{display:'flex',justifyContent:'space-between',gap:20,flexWrap:'wrap',borderBottom:'3px double var(--gold)',paddingBottom:24}}>
        <div style={{display:'flex',gap:16,alignItems:'center'}}>
          <img src="/brand/logo.jpg" alt="Classy Saree World" style={{width:76,height:76,borderRadius:'50%',objectFit:'cover',border:'2px solid var(--gold)'}}/>
          <div><div className="serif" style={{fontSize:30,fontWeight:700,lineHeight:1.1}}>Classy Saree World</div>
          <div style={{letterSpacing:'.26em',textTransform:'uppercase',fontSize:10.5,color:'var(--gold)',fontWeight:800,marginTop:5}}>Stay stylish · Stay new</div></div>
        </div>
        <div style={{textAlign:'right'}}><div className="eyebrow">Invoice</div>
          <div className="serif" style={{fontSize:24,fontWeight:700,marginTop:6}}>{o.id}</div>
          <div style={{color:'var(--muted)',fontSize:13,marginTop:4}}>{new Date(o.at).toLocaleString()}</div>
          <div style={{fontWeight:800,fontSize:12.5,letterSpacing:'.08em',textTransform:'uppercase',marginTop:6}}>{o.status}</div></div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))',gap:24,margin:'26px 0'}}>
        <div><div className="eyebrow" style={{marginBottom:9}}>Billed / Deliver To</div>
          <b style={{fontSize:17}}>{o.name}</b><div style={{color:'var(--muted)',lineHeight:1.75,marginTop:5}}>{o.phone}<br/>{o.address}<br/>{o.area}</div></div>
        <div><div className="eyebrow" style={{marginBottom:9}}>From</div>
          <b style={{fontSize:17}}>Classy Saree World</b><div style={{color:'var(--muted)',lineHeight:1.75,marginTop:5}}>{st.address}<br/>WhatsApp +{st.whatsapp}<br/>Mobile {st.mobile}</div></div>
        <div><div className="eyebrow" style={{marginBottom:9}}>Payment</div>
          <b style={{fontSize:17}}>Cash on Delivery</b><div style={{color:'var(--muted)',lineHeight:1.75,marginTop:5}}>Source: {o.source||'Website'}{o.coupon?<> · Coupon {o.coupon}</>:''}<br/>No advance needed</div></div>
      </div>
      <div style={{overflowX:'auto'}}><table>
        <thead><tr><th>Saree</th><th>Qty</th><th>Unit Price</th><th style={{textAlign:'right'}}>Amount</th></tr></thead>
        <tbody>{o.items.map((i,j)=><tr key={j}><td><div style={{display:'flex',gap:12,alignItems:'center'}}>
          {i.img&&<img src={i.img} alt="" style={{width:44,height:57,objectFit:'cover',objectPosition:'top'}}/>}
          <span><b>{i.name}</b><div style={{color:'var(--muted)',fontSize:12.5}}>{i.sku} · {i.color}</div></span></div></td>
          <td>{i.qty}</td><td>{fmtTk(i.price)}</td><td style={{textAlign:'right',fontWeight:800}}>{i.price!=null?fmtTk(i.price*i.qty):'—'}</td></tr>)}</tbody>
      </table></div>
      <div style={{marginLeft:'auto',maxWidth:360,display:'grid',gap:9,marginTop:22,fontSize:15}}>
        <div style={{display:'flex',justifyContent:'space-between'}}><span>Subtotal</span><b>{t.subtotal!=null?fmtTk(t.subtotal):'Price on request'}</b></div>
        <div style={{display:'flex',justifyContent:'space-between'}}><span>Delivery charge</span><b>{fmtTk(t.delivery)}</b></div>
        {t.discount>0&&<div style={{display:'flex',justifyContent:'space-between',color:'var(--green)'}}><span>Discount</span><b>−{fmtTk(t.discount)}</b></div>}
        <div style={{display:'flex',justifyContent:'space-between',borderTop:'2px solid var(--ink)',paddingTop:12,fontSize:19}}><span><b>Total Payable (COD)</b></span><b>{t.total!=null?fmtTk(t.total):'On WhatsApp'}</b></div>
      </div>
      <p style={{color:'var(--muted)',lineHeight:1.8,marginTop:30,fontSize:14}}>{st.codNote}<br/>ধন্যবাদ, Mam 🌸 — Classy Saree World-er upor astha rakhar jonno. Exchange niye jekono proyojone WhatsApp korun.</p>
      <div style={{display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:12,borderTop:'1px solid var(--line)',marginTop:28,paddingTop:18,fontSize:12.5,color:'var(--muted)'}}>
        <span>Track anytime: /track · phone or {o.id}</span><span>Design and Developed by Mohammad Rafi Khan</span></div>
    </article>
  </main>);
}
