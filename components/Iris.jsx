'use client';
import {useEffect,useRef,useState} from 'react';
import {Sparkles,X,Send,Mic,Volume2,MessageCircle} from 'lucide-react';
import products from '../data/products.json';

const WA='8801334996622';
const waLink=(t)=>`https://wa.me/${WA}?text=${encodeURIComponent(t)}`;

// Iris recipe reuse: persona + adapter over the live catalog (Classy Saree World).
// Grounded answers only from catalog records; price/stock truth never invented.
function answer(q){
  const s=q.toLowerCase();
  const byCol=(c)=>products.filter(p=>p.collection.toLowerCase().includes(c));
  const list=(arr)=>arr.slice(0,4).map(p=>`• ${p.name} (${p.sku}) — price on request`).join('\n');
  if(/wholesale|পাইকারি|bulk|resell|business/.test(s)) return `Yes! Classy Saree World is an authentic imported saree retailer AND wholesaler. 🤝\n\nFor wholesale rates & minimum quantity, message us on WhatsApp — we'll send the latest catalogue with trade prices.\n\nTap the WhatsApp button below, or visit our Mirpur 10 showroom.`;
  if(/price|dam|দাম|কত|taka|cost/.test(s)) return `Our saree prices change with every new imported lot, so we confirm the exact price on WhatsApp before you order — no surprises, and Cash on Delivery all over Bangladesh. 💛\n\nTell me which style you like (party, katan, khaddi…) or send a screenshot on WhatsApp for the exact price.`;
  if(/deliver|cod|cash|ডেলিভারি|ক্যাশ/.test(s)) return `We deliver all over Bangladesh with Cash on Delivery — pay only when the saree reaches your hand. 🚚\n\nOrder here on the website, on WhatsApp (${WA}), or visit the Mirpur 10 showroom.`;
  if(/showroom|address|location|mirpur|ঠিকানা|শোরুম|কোথায়/.test(s)) return `Our showroom: Mirpur 10 Metro Station, Metro Pillar No. 242, BFC Restaurant Building, Lift 12, Dhaka. 📍\n\nMobile: 01726245057 · WhatsApp: +${WA}`;
  if(/katan|gadwal/.test(s)) return `Our Katan Gadwal collection is a customer favourite ✨\n\n${list(byCol('katan'))}\n\nWant the price of any of these? Tap WhatsApp with the SKU.`;
  if(/khaddi/.test(s)) return `Boutique Khaddi — soft, premium, perfect for festive wear 🌸\n\n${list(byCol('khaddi'))}`;
  if(/budget|cheap|kom|কম/.test(s)) return `Budget Party sarees — gorgeous look, friendly price 💃\n\n${list(byCol('budget'))}\n\nExact prices on WhatsApp, COD available.`;
  if(/wedding|bridal|বিয়ে|festive|eid|ঈদ/.test(s)) return `For wedding & festive looks, these are stunning 👑\n\n${list(byCol('wedding'))}`;
  if(/party/.test(s)) return `Premium Boutique Party sarees are our signature ✨\n\n${list(byCol('boutique party'))}\n\nShall I show budget party options too?`;
  if(/exchange|return|refund|change/.test(s)) return `If a saree doesn't feel right, talk to us — a recent customer shared that we happily exchanged her saree after she informed us. That's the Classy promise. 💛\n\nMessage us on WhatsApp with your order details.`;
  if(/hello|hi|assalamu|হ্যালো|hey/.test(s)) return `Assalamu alaikum! I'm Iris, your Classy Saree World assistant 🌸\n\nWe have ${products.length} running imported sarees right now — party, katan gadwal, khaddi & more. What occasion are you shopping for?`;
  if(/order|buy|kinbo|কিনবো/.test(s)) return `Ordering is easy:\n1️⃣ Pick a saree & tap "Order on WhatsApp", or add to cart & place a COD order here.\n2️⃣ We confirm price & delivery on WhatsApp.\n3️⃣ Pay cash when it arrives. 🚚`;
  const hits=products.filter(p=>(p.name+' '+p.collection+' '+p.sku).toLowerCase().split(' ').some(w=>w.length>3&&s.includes(w)));
  if(hits.length) return `Here's what matches ✨\n\n${list(hits)}\n\nTap WhatsApp with a SKU for price & order.`;
  return `I'd love to help! We stock ${products.length} running imported sarees — Boutique Party, Katan Gadwal, Boutique Khaddi, Budget Party & Wedding collections. 🌸\n\nAsk me about a style, wholesale, delivery, or our Mirpur 10 showroom.`;
}
const CHIPS=['Party saree dekhao','Wholesale price?','Cash on delivery ache?','Showroom kothay?'];

