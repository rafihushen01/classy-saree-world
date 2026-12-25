'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {Heart,ShoppingBag,Trash2} from 'lucide-react';
import {useShop,ProductCard} from '../../components/Chrome';
import {getProducts} from '../../lib/csw-store';
export default function Wishlist(){
 const {wish,toggleWish,addCart}=useShop();const [prods,setProds]=useState([]);
 useEffect(()=>{const load=()=>setProds(getProducts().filter(p=>p.active!==false));load();window.addEventListener('csw-synced',load);return()=>window.removeEventListener('csw-synced',load)},[]);
 const items=prods.filter(p=>wish.includes(p.id));
 return(<main className="wrap" style={{padding:'44px 24px 100px'}}>
  <div className="eyebrow">Saved Sarees</div>
  <h1 className="serif" style={{fontSize:'clamp(32px,5vw,48px)',margin:'10px 0 12px'}}>My Wishlist {items.length>0&&<span style={{color:'#9b1b30'}}>({items.length})</span>}</h1>
  <p style={{color:'var(--muted)',lineHeight:1.75,marginBottom:30}}>Apnar pochonder saree gula ekhane thakbe, Mam 🌸 Heart tap korlei add/remove.</p>
  {items.length===0?<div style={{background:'var(--ivory)',border:'1px solid var(--line)',padding:'48px 24px',textAlign:'center'}}>
   <Heart size={44} color="#9b1b30" style={{margin:'0 auto 16px'}}/>
   <h2 className="serif" style={{fontSize:26,marginBottom:10}}>Wishlist ekhono khali</h2>
   <p style={{color:'var(--muted)',marginBottom:22}}>Shop theke saree-r heart icon tap korun, ekhane save hoye jabe.</p>
   <Link className="btn btn-black" href="/#shop">Shop Sarees</Link></div>
  :<><div className="pgrid">{items.map(p=><div key={p.id}><ProductCard p={p}/>
   <div style={{display:'flex',gap:8,marginTop:12}}>
    <button className="btn btn-black" style={{flex:1,padding:'12px 8px'}} onClick={()=>addCart(p)}><ShoppingBag size={15}/> Add to Bag</button>
    <button className="btn btn-line" style={{padding:'12px 14px'}} aria-label="Remove from wishlist" onClick={()=>toggleWish(p.id)}><Trash2 size={15}/></button>
   </div></div>)}</div>
   <div style={{marginTop:36,display:'flex',gap:10,flexWrap:'wrap'}}><Link className="btn btn-line" href="/#shop">Continue Shopping</Link><a className="btn btn-line" href="/orders">My Orders</a></div></>}
 </main>);
}
