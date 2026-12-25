'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {ShoppingBag,MessageCircle,Heart,Minus,Plus,Truck,RefreshCcw,Store,ShieldCheck,ChevronDown,Share2,Check,X,Star} from 'lucide-react';
import {wa,detail,swatch} from '../lib/catalog';
import {useShop,ProductCard,prodName,colorName,badgeName} from './Chrome';
import {useLang,tr,colName} from '../lib/lang';

const VIEWS=[{label:'Full drape',bn:'পুরো ড্রেপ',pos:'top center',scale:1},{label:'Border detail',bn:'পাড়ের বিস্তারিত',pos:'bottom center',scale:1.7},{label:'Anchal detail',bn:'আঁচলের বিস্তারিত',pos:'center 22%',scale:1.7},{label:'Fabric close-up',bn:'কাপড় কাছ থেকে',pos:'center 55%',scale:2.1}];
const DETAIL_BN={
 'Boutique Party':{fabric:'প্রিমিয়াম বুটিক পার্টি কাপড়, সমৃদ্ধ বুনন/এমব্রয়ডারি ফিনিশ',occasion:'পার্টি, রিসেপশন, সন্ধ্যার অনুষ্ঠান',blouse:'ম্যাচিং ব্লাউজ পিসসহ (হোয়াটসঅ্যাপে নিশ্চিত করুন)',work:'বিস্তারিত পাড় ও আঁচলসহ বুটিক ফিনিশিং'},
 'Katan Gadwal':{fabric:'কাতান সিল্ক-ব্লেন্ড গাদোয়াল বুনন',occasion:'বিয়ে, হলুদ, উৎসব ও আনুষ্ঠানিক পোশাক',blouse:'কনট্রাস্ট/ম্যাচিং ব্লাউজ পিস (হোয়াটসঅ্যাপে নিশ্চিত করুন)',work:'ঐতিহ্যবাহী গাদোয়াল পাড়, সমৃদ্ধ জরি-লুক আঁচল'},
 'Boutique Khaddi':{fabric:'নরম খাদ্দি বুনন, আরামদায়ক ড্রেপ',occasion:'প্রতিদিনের সৌন্দর্য, অফিস, ছোট আয়োজন',blouse:'ম্যাচিং ব্লাউজ পিসসহ (হোয়াটসঅ্যাপে নিশ্চিত করুন)',work:'বোনা পাড়সহ খাদ্দি টেক্সচার'},
 'Premium Imported':{fabric:'আসল ইমপোর্টেড প্রিমিয়াম কাপড়',occasion:'বিশেষ অনুষ্ঠান ও প্রিমিয়াম উপহার',blouse:'ডিজাইন অনুযায়ী ব্লাউজ পিস (হোয়াটসঅ্যাপে নিশ্চিত করুন)',work:'ইমপোর্টেড ফিনিশিং, সমৃদ্ধ রঙ ও ফল'},
 'Budget Party':{fabric:'উৎসবের ঝলকসহ পার্টি কাপড়',occasion:'সাশ্রয়ী বাজেটে পার্টি ও উৎসব',blouse:'ম্যাচিং ব্লাউজ পিসসহ (হোয়াটসঅ্যাপে নিশ্চিত করুন)',work:'পার্টির জন্য প্রস্তুত ড্রেপসহ উৎসবের পাড়'},
 'Wedding & Festive':{fabric:'কনের মতো ফলসহ সমৃদ্ধ উৎসবের কাপড়',occasion:'বিয়ে, রিসেপশন, ঈদ ও বড় উৎসব',blouse:'ডিজাইন অনুযায়ী ব্লাউজ পিস (হোয়াটসঅ্যাপে নিশ্চিত করুন)',work:'ভারী উৎসবের পাড় ও আকর্ষণীয় আঁচল'},
};