export default function Iris(){
  const [open,setOpen]=useState(false);
  const [msgs,setMsgs]=useState([{from:'bot',text:`Assalamu alaikum! I'm Iris 🌸\nYour Classy Saree World sales assistant. ${products.length} running imported sarees, COD all over Bangladesh. Ki dhoroner saree khujchen?`}]);
  const [input,setInput]=useState(''); const [typing,setTyping]=useState(false);
  const boxRef=useRef(null);
  useEffect(()=>{boxRef.current?.scrollTo({top:1e6,behavior:'smooth'})},[msgs,typing,open]);
  const send=(text)=>{
    const t=(text||input).trim(); if(!t)return;
    setMsgs(m=>[...m,{from:'me',text:t}]); setInput(''); setTyping(true);
    setTimeout(()=>{setTyping(false);setMsgs(m=>[...m,{from:'bot',text:answer(t)}])},750);
  };
  const speak=()=>{
    const last=[...msgs].reverse().find(m=>m.from==='bot'); if(!last||!window.speechSynthesis)return;
    speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(last.text.replace(/[^\p{L}\p{N} .,!?]/gu,'')); u.rate=1; speechSynthesis.speak(u);
  };
  const listen=()=>{
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition; if(!SR){alert('Voice input is not supported in this browser.');return;}
    const r=new SR(); r.lang='bn-BD'; r.onresult=(e)=>send(e.results[0][0].transcript); r.start();
  };
  if(!open) return(<button className="iris-launch" onClick={()=>setOpen(true)} aria-label="Chat with Iris">
    <span style={{width:38,height:38,borderRadius:'50%',background:'linear-gradient(135deg,#e8c766,#a8841a)',display:'grid',placeItems:'center',color:'#1a1405'}}><Sparkles size={20}/></span>
    Ask Iris</button>);
  return(<div className="iris-panel" role="dialog" aria-label="Iris sales assistant">
    <div style={{background:'var(--black)',color:'#fff',padding:'16px 18px',display:'flex',alignItems:'center',gap:12}}>
      <img src="/brand/logo.jpg" alt="Classy Saree World" style={{width:44,height:44,borderRadius:'50%',objectFit:'cover',border:'2px solid var(--gold)'}}/>
      <div style={{flex:1,minWidth:0}}><div className="serif" style={{fontSize:19,fontWeight:700}}>Iris <span style={{color:'var(--gold2)',fontSize:13}}>· AI Sales Agent</span></div>
      <div style={{fontSize:12.5,opacity:.8,display:'flex',alignItems:'center',gap:6}}><span style={{width:8,height:8,borderRadius:'50%',background:'#2ecc71',animation:'pulseDot 2s infinite'}}/>Classy Saree World · online</div></div>
      <button className="iconbtn" onClick={speak} aria-label="Listen"><Volume2 size={18}/></button>
      <button className="iconbtn" onClick={()=>setOpen(false)} aria-label="Close"><X size={18}/></button>
    </div>
    <div ref={boxRef} style={{flex:1,overflowY:'auto',padding:16,display:'flex',flexDirection:'column',gap:10,background:'#fffdf7'}}>
      {msgs.map((m,i)=><div key={i} className={`msg ${m.from}`}>{m.text}</div>)}
      {typing&&<div className="msg bot">Iris is typing…</div>}
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:4}}>{CHIPS.map(c=><button key={c} className="chip" style={{fontSize:12.5,padding:'7px 13px'}} onClick={()=>send(c)}>{c}</button>)}</div>
    </div>
    <div style={{padding:12,borderTop:'1px solid var(--line)',display:'flex',gap:8,alignItems:'center'}}>
      <button className="iconbtn" onClick={listen} aria-label="Voice input"><Mic size={18}/></button>
      <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Ask about sarees, wholesale, delivery…" style={{borderRadius:999}}/>
      <button className="iconbtn" style={{background:'var(--black)',color:'var(--gold2)'}} onClick={()=>send()} aria-label="Send"><Send size={18}/></button>
    </div>
    <a href={waLink('Assalamu alaikum! I want to know about your sarees.')} target="_blank" rel="noreferrer" style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8,background:'#1faa55',color:'#fff',fontWeight:800,padding:13}}><MessageCircle size={18}/> Continue on WhatsApp</a>
  </div>);
}
