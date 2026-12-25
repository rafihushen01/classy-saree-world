'use client';
import {useEffect,useState} from 'react';
import {CircleUserRound,Package,Heart,LayoutDashboard,LogOut} from 'lucide-react';
import {getSession,signOut} from '../../lib/auth';
import {useLang,tr} from '../../lib/lang';

export default function Profile(){
  const lang=useLang();const [session,setSession]=useState(undefined);
  useEffect(()=>{const sync=()=>setSession(getSession());sync();window.addEventListener('csw-auth',sync);return()=>window.removeEventListener('csw-auth',sync)},[]);
  return(<main className="wrap" style={{padding:'48px 20px 90px',maxWidth:640}}>
    <h1 className="serif" style={{fontSize:36,marginBottom:22}}>{tr(lang,'My Profile','আমার প্রোফাইল')}</h1>
    {session===undefined?null:!session?
    <div style={{background:'#fff',border:'1px solid var(--line)',borderRadius:22,padding:30}}>
      <p style={{color:'var(--muted)',lineHeight:1.7,marginBottom:18}}>{tr(lang,'Sign in from the profile icon at the top to see your orders and wishlist.','আপনার অর্ডার ও পছন্দ দেখতে উপরের প্রোফাইল আইকন থেকে সাইন ইন করুন।')}</p>
      <a className="btn btn-black" href="/orders">{tr(lang,'Track an order','অর্ডার ট্র্যাক করুন')}</a></div>
    :<div style={{background:'#fff',border:'1px solid var(--line)',borderRadius:22,padding:30,display:'grid',gap:6}}>
      <CircleUserRound size={54} color="var(--gold)"/>
      <b style={{fontSize:22}}>{session.name}</b>
      <span style={{color:'var(--muted)'}}>{session.email}{session.phone?' · '+session.phone:''}</span>
      <div style={{display:'grid',gap:10,marginTop:20}}>
        {session.role==='admin'
          ?<a className="btn btn-black" href="/admin"><LayoutDashboard size={17}/> {tr(lang,'Open dashboard','ড্যাশবোর্ড খুলুন')}</a>
          :<><a className="btn btn-black" href="/orders"><Package size={17}/> {tr(lang,'My Orders','আমার অর্ডার')}</a>
            <a className="btn btn-line" href="/wishlist"><Heart size={17}/> {tr(lang,'My Wishlist','পছন্দের তালিকা')}</a></>}
        <button className="btn btn-line" onClick={()=>{signOut();setSession(null)}}><LogOut size={17}/> {tr(lang,'Sign out','সাইন আউট')}</button>
      </div></div>}
  </main>);
}