export default function ProductView({p,similar}){
  const lang=useLang();
  const {addCart,wish,toggleWish,setCartOpen}=useShop();
  const [view,setView]=useState(0);const [qty,setQty]=useState(1);const [zoom,setZoom]=useState(false);
  const [openAcc,setOpenAcc]=useState(0);const [price,setPrice]=useState(p.price||null);const [media,setMedia]=useState({img:p.img,video:p.video||''});const [inactive,setInactive]=useState([]);useEffect(()=>{try{const adm=JSON.parse(localStorage.getItem('csw-products')||'[]');setInactive(adm.filter(x=>x.active===false).map(x=>x.id));const a=(JSON.parse(localStorage.getItem('csw-products')||'[]')).find(x=>x.id===p.id);if(a){if(a.price!=null&&a.price!=='')setPrice(Number(a.price));setMedia({img:a.img||p.img,video:a.video||''})}}catch{}},[p.id]);const [copied,setCopied]=useState(false);
  const d=lang==='bn'?(DETAIL_BN[p.collection]||DETAIL_BN['Premium Imported']):detail(p);const wished=wish.includes(p.id);
  const msg=lang==='bn'
    ?`আসসালামু আলাইকুম! আমি এই শাড়িটি চাই:\n${prodName(lang,p)} (${p.sku})\nকালেকশন: ${colName(lang,p.collection)} · রঙ: ${colorName(lang,p.color)}\nপরিমাণ: ${qty}\nদাম ও ডেলিভারি চার্জ জানাবেন।`
    :`Assalamu alaikum! I want this saree:\n${p.name} (${p.sku})\nCollection: ${p.collection} · Colour: ${p.color}\nQuantity: ${qty}\nPlease tell me the price & delivery charge.`;
  const share=async()=>{try{await navigator.clipboard.writeText(window.location.href);setCopied(true);setTimeout(()=>setCopied(false),2000)}catch{}};
  const accs=[
    [tr(lang,'Product details','পণ্যের বিবরণ'),lang==='bn'
      ?`${d.fabric}। ${d.work}। রঙ: ${colorName(lang,p.color)}। শাড়ির দৈর্ঘ্য প্রায় ৫.৫–৬.৫ মিটার, ${d.blouse}। ছবির ঠিক এই শাড়িটির জন্য হোয়াটসঅ্যাপে ${p.sku} কোডটি বলুন।`
      :`${d.fabric}. ${d.work}. Colour: ${p.color}. Length approx. 5.5–6.5 metres with ${d.blouse.toLowerCase()}. Quote ${p.sku} on WhatsApp for the exact piece.`],
    [tr(lang,'Delivery & payment','ডেলিভারি ও পেমেন্ট'),tr(lang,'Cash on delivery nationwide — no advance. Total confirmed before dispatch.','সারা দেশে ক্যাশ অন ডেলিভারি — অগ্রিম লাগবে না। পাঠানোর আগে মোট টাকা নিশ্চিত করা হয়।')],
    [tr(lang,'Exchange promise','এক্সচেঞ্জের প্রতিশ্রুতি'),tr(lang,'Not right? Message us on WhatsApp. Keep it unused with tags.','পছন্দ না হলে হোয়াটসঅ্যাপে জানান। ট্যাগসহ অব্যবহৃত রাখুন।')],
    [tr(lang,'Wholesale','পাইকারি'),tr(lang,'Trade price for shops — WhatsApp your shop, district and quantity.','দোকানের জন্য পাইকারি দাম — দোকান, জেলা ও পরিমাণ হোয়াটসঅ্যাপে পাঠান।')],
  ];
  const trust=[
    [Truck,tr(lang,'Cash on delivery, nationwide','সারা দেশে ক্যাশ অন ডেলিভারি'),tr(lang,'Pay at your door.','দরজায় পেয়ে টাকা দিন।')],
    [RefreshCcw,tr(lang,'Exchange support','এক্সচেঞ্জ সাপোর্ট'),tr(lang,'Message us on WhatsApp.','হোয়াটসঅ্যাপে জানান।')],
    [Store,tr(lang,'Mirpur 10 showroom','মিরপুর ১০ শোরুম'),tr(lang,'Metro Pillar 242, BFC Building, Lift 12.','মেট্রো পিলার ২৪২, বিএফসি বিল্ডিং, লিফট ১২।')],
    [ShieldCheck,tr(lang,'Authentic imported','আসল ইমপোর্টেড'),tr(lang,'Retail & wholesale.','খুচরা ও পাইকারি।')],
  ];
  return(<main className="wrap">
    <nav className="crumbs"><Link href="/">{tr(lang,'Home','হোম')}</Link><span>/</span><Link href="/#shop">{tr(lang,'Shop','শপ')}</Link><span>/</span>
      <Link href="/#shop">{colName(lang,p.collection)}</Link><span>/</span><span style={{color:'var(--ink)',fontWeight:700}}>{prodName(lang,p)} · {p.sku}</span></nav>

    <section className="pdp">
      <div className="gallery">
        <div className="gmain" onClick={()=>setZoom(true)}>
          <img src={media.img} alt={`${prodName(lang,p)} ${colorName(lang,p.color)} ${p.sku} — ${tr(lang,VIEWS[view].label,VIEWS[view].bn)}`}
            style={{objectPosition:VIEWS[view].pos,transform:`scale(${VIEWS[view].scale})`}}/>
          {p.badge&&<span className="badge">{badgeName(lang,p.badge)}</span>}
          <span style={{position:'absolute',bottom:14,right:14,background:'rgba(255,255,255,.94)',fontSize:11.5,fontWeight:800,letterSpacing:'.1em',textTransform:'uppercase',padding:'7px 12px'}}>{tr(lang,VIEWS[view].label,VIEWS[view].bn)} · {tr(lang,'Tap to zoom','জুম করতে ট্যাপ করুন')}</span>
        </div>
        <div className="gthumbs">{VIEWS.map((v,i)=>(
          <button key={v.label} className={view===i?'on':''} onClick={()=>setView(i)} aria-label={tr(lang,v.label,v.bn)}>
            <img src={media.img} alt="" style={{objectPosition:v.pos,transform:`scale(${v.scale})`}}/></button>))}
        </div>
        {media.video&&<video src={media.video} controls playsInline poster={media.img} style={{width:'100%',aspectRatio:'4/5',objectFit:'cover',background:'#000',marginTop:14}}/>}
        <p style={{fontSize:13,color:'var(--muted)',marginTop:12,lineHeight:1.6}}>{tr(lang,'Real photo. Colour may vary slightly by screen.','আসল ছবি। স্ক্রিন অনুযায়ী রঙ সামান্য ভিন্ন হতে পারে।')}</p>
      </div>

      <div>
        <div className="eyebrow">{colName(lang,p.collection)}{lang==='en'?' Collection':' কালেকশন'}</div>
        <h1 style={{fontSize:'clamp(32px,4.4vw,48px)',lineHeight:1.12,margin:'12px 0 10px'}}>{prodName(lang,p)}</h1>
        <div style={{display:'flex',gap:14,flexWrap:'wrap',alignItems:'center',fontSize:13.5,color:'var(--muted)',fontWeight:700}}>
          <span>SKU: {p.sku}</span><span>·</span>
          <span style={{color:p.stock<=5?'#9b1b30':'var(--green)'}}>{p.stock<=5?tr(lang,`Only ${p.stock} pieces left`,`মাত্র ${p.stock}টি বাকি`):tr(lang,'In stock','স্টকে আছে')}</span><span>·</span>
          <span style={{display:'inline-flex',gap:2,color:'var(--gold)',alignItems:'center'}}>{Array(5).fill(0).map((_,i)=><Star key={i} size={14} fill="var(--gold)"/>)}<span style={{color:'var(--muted)',marginLeft:5}}>{tr(lang,'190K community','১৯০ হাজার সদস্যের পরিবার')}</span></span>
        </div>

        <div style={{borderTop:'1px solid var(--line)',borderBottom:'1px solid var(--line)',padding:'20px 0',margin:'22px 0'}}>
          <div style={{display:'flex',alignItems:'baseline',gap:14,flexWrap:'wrap'}}>
            <span className="serif" style={{fontSize:30,fontWeight:700}}>{price?("৳"+Number(price).toLocaleString()):tr(lang,'Price on request','দাম জানতে যোগাযোগ করুন')}</span>
            <span style={{background:'var(--cream)',padding:'6px 12px',fontSize:12,fontWeight:800,letterSpacing:'.08em',textTransform:'uppercase'}}>{tr(lang,'Cash on Delivery','ক্যাশ অন ডেলিভারি')}</span>
          </div>
          <p style={{color:'var(--muted)',lineHeight:1.7,marginTop:10,fontSize:15}}>{tr(lang,'No advance — pay on delivery. Wholesale price on WhatsApp.','অগ্রিম লাগবে না — ডেলিভারিতে টাকা দিন। পাইকারি দাম হোয়াটসঅ্যাপে।')}</p>
        </div>

        <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:20}}>
          <span style={{fontSize:12,fontWeight:800,letterSpacing:'.12em',textTransform:'uppercase'}}>{tr(lang,'Colour','রঙ')}</span>
          <span style={{width:26,height:26,borderRadius:'50%',background:swatch(p.color),border:'2px solid #fff',boxShadow:'0 0 0 1.5px var(--ink)',display:'inline-block'}}/>
          <b>{colorName(lang,p.color)}</b>
          <button onClick={share} style={{marginLeft:'auto',display:'inline-flex',gap:7,alignItems:'center',fontWeight:800,fontSize:13.5,color:'var(--gold)'}}>
            {copied?<Check size={16}/>:<Share2 size={16}/>} {copied?tr(lang,'Link copied','লিংক কপি হয়েছে'):tr(lang,'Share','শেয়ার করুন')}</button>
        </div>

        <div style={{display:'flex',gap:12,flexWrap:'wrap',alignItems:'stretch'}}>
          <div style={{display:'flex',alignItems:'center',border:'1px solid var(--ink)'}}>
            <button aria-label={tr(lang,'Decrease quantity','পরিমাণ কমান')} style={{width:46,height:'100%',display:'grid',placeItems:'center'}} onClick={()=>setQty(q=>Math.max(1,q-1))}><Minus size={16}/></button>
            <b style={{minWidth:30,textAlign:'center'}}>{qty}</b>
            <button aria-label={tr(lang,'Increase quantity','পরিমাণ বাড়ান')} style={{width:46,height:'100%',display:'grid',placeItems:'center'}} onClick={()=>setQty(q=>Math.min(p.stock,q+1))}><Plus size={16}/></button>
          </div>
          <button className="btn btn-black" style={{flex:1,minWidth:180}} onClick={()=>addCart(p,qty)}><ShoppingBag size={17}/> {tr(lang,'Add to Bag','ব্যাগে যোগ করুন')}</button>
          <button className={`iconbtn wishbtn ${wished?'on':''}`} aria-label={tr(lang,'Wishlist','পছন্দের তালিকা')} aria-pressed={wished} onClick={()=>toggleWish(p.id)} style={{width:52,height:52}}>
            <span className="heartwrap"><Heart size={20} className="heart-outline"/><Heart size={20} className="heart-fill" fill="#9b1b30" color="#9b1b30"/></span></button>
        </div>
        <div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:12}}>
          <a className="btn btn-wa" style={{flex:1,minWidth:200}} href={wa(msg)} target="_blank" rel="noreferrer"><MessageCircle size={17}/> {tr(lang,'Order on WhatsApp','হোয়াটসঅ্যাপে অর্ডার করুন')}</a>
          <button className="btn btn-line" style={{flex:1,minWidth:200}} onClick={()=>{addCart(p,qty,false);setCartOpen(true)}}>{tr(lang,'Buy Now · COD','এখনই কিনুন · ক্যাশ অন ডেলিভারি')}</button>
        </div>

        <div style={{marginTop:26}}>
          {trust.map(([Icon,t,s])=>(
            <div className="trustrow" key={t}><Icon size={21} color="var(--gold)" style={{flex:'none',marginTop:2}}/>
              <span><b>{t}</b><br/><span style={{color:'var(--muted)'}}>{s}</span></span></div>))}
        </div>

        <div className="spec" style={{marginTop:26}}>
          <div><b>{tr(lang,'Fabric','কাপড়')}</b>{d.fabric}</div><div><b>{tr(lang,'Work / Border','কাজ / পাড়')}</b>{d.work}</div>
          <div><b>{tr(lang,'Blouse piece','ব্লাউজ পিস')}</b>{d.blouse}</div><div><b>{tr(lang,'Best for','উপযোগী')}</b>{d.occasion}</div>
          <div><b>{tr(lang,'Colour','রঙ')}</b>{colorName(lang,p.color)}</div><div><b>{tr(lang,'Availability','পাওয়া যাবে')}</b>{lang==='bn'?`${p.stock}টি · খুচরা ও পাইকারি`:`${p.stock} pcs · Retail & wholesale`}</div>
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
        <div className="eyebrow">{tr(lang,'Complete Your Look','আপনার লুক সম্পূর্ণ করুন')}</div>
        <h2 style={{fontSize:'clamp(28px,4vw,42px)',marginTop:10}}>{tr(lang,'You may also like','আরও পছন্দ হতে পারে')}</h2>
      </div>
      <div className="pgrid">{similar.filter(x=>!inactive.includes(x.id)).map(s=><ProductCard key={s.id} p={s}/>)}</div>
      <div style={{textAlign:'center',marginTop:40}}><Link className="btn btn-line" href="/#shop">{tr(lang,'View All Sarees','সব শাড়ি দেখুন')}</Link></div>
    </section>

    <div className="stickybuy">
      <button className="btn btn-black" onClick={()=>addCart(p,qty)}><ShoppingBag size={16}/> {tr(lang,'Add to Bag','ব্যাগে যোগ করুন')}</button>
      <a className="btn btn-wa" href={wa(msg)} target="_blank" rel="noreferrer"><MessageCircle size={16}/> {tr(lang,'WhatsApp Order','হোয়াটসঅ্যাপে অর্ডার')}</a>
    </div>

    {zoom&&<div className="lightbox" onClick={()=>setZoom(false)}>
      <button aria-label={tr(lang,'Close zoom','জুম বন্ধ করুন')} style={{position:'absolute',top:18,right:18,color:'#fff'}}><X size={30}/></button>
      <img src={media.img} alt={`${prodName(lang,p)} ${p.sku}`}/></div>}
  </main>);
}
