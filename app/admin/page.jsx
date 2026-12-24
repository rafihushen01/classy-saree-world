'use client';
import {useEffect,useMemo,useState} from 'react';
import {LayoutDashboard,ShoppingBag,Boxes,Users,LogOut,Search,Download,MessageCircle,TrendingUp,PackageCheck,Clock} from 'lucide-react';
import productsData from '../../data/products.json';

const ADMIN_EMAIL='admin@classysareeworld.com';
const ADMIN_PASS='Classy@2026';
const SEED_ORDERS=[
 {id:'CSW-ORD-1042',name:'Farhana Rahman',phone:'017XXXXXXXX',address:'Uttara, Dhaka',area:'Inside Dhaka',items:[{sku:'CSW-007',name:'Boutique Party Saree',qty:1}],status:'Confirmed',at:'2026-12-24T10:20:00'},
 {id:'CSW-ORD-1041',name:'Nusrat Jahan',phone:'018XXXXXXXX',address:'Chattogram',area:'Outside Dhaka',items:[{sku:'CSW-012',name:'Wedding & Festive Saree',qty:2}],status:'Dispatched',at:'2026-12-23T16:05:00'},
 {id:'CSW-ORD-1040',name:'Sharmin Akter',phone:'019XXXXXXXX',address:'Sylhet',area:'Outside Dhaka',items:[{sku:'CSW-003',name:'Boutique Khaddi Saree',qty:1}],status:'Delivered · COD paid',at:'2026-12-22T12:40:00'},
];
const STATUSES=['Pending confirmation','Confirmed','Dispatched','Delivered · COD paid','Cancelled'];

