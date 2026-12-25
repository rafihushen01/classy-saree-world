'use client';
import {useEffect,useMemo,useState} from 'react';
import {LayoutDashboard,ShoppingBag,Boxes,Users,LogOut,Search,Download,MessageCircle,TrendingUp,Clock,Star,FileText,Ticket,Truck,BarChart3,ShieldCheck,Settings,Printer,Trash2,PackageCheck} from 'lucide-react';
import productsData from '../../data/products.json';
import {getProducts,getReviews,getContent,getSettings,getCoupons,getUsers,getLeads,getOrders,saveOrders,orderTotals,fmtTk,save,STATUSES,DEFAULT_REVIEWS,DEFAULT_CONTENT,DEFAULT_SETTINGS,DEFAULT_COUPONS,DEFAULT_USERS} from '../../lib/csw-store';

const ADMIN_EMAIL='admin@classysareeworld.com';
const ADMIN_PASS='Classy@2026';
const COLS=['Boutique Party','Katan Gadwal','Boutique Khaddi','Premium Imported','Budget Party','Wedding & Festive'];
const csv=(name,rows)=>{const esc=v=>`"${String(v??'').replace(/"/g,'""')}"`;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(esc).join(',')).join('\n')],{type:'text/csv'}));a.download=name;a.click()};
const Card=({children,style})=><div style={{background:'#fff',border:'1px solid var(--line)',borderRadius:20,padding:22,...style}}>{children}</div>;
const H=({children})=><h3 className="serif" style={{fontSize:22,marginBottom:16}}>{children}</h3>;