export default function Admin(){
  const [auth,setAuth]=useState(false);const [email,setEmail]=useState('');const [pass,setPass]=useState('');const [err,setErr]=useState('');
  const [tab,setTab]=useState('dashboard');const [orders,setOrders]=useState(SEED_ORDERS);const [leads,setLeads]=useState([]);
  const [stock,setStock]=useState(()=>Object.fromEntries(productsData.map(p=>[p.id,p.stock])));
  const [q,setQ]=useState('');
  useEffect(()=>{setAuth(sessionStorage.getItem('csw-admin')==='1');
    try{const o=JSON.parse(localStorage.getItem('csw-orders')||'[]');if(o.length)setOrders([...o,...SEED_ORDERS]);
      setLeads(JSON.parse(localStorage.getItem('csw-leads')||'[]'));
      const s=JSON.parse(localStorage.getItem('csw-stock')||'null');if(s)setStock(s);}catch{}},[]);
  const login=(e)=>{e.preventDefault();
    if(email.trim().toLowerCase()===ADMIN_EMAIL&&pass===ADMIN_PASS){sessionStorage.setItem('csw-admin','1');setAuth(true);setErr('')}
    else setErr('Wrong email or password.');};
  const saveStock=(id,v)=>{const n={...stock,[id]:Math.max(0,Number(v)||0)};setStock(n);localStorage.setItem('csw-stock',JSON.stringify(n))};
  const setStatus=(id,s)=>setOrders(o=>o.map(x=>x.id===id?{...x,status:s}:x));
  const low=productsData.filter(p=>stock[p.id]<=5);
  const filtered=useMemo(()=>productsData.filter(p=>(p.name+p.sku+p.collection).toLowerCase().includes(q.toLowerCase())),[q]);
  const exportCSV=()=>{const rows=[['Order','Customer','Phone','Area','Items','Status'],...orders.map(o=>[o.id,o.name,o.phone,o.area,o.items.map(i=>`${i.sku}x${i.qty}`).join(' '),o.status])];
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(',')).join('\n')],{type:'text/csv'}));a.download='classy-orders.csv';a.click()};

  if(!auth)return(<main style={{minHeight:'100dvh',background:'var(--black)',display:'grid',placeItems:'center',padding:20}}>
    <form onSubmit={login} style={{background:'#fff',borderRadius:26,padding:38,width:'min(420px,100%)',boxShadow:'0 30px 70px rgba(0,0,0,.5)'}}>
      <img src="/brand/logo.jpg" alt="Classy Saree World" style={{width:88,height:88,borderRadius:'50%',objectFit:'cover',margin:'0 auto',border:'3px solid var(--gold)'}}/>
      <h1 className="serif" style={{textAlign:'center',fontSize:28,margin:'18px 0 4px'}}>Seller Admin</h1>
      <p style={{textAlign:'center',color:'var(--muted)',marginBottom:24}}>Classy Saree World · order & inventory control</p>
      <div style={{display:'grid',gap:15}}>
        <div><label>Admin email</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@classysareeworld.com"/></div>
        <div><label>Password</label><input type="password" required value={pass} onChange={e=>setPass(e.target.value)} placeholder="••••••••"/></div>
        {err&&<p style={{color:'#c0392b',fontWeight:700}}>{err}</p>}
        <button className="btn btn-gold" style={{justifyContent:'center'}}>Sign In to Dashboard</button>
        <a href="/" style={{textAlign:'center',color:'var(--muted)',fontWeight:700}}>← Back to store</a>
      </div></form></main>);

  const TABS=[['dashboard',LayoutDashboard,'Dashboard'],['orders',ShoppingBag,'Orders'],['inventory',Boxes,'Inventory'],['leads',Users,'Wholesale Leads']];
  return(<main style={{display:'grid',gridTemplateColumns:'240px 1fr',minHeight:'100dvh'}} className="admin-grid">
    <style>{`@media(max-width:820px){.admin-grid{grid-template-columns:1fr!important}.admin-side{flex-direction:row!important;overflow-x:auto}}`}</style>
    <aside className="admin-side" style={{background:'var(--black)',color:'#fff',padding:22,display:'flex',flexDirection:'column',gap:8}}>
      <div style={{display:'flex',alignItems:'center',gap:11,marginBottom:20}}>
        <img src="/brand/logo.jpg" alt="" style={{width:46,height:46,borderRadius:'50%',objectFit:'cover',border:'2px solid var(--gold)'}}/>
        <div><b className="serif">Classy Admin</b><div style={{fontSize:12,opacity:.7}}>Saree World</div></div></div>
      {TABS.map(([k,Icon,l])=><button key={k} onClick={()=>setTab(k)} style={{display:'flex',gap:11,alignItems:'center',padding:'12px 15px',borderRadius:13,border:'none',fontWeight:800,textAlign:'left',background:tab===k?'var(--gold)':'transparent',color:tab===k?'#000':'#fff'}}><Icon size={18}/>{l}{k==='orders'&&<span style={{marginLeft:'auto',background:'#c0392b',color:'#fff',borderRadius:99,padding:'1px 9px',fontSize:12}}>{orders.filter(o=>o.status.startsWith('Pending')).length}</span>}</button>)}
      <a href="/" style={{padding:'12px 15px',fontWeight:700,opacity:.85}}>← View store</a>
      <button onClick={()=>{sessionStorage.removeItem('csw-admin');setAuth(false)}} style={{marginTop:'auto',display:'flex',gap:11,padding:'12px 15px',borderRadius:13,border:'1px solid #3a2f16',background:'transparent',color:'#fff',fontWeight:800}}><LogOut size={18}/> Sign out</button>
    </aside>
    <section style={{padding:'30px clamp(16px,3vw,38px)',overflowX:'hidden'}}>
      <h1 className="serif" style={{fontSize:34,textTransform:'capitalize'}}>{tab==='leads'?'Wholesale leads':tab}</h1>
      <p style={{color:'var(--muted)',margin:'6px 0 26px'}}>Demo dashboard — live orders from this website appear here instantly.</p>

      {tab==='dashboard'&&<>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:16,marginBottom:24}}>
          {[[ShoppingBag,orders.length,'Total orders'],[Clock,orders.filter(o=>o.status.startsWith('Pending')).length,'Pending confirmation'],[Boxes,productsData.length,'Running products'],[TrendingUp,low.length,'Low-stock alerts'],[Users,leads.length,'Wholesale leads']].map(([Icon,n,l])=>(
            <div key={l} className="stat"><Icon color="var(--gold)" size={24}/><div className="serif" style={{fontSize:34,fontWeight:800,margin:'10px 0 2px'}}>{n}</div><div style={{color:'var(--muted)',fontWeight:700,fontSize:13.5}}>{l}</div></div>))}
        </div>
        <div style={{background:'#fff',border:'1px solid var(--line)',borderRadius:20,padding:24}}>
          <h3 className="serif" style={{fontSize:22,marginBottom:14}}>⚠ Low stock — reorder soon</h3>
          {low.slice(0,8).map(p=><div key={p.id} style={{display:'flex',gap:13,alignItems:'center',padding:'9px 0',borderBottom:'1px solid var(--line)'}}>
            <img src={p.img} alt="" style={{width:44,height:54,objectFit:'cover',objectPosition:'top',borderRadius:9}}/>
            <span style={{flex:1}}><b>{p.name}</b> <span style={{color:'var(--muted)'}}>({p.sku})</span></span>
            <b style={{color:'#c0392b'}}>{stock[p.id]} pcs left</b></div>)}
        </div></>}

      {tab==='orders'&&<div style={{background:'#fff',border:'1px solid var(--line)',borderRadius:20,overflowX:'auto'}}>
        <div style={{padding:18,display:'flex',justifyContent:'space-between',alignItems:'center'}}><b>{orders.length} orders</b>
          <button className="btn btn-dark" style={{padding:'10px 18px'}} onClick={exportCSV}><Download size={16}/> Export CSV</button></div>
        <table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Zone</th><th>Status</th><th>Contact</th></tr></thead>
        <tbody>{orders.map(o=><tr key={o.id}><td><b>{o.id}</b><div style={{color:'var(--muted)',fontSize:12.5}}>{new Date(o.at).toLocaleDateString()}</div></td>
          <td>{o.name}<div style={{color:'var(--muted)',fontSize:12.5}}>{o.phone}</div></td>
          <td>{o.items.map(i=><div key={i.sku}>{i.sku} ×{i.qty}</div>)}</td><td>{o.area}</td>
          <td><select value={o.status} onChange={e=>setStatus(o.id,e.target.value)} style={{width:'auto',padding:'8px 11px',fontWeight:700}}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></td>
          <td><a className="btn btn-wa" style={{padding:'9px 15px',fontSize:13.5}} target="_blank" rel="noreferrer" href={`https://wa.me/880${String(o.phone).replace(/\D/g,'').replace(/^880/,'').replace(/^0/,'')}`}><MessageCircle size={15}/> WhatsApp</a></td></tr>)}</tbody></table></div>}

      {tab==='inventory'&&<div style={{background:'#fff',border:'1px solid var(--line)',borderRadius:20,overflowX:'auto'}}>
        <div style={{padding:18,position:'relative',maxWidth:420}}><Search size={17} style={{position:'absolute',left:32,top:32,color:'var(--muted)'}}/>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search SKU / collection…" style={{paddingLeft:42,borderRadius:999}}/></div>
        <table><thead><tr><th>Saree</th><th>Collection</th><th>Stock (pcs)</th><th>State</th></tr></thead>
        <tbody>{filtered.map(p=><tr key={p.id}><td><div style={{display:'flex',gap:12,alignItems:'center'}}>
            <img src={p.img} alt="" style={{width:46,height:57,objectFit:'cover',objectPosition:'top',borderRadius:9}}/>
            <span><b>{p.name}</b><div style={{color:'var(--muted)',fontSize:12.5}}>{p.sku}</div></span></div></td>
          <td>{p.collection}</td>
          <td><input type="number" min="0" value={stock[p.id]} onChange={e=>saveStock(p.id,e.target.value)} style={{width:96,padding:'9px 12px'}}/></td>
          <td>{stock[p.id]===0?<b style={{color:'#c0392b'}}>Sold out</b>:stock[p.id]<=5?<b style={{color:'#d97706'}}>Low stock</b>:<b style={{color:'#157347'}}>In stock</b>}</td></tr>)}</tbody></table></div>}

      {tab==='leads'&&<div style={{background:'#fff',border:'1px solid var(--line)',borderRadius:20,padding:24}}>
        {leads.length===0?<p style={{color:'var(--muted)',lineHeight:1.7}}>No wholesale leads yet. When a shop submits the wholesale form on the website, it appears here instantly with one-tap WhatsApp follow-up.</p>:
        <table><thead><tr><th>Name</th><th>Shop</th><th>Quantity</th><th>Phone</th></tr></thead>
        <tbody>{leads.map((l,i)=><tr key={i}><td><b>{l.name}</b></td><td>{l.shop}</td><td>{l.qty||'—'}</td><td>{l.phone}</td></tr>)}</tbody></table>}
      </div>}
    </section>
  </main>);
}