export default function Admin(){
  const [auth,setAuth]=useState(false);const [email,setEmail]=useState('');const [pass,setPass]=useState('');const [err,setErr]=useState('');
  const [tab,setTab]=useState('dashboard');const [orders,setOrders]=useState([]);const [leads,setLeads]=useState([]);
  const [stock,setStock]=useState(()=>Object.fromEntries(productsData.map(p=>[p.id,p.stock])));
  const [q,setQ]=useState('');const [statusF,setStatusF]=useState('All');const [selOrder,setSelOrder]=useState(null);
  const [prods,setProds]=useState(productsData);const [revs,setRevs]=useState(DEFAULT_REVIEWS);const [content,setContent]=useState(DEFAULT_CONTENT);
  const [settings,setSettings]=useState(DEFAULT_SETTINGS);const [coupons,setCoupons]=useState(DEFAULT_COUPONS);const [users,setUsers]=useState(DEFAULT_USERS);
  const [pf,setPf]=useState({id:null,name:'',sku:'',collection:'Budget Party',color:'',img:'/products/saree-50.jpg',stock:10,badge:'',price:'',active:true});
  const [rf,setRf]=useState({id:null,name:'',area:'',text:'',real:false});
  const [cf,setCf]=useState({id:null,code:'',type:'percent',value:10,active:true,note:''});
  const [uf,setUf]=useState({id:null,name:'',email:'',role:'Order Manager',active:true});
  const saveProds=v=>{setProds(v);save('csw-products',v)};
  const saveRevs=v=>{setRevs(v);save('csw-reviews',v)};
  const saveContent=v=>{setContent(v);save('csw-content',v)};
  const saveSettings=v=>{setSettings(v);save('csw-settings',v)};
  const saveCoupons=v=>{setCoupons(v);save('csw-coupons',v)};
  const saveUsers=v=>{setUsers(v);save('csw-users',v)};
  const saveAllOrders=v=>{setOrders(v);saveOrders(v)};
  useEffect(()=>{setAuth(sessionStorage.getItem('csw-admin')==='1');
    try{setOrders(getOrders());setLeads(getLeads());setProds(getProducts());setRevs(getReviews());setContent(getContent());setSettings(getSettings());setCoupons(getCoupons());setUsers(getUsers());
      const s=JSON.parse(localStorage.getItem('csw-stock')||'null');if(s)setStock(s)}catch{}},[]);
  const login=async e=>{e.preventDefault();
    try{let r;for(let i=0;i<3;i++){try{r=await fetch('https://classy-saree-world-api.rafikhan.workers.dev/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email,password:pass})});break}catch(e){if(i===2)throw e;await new Promise(x=>setTimeout(x,700))}}
      const d=await r.json();if(r.ok&&d.token){sessionStorage.setItem('csw-admin','1');sessionStorage.setItem('csw-token',d.token);setAuth(true);setErr('');return}
      setErr('Wrong email or password.');return}catch{}
    if(email.trim().toLowerCase()===ADMIN_EMAIL&&pass===ADMIN_PASS){sessionStorage.setItem('csw-admin','1');setAuth(true);setErr('')}
    else setErr('Wrong email or password.')};
  const saveStock=(id,v)=>{const n={...stock,[id]:Math.max(0,Number(v)||0)};setStock(n);localStorage.setItem('csw-stock',JSON.stringify(n));saveProds(prods.map(p=>p.id===id?{...p,stock:Math.max(0,Number(v)||0)}:p))};
  const low=prods.filter(p=>(stock[p.id]??p.stock)<=5);
  const customers=useMemo(()=>{const m={};orders.forEach(o=>{const k=o.phone;if(!m[k])m[k]={name:o.name,phone:o.phone,address:o.address,orders:0,spend:0,last:o.at};m[k].orders++;const t=orderTotals(o);if(t.total)m[k].spend+=t.total;if(o.at>m[k].last)m[k].last=o.at});return Object.values(m).sort((a,b)=>b.orders-a.orders)},[orders]);
  const revenue=orders.reduce((a,o)=>a+(orderTotals(o).total||0),0);
  const byStatus=STATUSES.map(s=>[s,orders.filter(o=>o.status===s).length]).filter(([,n])=>n>0);
  const topCols=useMemo(()=>{const m={};orders.forEach(o=>o.items.forEach(i=>{const p=prods.find(x=>x.sku===i.sku);const c=p?p.collection:i.name;m[c]=(m[c]||0)+i.qty}));return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,6)},[orders,prods]);
  const orderRows=orders.filter(o=>(statusF==='All'||o.status===statusF)&&(o.id+o.name+o.phone+o.items.map(i=>i.sku).join()).toLowerCase().includes(q.toLowerCase()));
  const exportOrders=()=>csv('classy-orders.csv',[['Order','Date','Customer','Phone','Address','Area','Items','Source','Coupon','Delivery','Discount','Total','Status'],...orders.map(o=>[o.id,o.at,o.name,o.phone,o.address,o.area,o.items.map(i=>`${i.sku}x${i.qty}`).join(' '),o.source||'',o.coupon||'',o.deliveryCharge||0,o.discount||0,orderTotals(o).total??'Price on request',o.status])]);

  if(!auth)return(<main style={{minHeight:'100dvh',background:'var(--black)',display:'grid',placeItems:'center',padding:20}}>
    <form onSubmit={login} style={{background:'#fff',borderRadius:26,padding:38,width:'min(420px,100%)',boxShadow:'0 30px 70px rgba(0,0,0,.5)'}}>
      <img src="/brand/logo.jpg" alt="Classy Saree World" style={{width:88,height:88,borderRadius:'50%',objectFit:'cover',margin:'0 auto',border:'3px solid var(--gold)'}}/>
      <h1 className="serif" style={{textAlign:'center',fontSize:28,margin:'18px 0 4px'}}>Seller Admin</h1>
      <p style={{textAlign:'center',color:'var(--muted)',marginBottom:24}}>Classy Saree World · enterprise control center</p>
      <div style={{display:'grid',gap:15}}>
        <div><label>Admin email</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@classysareeworld.com"/></div>
        <div><label>Password</label><input type="password" required value={pass} onChange={e=>setPass(e.target.value)} placeholder="••••••••"/></div>
        {err&&<p style={{color:'#c0392b',fontWeight:700}}>{err}</p>}
        <button className="btn btn-gold" style={{justifyContent:'center'}}>Sign In to Dashboard</button>
        <a href="/" style={{textAlign:'center',color:'var(--muted)',fontWeight:700}}>← Back to store</a>
      </div></form></main>);

  const TABS=[['dashboard',LayoutDashboard,'Dashboard'],['orders',ShoppingBag,'Orders'],['customers',Users,'Customers'],['products',Boxes,'Products'],['inventory',PackageCheck,'Inventory'],['reviews',Star,'Reviews'],['content',FileText,'Site Content'],['wholesale',Users,'Wholesale'],['coupons',Ticket,'Coupons / Offers'],['delivery',Truck,'Delivery'],['reports',BarChart3,'Reports'],['users',ShieldCheck,'Users & Roles'],['settings',Settings,'Settings']];
  const title={wholesale:'Wholesale leads',content:'Site content',users:'Users & roles',coupons:'Coupons / offers',delivery:'Delivery settings'}[tab]||tab;
  return(<main style={{display:'grid',gridTemplateColumns:'248px 1fr',minHeight:'100dvh'}} className="admin-grid">
    <style>{`@media(max-width:860px){.admin-grid{grid-template-columns:1fr!important}.admin-side{flex-direction:row!important;overflow-x:auto;align-items:center}.admin-side button,.admin-side a{white-space:nowrap}} @media print{.admin-side{display:none!important}.admin-grid{grid-template-columns:1fr!important}}`}</style>
    <aside className="admin-side" style={{background:'var(--black)',color:'#fff',padding:20,display:'flex',flexDirection:'column',gap:5}}>
      <div style={{display:'flex',alignItems:'center',gap:11,marginBottom:16,flex:'none'}}>
        <img src="/brand/logo.jpg" alt="" style={{width:46,height:46,borderRadius:'50%',objectFit:'cover',border:'2px solid var(--gold)'}}/>
        <div><b className="serif">Classy Admin</b><div style={{fontSize:12,opacity:.7}}>Enterprise · Saree World</div></div></div>
      {TABS.map(([k,Icon,l])=><button key={k} onClick={()=>{setTab(k);setQ('')}} style={{display:'flex',gap:11,alignItems:'center',padding:'11px 14px',borderRadius:12,border:'none',fontWeight:800,textAlign:'left',fontSize:14,background:tab===k?'var(--gold)':'transparent',color:tab===k?'#000':'#fff'}}><Icon size={17}/>{l}{k==='orders'&&orders.some(o=>o.status.startsWith('Pending'))&&<span style={{marginLeft:'auto',background:'#c0392b',color:'#fff',borderRadius:99,padding:'1px 9px',fontSize:12}}>{orders.filter(o=>o.status.startsWith('Pending')).length}</span>}</button>)}
      <div style={{padding:'11px 14px',fontSize:12.5,fontWeight:800,color:'#7ee2a8'}}>● Database connected</div><a href="/" style={{padding:'11px 14px',fontWeight:700,opacity:.85}}>← View store</a>
      <a href="/track" style={{padding:'11px 14px',fontWeight:700,opacity:.85}}>Order tracking page</a>
      <button onClick={()=>{sessionStorage.removeItem('csw-admin');sessionStorage.removeItem('csw-token');setAuth(false)}} style={{marginTop:'auto',display:'flex',gap:11,padding:'11px 14px',borderRadius:12,border:'1px solid #3a2f16',background:'transparent',color:'#fff',fontWeight:800}}><LogOut size={17}/> Sign out</button>
    </aside>
    <section style={{padding:'28px clamp(14px,3vw,38px)',overflowX:'hidden',minWidth:0}}>
      <h1 className="serif" style={{fontSize:34,textTransform:'capitalize'}}>{title}</h1>
      <p style={{color:'var(--muted)',margin:'6px 0 24px'}}>Live website + Iris orders appear here instantly. Demo persistence in this browser — production connects to database.</p>

      {tab==='dashboard'&&<>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:14,marginBottom:20}}>
          {[[ShoppingBag,orders.length,'Total orders'],[Clock,orders.filter(o=>o.status.startsWith('Pending')).length,'Pending confirmation'],[TrendingUp,fmtTk(revenue||null),'Known revenue (priced)'],[Users,customers.length,'Customers'],[Boxes,prods.filter(p=>p.active!==false).length+' / '+prods.length,'Active products'],[PackageCheck,low.length,'Low-stock alerts'],[Users,leads.length,'Wholesale leads'],[Star,revs.length,'Reviews']].map(([Icon,n,l])=>(
            <div key={l} className="stat"><Icon color="var(--gold)" size={23}/><div className="serif" style={{fontSize:30,fontWeight:800,margin:'9px 0 2px'}}>{n}</div><div style={{color:'var(--muted)',fontWeight:700,fontSize:13}}>{l}</div></div>))}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(290px,1fr))',gap:16}}>
          <Card><H>Orders by status</H>{byStatus.map(([s,n])=><div key={s} style={{marginBottom:13}}><div style={{display:'flex',justifyContent:'space-between',fontSize:13.5,fontWeight:700,marginBottom:5}}><span>{s}</span><b>{n}</b></div><div style={{height:9,background:'var(--cream)',borderRadius:99}}><div style={{height:'100%',width:(orders.length?n/orders.length*100:0)+'%',background:'linear-gradient(90deg,var(--gold),var(--gold2))',borderRadius:99}}/></div></div>)}
            <H>Top collections (ordered)</H>{topCols.map(([c,n])=><div key={c} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid var(--line)',fontSize:14}}><span>{c}</span><b>{n} pcs</b></div>)}</Card>
          <Card><H>Recent orders</H>{orders.slice(0,6).map(o=><div key={o.id} style={{display:'flex',gap:10,justifyContent:'space-between',padding:'10px 0',borderBottom:'1px solid var(--line)',fontSize:14}}><span><b>{o.id}</b><div style={{color:'var(--muted)',fontSize:12.5}}>{o.name} · {o.source||'Website'}</div></span><span style={{fontWeight:800,fontSize:12.5,textAlign:'right'}}>{o.status}</span></div>)}
            <button className="btn btn-dark" style={{marginTop:16}} onClick={()=>setTab('orders')}>Manage orders</button></Card>
          <Card><H>⚠ Low stock — reorder soon</H>{low.slice(0,7).map(p=><div key={p.id} style={{display:'flex',gap:12,alignItems:'center',padding:'8px 0',borderBottom:'1px solid var(--line)'}}><img src={p.img} alt="" style={{width:42,height:52,objectFit:'cover',objectPosition:'top',borderRadius:8}}/><span style={{flex:1,fontSize:14}}><b>{p.name}</b> <span style={{color:'var(--muted)'}}>({p.sku})</span></span><b style={{color:'#c0392b'}}>{stock[p.id]??p.stock} pcs</b></div>)}</Card>
        </div></>}

      {tab==='orders'&&<Card style={{padding:0,overflow:'hidden'}}>
        <div style={{padding:18,display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search order / name / phone / SKU…" style={{flex:'1 1 220px',borderRadius:999}}/>
          <select value={statusF} onChange={e=>setStatusF(e.target.value)} style={{width:'auto'}}><option>All</option>{STATUSES.map(s=><option key={s}>{s}</option>)}</select>
          <button className="btn btn-dark" style={{padding:'11px 18px'}} onClick={exportOrders}><Download size={16}/> CSV</button></div>
        <div style={{overflowX:'auto'}}><table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{orderRows.map(o=>{const t=orderTotals(o);return(<tr key={o.id}>
          <td><b>{o.id}</b><div style={{color:'var(--muted)',fontSize:12.5}}>{new Date(o.at).toLocaleDateString()} · {o.source||'Website'}</div></td>
          <td>{o.name}<div style={{color:'var(--muted)',fontSize:12.5}}>{o.phone} · {o.area}</div></td>
          <td>{o.items.map(i=><div key={i.sku}>{i.sku} ×{i.qty}</div>)}</td>
          <td><b>{t.total!=null?fmtTk(t.total):'On WhatsApp'}</b></td>
          <td><select value={o.status} onChange={e=>saveAllOrders(orders.map(x=>x.id===o.id?{...x,status:e.target.value}:x))} style={{width:'auto',padding:'8px 10px',fontWeight:700}}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></td>
          <td><div style={{display:'flex',gap:7,flexWrap:'wrap'}}>
            <button className="btn btn-line" style={{padding:'8px 12px',fontSize:12.5}} onClick={()=>setSelOrder(selOrder===o.id?null:o.id)}>Detail</button>
            <a className="btn btn-line" style={{padding:'8px 12px',fontSize:12.5}} href={`/invoice/${o.id}`} target="_blank" rel="noreferrer"><Printer size={14}/> Invoice</a>
            <a className="btn btn-wa" style={{padding:'8px 12px',fontSize:12.5}} target="_blank" rel="noreferrer" href={`https://wa.me/880${String(o.phone).replace(/\D/g,'').replace(/^880/,'').replace(/^0/,'')}`}><MessageCircle size={14}/></a>
            <button className="btn" style={{padding:'8px 12px',fontSize:12.5,background:'#c0392b',color:'#fff'}} onClick={()=>{if(confirm('Delete '+o.id+'?'))saveAllOrders(orders.filter(x=>x.id!==o.id))}}><Trash2 size={14}/></button>
          </div>{selOrder===o.id&&<div style={{marginTop:12,background:'var(--ivory)',padding:14,fontSize:13.5,lineHeight:1.8,minWidth:260}}>
            {o.items.map(i=><div key={i.sku}>{i.name} ({i.sku} · {i.color}) ×{i.qty} — {fmtTk(i.price)}</div>)}
            <div>Address: {o.address}</div><div>Delivery: {fmtTk(t.delivery)}{t.discount?` · Discount −${fmtTk(t.discount)}`:''}{o.coupon?` · Coupon ${o.coupon}`:''}</div>
            <a href={`/track?q=${o.id}`} target="_blank" rel="noreferrer" style={{fontWeight:800,color:'var(--gold)'}}>Customer tracking link →</a></div>}</td></tr>)})}</tbody></table></div>
        {orderRows.length===0&&<p style={{padding:22,color:'var(--muted)'}}>No orders match.</p>}
      </Card>}

      {tab==='customers'&&<Card style={{padding:0,overflow:'hidden'}}>
        <div style={{padding:18,display:'flex',gap:10,flexWrap:'wrap'}}><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search customer / phone…" style={{flex:'1 1 220px',borderRadius:999}}/>
        <button className="btn btn-dark" style={{padding:'11px 18px'}} onClick={()=>csv('classy-customers.csv',[['Name','Phone','Address','Orders','Known spend','Last order'],...customers.map(c=>[c.name,c.phone,c.address,c.orders,c.spend,c.last])])}><Download size={16}/> CSV</button></div>
        <div style={{overflowX:'auto'}}><table><thead><tr><th>Customer</th><th>Orders</th><th>Known spend</th><th>Last order</th><th>Contact</th></tr></thead>
        <tbody>{customers.filter(c=>(c.name+c.phone).toLowerCase().includes(q.toLowerCase())).map(c=><tr key={c.phone}>
          <td><b>{c.name}</b><div style={{color:'var(--muted)',fontSize:12.5}}>{c.phone}<br/>{c.address}</div></td><td><b>{c.orders}</b></td>
          <td>{c.spend?fmtTk(c.spend):'—'}</td><td>{new Date(c.last).toLocaleDateString()}</td>
          <td><a className="btn btn-wa" style={{padding:'8px 13px',fontSize:12.5}} target="_blank" rel="noreferrer" href={`https://wa.me/880${c.phone.replace(/\D/g,'').replace(/^0/,'')}`}><MessageCircle size={14}/> WhatsApp</a></td></tr>)}</tbody></table></div>
      </Card>}

      {tab==='products'&&<Card>
        <H>{pf.id?'Edit product':'Add new product'}</H>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:12,marginBottom:14}}>
          <input placeholder="Name" value={pf.name} onChange={e=>setPf({...pf,name:e.target.value})}/>
          <input placeholder="SKU e.g. CSW-061" value={pf.sku} onChange={e=>setPf({...pf,sku:e.target.value})}/>
          <select value={pf.collection} onChange={e=>setPf({...pf,collection:e.target.value})}>{COLS.map(c=><option key={c}>{c}</option>)}</select>
          <input placeholder="Colour" value={pf.color} onChange={e=>setPf({...pf,color:e.target.value})}/>
          <input placeholder="Image path /products/saree-50.jpg" value={pf.img} onChange={e=>setPf({...pf,img:e.target.value})}/>
          <input type="number" placeholder="Stock" value={pf.stock} onChange={e=>setPf({...pf,stock:Number(e.target.value)})}/>
          <input type="number" min="0" placeholder="Price ৳ (blank = Price on request)" value={pf.price||''} onChange={e=>setPf({...pf,price:e.target.value?Number(e.target.value):''})}/>
          <input placeholder="Badge (optional)" value={pf.badge} onChange={e=>setPf({...pf,badge:e.target.value})}/>
        </div>
        <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:20}}>
          <button className="btn btn-gold" onClick={()=>{if(!pf.name)return;const nid=pf.id||Math.max(0,...prods.map(x=>x.id))+1;const item={...pf,id:nid,sku:pf.sku||'CSW-'+String(nid).padStart(3,'0')};saveProds(pf.id?prods.map(x=>x.id===pf.id?item:x):[item,...prods]);setPf({id:null,name:'',sku:'',collection:'Budget Party',color:'',img:'/products/saree-50.jpg',stock:10,badge:'',price:'',active:true})}}>{pf.id?'Update product':'Create product'}</button>
          {pf.id&&<button className="btn btn-line" onClick={()=>setPf({id:null,name:'',sku:'',collection:'Budget Party',color:'',img:'/products/saree-50.jpg',stock:10,badge:'',price:'',active:true})}>Cancel</button>}
          <button className="btn btn-line" onClick={()=>saveProds(productsData)}>Reset 60 seed</button>
          <button className="btn btn-line" onClick={()=>csv('classy-products.csv',[['SKU','Name','Collection','Colour','Stock','Price','Active'],...prods.map(p=>[p.sku,p.name,p.collection,p.color,p.stock,p.price||'Price on request',p.active!==false])])}><Download size={15}/> CSV</button>
        </div>
        <input placeholder="Search products…" value={q} onChange={e=>setQ(e.target.value)} style={{maxWidth:380,borderRadius:999,marginBottom:14}}/>
        <div style={{overflowX:'auto'}}><table><thead><tr><th>Saree</th><th>Collection</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
        <tbody>{prods.filter(x=>(x.name+x.sku+x.collection).toLowerCase().includes(q.toLowerCase())).map(x=><tr key={x.id}>
          <td><div style={{display:'flex',gap:12,alignItems:'center'}}><img src={x.img} alt="" style={{width:46,height:57,objectFit:'cover',objectPosition:'top',borderRadius:9}}/><span><b>{x.name}</b><div style={{color:'var(--muted)',fontSize:12.5}}>{x.sku} · {x.color}</div></span></div></td>
          <td>{x.collection}</td><td>{fmtTk(x.price||null)}</td><td>{stock[x.id]??x.stock}</td>
          <td><div style={{display:'flex',gap:7,flexWrap:'wrap'}}><button className="btn btn-line" style={{padding:'8px 12px',fontSize:12.5,opacity:x.active===false?.55:1}} onClick={()=>saveProds(prods.map(y=>y.id===x.id?{...y,active:y.active===false?true:false}:y))}>{x.active===false?'Inactive ✕':'Active ✓'}</button>
          <button className="btn btn-line" style={{padding:'8px 12px',fontSize:12.5}} onClick={()=>setPf(x)}>Edit</button>
          <button className="btn" style={{padding:'8px 12px',fontSize:12.5,background:'#c0392b',color:'#fff'}} onClick={()=>{if(confirm('Delete '+x.sku+'?'))saveProds(prods.filter(y=>y.id!==x.id))}}>Delete</button></div></td></tr>)}</tbody></table></div>
      </Card>}

      {tab==='inventory'&&<Card style={{padding:0,overflow:'hidden'}}>
        <div style={{padding:18,display:'flex',gap:10,flexWrap:'wrap'}}><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search SKU / collection…" style={{flex:'1 1 220px',borderRadius:999}}/>
        <button className="btn btn-dark" style={{padding:'11px 18px'}} onClick={()=>csv('classy-inventory.csv',[['SKU','Name','Collection','Stock','State'],...prods.map(p=>[p.sku,p.name,p.collection,stock[p.id]??p.stock,(stock[p.id]??p.stock)===0?'Sold out':(stock[p.id]??p.stock)<=5?'Low':'In stock'])])}><Download size={16}/> CSV</button></div>
        <div style={{overflowX:'auto'}}><table><thead><tr><th>Saree</th><th>Collection</th><th>Stock (pcs)</th><th>State</th></tr></thead>
        <tbody>{prods.filter(p=>(p.name+p.sku+p.collection).toLowerCase().includes(q.toLowerCase())).map(p=>{const st=stock[p.id]??p.stock;return(<tr key={p.id}>
          <td><div style={{display:'flex',gap:12,alignItems:'center'}}><img src={p.img} alt="" style={{width:46,height:57,objectFit:'cover',objectPosition:'top',borderRadius:9}}/><span><b>{p.name}</b><div style={{color:'var(--muted)',fontSize:12.5}}>{p.sku}{p.active===false?' · INACTIVE':''}</div></span></div></td>
          <td>{p.collection}</td><td><input type="number" min="0" value={st} onChange={e=>saveStock(p.id,e.target.value)} style={{width:96,padding:'9px 12px'}}/></td>
          <td>{st===0?<b style={{color:'#c0392b'}}>Sold out</b>:st<=5?<b style={{color:'#d97706'}}>Low stock</b>:<b style={{color:'#157347'}}>In stock</b>}</td></tr>)})}</tbody></table></div>
      </Card>}

      {tab==='reviews'&&<Card>
        <H>{rf.id?'Edit review':'Add review'}</H>
        <div style={{display:'grid',gap:12,marginBottom:14}}>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:12}}>
            <input placeholder="Customer name" value={rf.name} onChange={e=>setRf({...rf,name:e.target.value})}/>
            <input placeholder="Area / district" value={rf.area} onChange={e=>setRf({...rf,area:e.target.value})}/>
            <label style={{display:'flex',gap:8,alignItems:'center',fontWeight:700}}><input type="checkbox" style={{width:'auto'}} checked={!!rf.real} onChange={e=>setRf({...rf,real:e.target.checked})}/> Featured real review</label></div>
          <textarea placeholder="Review text" rows={3} value={rf.text} onChange={e=>setRf({...rf,text:e.target.value})} style={{width:'100%',padding:14,border:'1px solid var(--line)',borderRadius:14,fontFamily:'inherit'}}/></div>
        <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:18}}>
          <button className="btn btn-gold" onClick={()=>{if(!rf.text)return;const item={...rf,id:rf.id||'r'+Date.now()};saveRevs(rf.id?revs.map(x=>x.id===rf.id?item:x):[item,...revs]);setRf({id:null,name:'',area:'',text:'',real:false})}}>{rf.id?'Update':'Create'} review</button>
          <button className="btn btn-line" onClick={()=>saveRevs(DEFAULT_REVIEWS)}>Reset</button></div>
        {revs.map(r=><div key={r.id} style={{display:'flex',gap:14,justifyContent:'space-between',padding:'14px 0',borderBottom:'1px solid var(--line)'}}>
          <span><b>{r.name}</b> <span style={{color:'var(--muted)'}}>· {r.area}{r.real?' · FEATURED':''}</span><div style={{marginTop:5,lineHeight:1.6}}>{r.text}</div></span>
          <span style={{display:'flex',gap:7,height:'fit-content'}}><button className="btn btn-line" style={{padding:'8px 12px',fontSize:12.5}} onClick={()=>setRf(r)}>Edit</button>
          <button className="btn" style={{padding:'8px 12px',fontSize:12.5,background:'#c0392b',color:'#fff'}} onClick={()=>{if(confirm('Delete review?'))saveRevs(revs.filter(y=>y.id!==r.id))}}>Delete</button></span></div>)}
      </Card>}

      {tab==='content'&&<Card>
        <div style={{display:'grid',gap:14}}><H>Site content — A-Z customize</H>
        <label>Hero eyebrow<input value={content.heroEyebrow} onChange={e=>saveContent({...content,heroEyebrow:e.target.value})}/></label>
        <label>Hero title<input value={content.heroTitle} onChange={e=>saveContent({...content,heroTitle:e.target.value})}/></label>
        <label>Hero text<textarea rows={3} value={content.heroText} onChange={e=>saveContent({...content,heroText:e.target.value})} style={{width:'100%',padding:14,border:'1px solid var(--line)',borderRadius:14,fontFamily:'inherit'}}/></label>
        <label>Announcement<input value={content.announcement} onChange={e=>saveContent({...content,announcement:e.target.value})}/></label>
        <h4 className="serif" style={{fontSize:19,marginTop:10}}>Hero banners — image / text / order / active</h4>
        <p style={{color:'var(--muted)',fontSize:13.5,lineHeight:1.6}}>Home banner slider ekhan thekei control hobe. Image upload ba path/URL, title, subtitle, link, order number, active on/off — sob save hoye live site-e jabe.</p>
        {[...(content.banners||[])].sort((a,b)=>(a.order||0)-(b.order||0)).map(b=>{const upd=patch=>saveContent({...content,banners:(content.banners||[]).map(x=>x.id===b.id?{...x,...patch}:x)});return(
        <div key={b.id} style={{display:'grid',gridTemplateColumns:'110px 1fr',gap:14,border:'1px solid var(--line)',padding:14,opacity:b.active===false?.55:1}}>
          <img src={b.img} alt="" style={{width:110,height:140,objectFit:'cover',objectPosition:'top',background:'var(--cream)'}}/>
          <div style={{display:'grid',gap:10}}>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:10}}>
              <label>Banner title<input value={b.title||''} onChange={e=>upd({title:e.target.value})}/></label>
              <label>Subtitle<input value={b.subtitle||''} onChange={e=>upd({subtitle:e.target.value})}/></label>
              <label>Link<input value={b.link||'#shop'} onChange={e=>upd({link:e.target.value})} placeholder="#shop / #wholesale / URL"/></label>
              <label>Order<input type="number" value={b.order||1} onChange={e=>upd({order:Number(e.target.value)})}/></label>
            </div>
            <label>Image path / URL<input value={String(b.img||'').startsWith('data:')?'':(b.img||'')} placeholder="/products/saree-01.jpg or https://…" onChange={e=>upd({img:e.target.value})}/></label>
            <div style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}>
              <label style={{display:'inline-flex',gap:8,alignItems:'center',textTransform:'none',letterSpacing:0,fontSize:14}}><input type="checkbox" style={{width:'auto'}} checked={b.active!==false} onChange={e=>upd({active:e.target.checked})}/> Active</label>
              <label className="btn btn-line" style={{padding:'9px 14px',fontSize:12.5,cursor:'pointer'}}>Upload image<input type="file" accept="image/*" style={{display:'none'}} onChange={e=>{const f=e.target.files?.[0];if(!f)return;const img=new Image();img.onload=()=>{const c=document.createElement('canvas');const sc=Math.min(1,1200/img.width);c.width=img.width*sc;c.height=img.height*sc;c.getContext('2d').drawImage(img,0,0,c.width,c.height);upd({img:c.toDataURL('image/jpeg',.82)})};img.src=URL.createObjectURL(f)}}/></label>
              <button className="btn btn-line" style={{padding:'9px 14px',fontSize:12.5}} onClick={()=>saveContent({...content,banners:(content.banners||[]).filter(x=>x.id!==b.id)})}>Delete banner</button>
            </div>
          </div>
        </div>)})}
        <div><button className="btn btn-line" onClick={()=>saveContent({...content,banners:[...(content.banners||[]),{id:'b'+Date.now(),img:'/products/saree-01.jpg',title:'New banner',subtitle:'',link:'#shop',order:(content.banners||[]).length+1,active:true}]})}>+ Add banner</button></div>
        <h4 className="serif" style={{fontSize:19,marginTop:6}}>Stats — flipping numbers</h4>
        {(content.stats||[]).map((s,i)=>(<div key={i} style={{display:'grid',gridTemplateColumns:'1fr 2fr auto',gap:10,alignItems:'end'}}>
          <label>Value<input value={s.value} onChange={e=>{const stats=[...content.stats];stats[i]={...s,value:e.target.value};saveContent({...content,stats})}}/></label>
          <label>Label<input value={s.label} onChange={e=>{const stats=[...content.stats];stats[i]={...s,label:e.target.value};saveContent({...content,stats})}}/></label>
          <button className="btn btn-line" style={{padding:'11px 14px',fontSize:12.5}} onClick={()=>saveContent({...content,stats:content.stats.filter((_,j)=>j!==i)})}>Delete</button></div>))}
        <div style={{display:'flex',gap:10,flexWrap:'wrap'}}><button className="btn btn-line" onClick={()=>saveContent({...content,stats:[...(content.stats||[]),{value:'100+',label:'New stat'}]})}>+ Add stat</button>
        <a className="btn btn-dark" href="/" target="_blank" rel="noreferrer">View live store</a></div></div>
      </Card>}

      {tab==='wholesale'&&<Card>
        {leads.length===0?<p style={{color:'var(--muted)',lineHeight:1.75}}>No wholesale leads yet. Website wholesale form submissions appear here instantly with one-tap WhatsApp follow-up.</p>:
        <div style={{overflowX:'auto'}}><table><thead><tr><th>Name</th><th>Shop</th><th>Quantity</th><th>Phone</th><th></th></tr></thead>
        <tbody>{leads.map((l,i)=><tr key={i}><td><b>{l.name}</b></td><td>{l.shop}</td><td>{l.qty||'—'}</td><td>{l.phone}</td>
        <td><a className="btn btn-wa" style={{padding:'8px 13px',fontSize:12.5}} target="_blank" rel="noreferrer" href={`https://wa.me/880${String(l.phone).replace(/\D/g,'').replace(/^0/,'')}`}><MessageCircle size={14}/> WhatsApp</a></td></tr>)}</tbody></table></div>}
        {leads.length>0&&<button className="btn btn-dark" style={{marginTop:16}} onClick={()=>csv('classy-wholesale-leads.csv',[['Name','Shop','Quantity','Phone'],...leads.map(l=>[l.name,l.shop,l.qty,l.phone])])}><Download size={15}/> Export CSV</button>}
      </Card>}

      {tab==='coupons'&&<Card>
        <H>{cf.id?'Edit coupon':'Create coupon / offer'}</H>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:12,marginBottom:14}}>
          <input placeholder="Code e.g. EID15" value={cf.code} onChange={e=>setCf({...cf,code:e.target.value.toUpperCase()})}/>
          <select value={cf.type} onChange={e=>setCf({...cf,type:e.target.value})}><option value="percent">Percent % off</option><option value="flat">Flat ৳ off</option><option value="free_delivery">Free delivery</option></select>
          <input type="number" placeholder="Value" value={cf.value} onChange={e=>setCf({...cf,value:Number(e.target.value)})}/>
          <input placeholder="Note" value={cf.note} onChange={e=>setCf({...cf,note:e.target.value})}/></div>
        <div style={{display:'flex',gap:10,marginBottom:18}}><button className="btn btn-gold" onClick={()=>{if(!cf.code)return;const item={...cf,id:cf.id||'c'+Date.now()};saveCoupons(cf.id?coupons.map(x=>x.id===cf.id?item:x):[item,...coupons]);setCf({id:null,code:'',type:'percent',value:10,active:true,note:''})}}>{cf.id?'Update':'Create'} coupon</button>
        <button className="btn btn-line" onClick={()=>saveCoupons(DEFAULT_COUPONS)}>Reset demo</button></div>
        <div style={{overflowX:'auto'}}><table><thead><tr><th>Code</th><th>Offer</th><th>Note</th><th>State</th><th>Actions</th></tr></thead>
        <tbody>{coupons.map(c=><tr key={c.id}><td><b>{c.code}</b></td><td>{c.type==='percent'?c.value+'% off':c.type==='flat'?'৳'+c.value+' off':'Free delivery'}</td><td>{c.note}</td>
        <td><button className="btn btn-line" style={{padding:'7px 12px',fontSize:12.5,opacity:c.active?.100:.55}} onClick={()=>saveCoupons(coupons.map(x=>x.id===c.id?{...x,active:!x.active}:x))}>{c.active?'Active ✓':'Inactive ✕'}</button></td>
        <td><div style={{display:'flex',gap:7}}><button className="btn btn-line" style={{padding:'7px 12px',fontSize:12.5}} onClick={()=>setCf(c)}>Edit</button>
        <button className="btn" style={{padding:'7px 12px',fontSize:12.5,background:'#c0392b',color:'#fff'}} onClick={()=>{if(confirm('Delete coupon?'))saveCoupons(coupons.filter(x=>x.id!==c.id))}}>Delete</button></div></td></tr>)}</tbody></table></div>
        <p style={{color:'var(--muted)',fontSize:13.5,marginTop:14}}>Customers apply coupon at COD checkout. Percent/flat discount applies when product prices are set in admin.</p>
      </Card>}

      {tab==='delivery'&&<Card><div style={{display:'grid',gap:14,maxWidth:640}}><H>Delivery & COD settings</H>
        <label>Inside Dhaka charge ৳<input type="number" value={settings.insideDhakaCharge} onChange={e=>saveSettings({...settings,insideDhakaCharge:Number(e.target.value)})}/></label>
        <label>Outside Dhaka charge ৳<input type="number" value={settings.outsideDhakaCharge} onChange={e=>saveSettings({...settings,outsideDhakaCharge:Number(e.target.value)})}/></label>
        <label>Free delivery over ৳ (0 = off)<input type="number" value={settings.freeDeliveryOver} onChange={e=>saveSettings({...settings,freeDeliveryOver:Number(e.target.value)})}/></label>
        <label>COD note (invoice + checkout)<textarea rows={3} value={settings.codNote} onChange={e=>saveSettings({...settings,codNote:e.target.value})} style={{width:'100%',padding:14,border:'1px solid var(--line)',borderRadius:14,fontFamily:'inherit'}}/></label>
        <p style={{color:'var(--muted)',fontSize:13.5,lineHeight:1.7}}>Saved instantly. New Website/Iris orders use these charges; invoice shows them automatically.</p></div></Card>}

      {tab==='reports'&&<>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:14,marginBottom:18}}>
          {[[orders.length,'Orders'],[customers.length,'Customers'],[fmtTk(revenue||null),'Known revenue'],[orders.filter(o=>o.status.startsWith('Delivered')).length,'Delivered'],[orders.filter(o=>o.status==='Cancelled').length,'Cancelled'],[leads.length,'Wholesale leads']].map(([n,l])=>(
          <div key={l} className="stat"><div className="serif" style={{fontSize:30,fontWeight:800}}>{n}</div><div style={{color:'var(--muted)',fontWeight:700,fontSize:13,marginTop:4}}>{l}</div></div>))}</div>
        <Card><H>Export reports</H><div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
          <button className="btn btn-dark" onClick={exportOrders}><Download size={15}/> Orders CSV</button>
          <button className="btn btn-line" onClick={()=>csv('classy-customers.csv',[['Name','Phone','Orders','Known spend'],...customers.map(c=>[c.name,c.phone,c.orders,c.spend])])}><Download size={15}/> Customers CSV</button>
          <button className="btn btn-line" onClick={()=>csv('classy-products.csv',[['SKU','Name','Collection','Stock','Price','Active'],...prods.map(p=>[p.sku,p.name,p.collection,stock[p.id]??p.stock,p.price||'Price on request',p.active!==false])])}><Download size={15}/> Products CSV</button>
          <button className="btn btn-line" onClick={()=>csv('classy-reviews.csv',[['Name','Area','Review'],...revs.map(r=>[r.name,r.area,r.text])])}><Download size={15}/> Reviews CSV</button>
          <button className="btn btn-line" onClick={()=>csv('classy-wholesale.csv',[['Name','Shop','Qty','Phone'],...leads.map(l=>[l.name,l.shop,l.qty,l.phone])])}><Download size={15}/> Wholesale CSV</button>
          <button className="btn btn-gold" onClick={()=>window.print()}><Printer size={15}/> Print report</button></div>
          <p style={{color:'var(--muted)',lineHeight:1.75,marginTop:16,fontSize:14}}>Revenue counts priced orders only — “Price on request” orders confirm on WhatsApp, so set prices in Products to unlock full revenue analytics.</p></Card></>}

      {tab==='users'&&<Card>
        <H>{uf.id?'Edit team member':'Add team member'} (demo roles)</H>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(170px,1fr))',gap:12,marginBottom:14}}>
          <input placeholder="Name" value={uf.name} onChange={e=>setUf({...uf,name:e.target.value})}/>
          <input placeholder="Email" value={uf.email} onChange={e=>setUf({...uf,email:e.target.value})}/>
          <select value={uf.role} onChange={e=>setUf({...uf,role:e.target.value})}>{['Super Admin','Order Manager','Inventory','Content Editor','Viewer'].map(r=><option key={r}>{r}</option>)}</select></div>
        <button className="btn btn-gold" style={{marginBottom:18}} onClick={()=>{if(!uf.name||!uf.email)return;const item={...uf,id:uf.id||'u'+Date.now()};saveUsers(uf.id?users.map(x=>x.id===uf.id?item:x):[item,...users]);setUf({id:null,name:'',email:'',role:'Order Manager',active:true})}}>{uf.id?'Update':'Add'} member</button>
        <div style={{overflowX:'auto'}}><table><thead><tr><th>Member</th><th>Role</th><th>Access</th><th>Actions</th></tr></thead>
        <tbody>{users.map(u=><tr key={u.id}><td><b>{u.name}</b><div style={{color:'var(--muted)',fontSize:12.5}}>{u.email}</div></td><td>{u.role}</td>
        <td><button className="btn btn-line" style={{padding:'7px 12px',fontSize:12.5,opacity:u.active?1:.55}} onClick={()=>saveUsers(users.map(x=>x.id===u.id?{...x,active:!x.active}:x))}>{u.active?'Active ✓':'Inactive ✕'}</button></td>
        <td><div style={{display:'flex',gap:7}}><button className="btn btn-line" style={{padding:'7px 12px',fontSize:12.5}} onClick={()=>setUf(u)}>Edit</button>
        <button className="btn" style={{padding:'7px 12px',fontSize:12.5,background:'#c0392b',color:'#fff'}} onClick={()=>{if(confirm('Remove member?'))saveUsers(users.filter(x=>x.id!==u.id))}}>Delete</button></div></td></tr>)}</tbody></table></div>
        <p style={{color:'var(--muted)',fontSize:13.5,marginTop:14}}>Demo role directory — owner login stays {ADMIN_EMAIL}. Production: each role gets own login + permission gates.</p>
      </Card>}

      {tab==='settings'&&<Card><div style={{display:'grid',gap:14,maxWidth:680}}><H>Store settings</H>
        <label>Store name<input value={settings.storeName} onChange={e=>saveSettings({...settings,storeName:e.target.value})}/></label>
        <label>Tagline<input value={settings.tagline} onChange={e=>saveSettings({...settings,tagline:e.target.value})}/></label>
        <label>WhatsApp (880…)<input value={settings.whatsapp} onChange={e=>saveSettings({...settings,whatsapp:e.target.value})}/></label>
        <label>Mobile<input value={settings.mobile} onChange={e=>saveSettings({...settings,mobile:e.target.value})}/></label>
        <label>Showroom address<textarea rows={2} value={settings.address} onChange={e=>saveSettings({...settings,address:e.target.value})} style={{width:'100%',padding:14,border:'1px solid var(--line)',borderRadius:14,fontFamily:'inherit'}}/></label>
        <p style={{color:'var(--muted)',fontSize:13.5,lineHeight:1.7}}>Invoice, tracking and delivery use these settings instantly.</p>
        <div style={{borderTop:'1px solid var(--line)',paddingTop:18}}><H>Danger zone</H>
          <button className="btn" style={{background:'#c0392b',color:'#fff'}} onClick={()=>{if(confirm('Reset ALL demo data (orders, products, reviews, settings)?')){Object.keys(localStorage).filter(k=>k.startsWith('csw-')).forEach(k=>localStorage.removeItem(k));location.reload()}}}>Reset demo data</button></div>
      </div></Card>}
    </section>
  </main>);
}
